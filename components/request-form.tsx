"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowUpRight } from "lucide-react";
import { AsYouType } from "libphonenumber-js";
import { requestSchema, type RequestData } from "@/lib/request-schema";
import { requestChannels, requestDelivery, telegramDraft } from "@/lib/request-channels";
import { formatRequest } from "@/lib/request-message";

const tourFields = [
 ["destination", "Страна или желаемые направления", "text"],
 ["city", "Город вылета", "text"],
 ["budget", "Общий бюджет на всех путешественников", "text"],
 ["adults", "Количество взрослых", "number"],
 ["children", "Количество детей", "number"],
 ["nights", "Количество ночей", "number"],
 ["dates", "Желаемый период путешествия", "text"],
] as const;

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const staticSite = process.env.NEXT_PUBLIC_PAGES_BUILD === "1";

function formatPhone(value: string) {
 let digits = value.replace(/\D/g, "");
 if (!value.startsWith("+")) {
  if (digits.startsWith("8")) digits = "7" + digits.slice(1);
  else if (digits.startsWith("9")) digits = "7" + digits;
 }
 return digits ? new AsYouType().input("+" + digits.slice(0, 15)) : value.startsWith("+") ? "+" : "";
}

export function RequestForm({ service, tour, destination }: {
 service: RequestData["service"]; tour: boolean; destination?: string;
}) {
 const dialog = useRef<HTMLDialogElement>(null);
 const [draft, setDraft] = useState("");
 const [received, setReceived] = useState(false);
 const [copyStatus, setCopyStatus] = useState("");
 const { register, control, handleSubmit, setError, clearErrors, formState: { errors, isSubmitting } } = useForm<RequestData>({
  resolver: zodResolver(requestSchema),
  defaultValues: { service, consent: false, channel: "Telegram", adults: "", children: "", destination: destination ?? "" },
 });
 const channel = useWatch({ control, name: "channel" });
 const childCount = useWatch({ control, name: "children" });

 function showDraft(data: RequestData) {
  setReceived(false);
  setDraft(formatRequest(data));
  setCopyStatus("");
  dialog.current?.showModal();
 }

 const submit = (event: React.FormEvent<HTMLFormElement>) => handleSubmit(async values => {
  clearErrors("root");
  const data = { ...values, ages: values.ages?.slice(0, Number(values.children)) };
  if (staticSite) return showDraft(data);
  try {
   const response = await fetch(requestDelivery.endpoint, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data), signal: AbortSignal.timeout(12000),
   });
   const result = await response.json();
   if (response.status === 202 && result.id) {
    setReceived(true);
    dialog.current?.showModal();
   } else if (response.status === 503) {
    showDraft(data);
   } else {
    setError("root", { message: result.message ?? "Проверьте данные и попробуйте ещё раз." });
   }
  } catch {
   setError("root", { message: "Сервер не подтвердил получение заявки. Попробуйте ещё раз." });
  }
 })(event);

 function field(key: keyof RequestData, label: string, type: string, required = true) {
  const attrs = register(key);
  const error = errors[key]?.message;
  return <label className="field" key={key}>
   <span>{label}</span>
   <input {...attrs} id={"request-" + key} type={type} inputMode={type === "number" ? "numeric" : undefined}
    maxLength={type === "tel" ? 36 : key === "telegram" ? 33 : 120}
    autoComplete={key === "phone" ? "tel" : undefined}
    autoCapitalize={key === "telegram" ? "none" : undefined}
    spellCheck={key === "telegram" ? false : undefined}
    aria-required={required || undefined} aria-invalid={!!error} aria-describedby={error ? key + "-error" : undefined}
    placeholder={key === "dates" ? "Например, 15–24 июня" : key === "phone" ? "+7 999 123-45-67" : key === "telegram" ? "@username" : undefined}
    onChange={event => {
     if (key === "phone") event.target.value = formatPhone(event.target.value);
     void attrs.onChange(event);
    }}/>
   {error && <span className="field-error" id={key + "-error"}>{error}</span>}
  </label>;
 }

 const draftUrl = telegramDraft(draft);
 return <form className="form" onSubmit={submit} noValidate>
  <input type="hidden" {...register("service")}/>
  <div className="trap" aria-hidden="true"><label>Сайт<input tabIndex={-1} autoComplete="off" {...register("website")}/></label></div>
  <div className="form-grid">
   {tour && <>
    {tourFields.map(([key, label, type]) => {
     const required = key === "destination" || key === "city";
     return field(key, required ? label : label + " (необязательно)", type, required);
    })}
    <label className="consent wide"><input type="checkbox" {...register("flexible")}/>Даты гибкие</label>
    {Array.from({ length: Math.min(30, Math.max(0, Math.floor(Number(childCount) || 0))) }, (_, index) => {
     const error = errors.ages?.[index]?.message;
     return <label className="field" key={index}>Возраст ребёнка {index + 1} на дату поездки
      <input type="number" inputMode="numeric" min="0" max="17" aria-required="true" aria-invalid={!!error}
       aria-describedby={error ? "age-error-" + index : undefined} {...register(`ages.${index}`)}/>
      {error && <span id={"age-error-" + index} className="field-error">{error}</span>}
     </label>;
    })}
   </>}
   <label className="field wide">Дополнительные пожелания
    <textarea rows={3} maxLength={1000} {...register("comment")} aria-invalid={!!errors.comment}
     aria-describedby={errors.comment ? "comment-error" : undefined}/>
    {errors.comment && <span id="comment-error" className="field-error">{errors.comment.message}</span>}
   </label>
   <fieldset className="wide contact-fields">
    <legend>Контактные данные</legend>
    <fieldset className="messenger-picker">
     <legend>Где вам удобно получить подборку?</legend>
     <div className="messenger-options">{requestChannels.map(name =>
      <label className="messenger-card" key={name}>
       <input type="radio" value={name} {...register("channel")}/>
       {/* Logos are local SVG assets with visible text labels. */}
       {/* eslint-disable-next-line @next/next/no-img-element */}
       <img src={base + "/messengers/" + name.toLowerCase() + ".svg"} width={28} height={28} alt=""/>
       <span>{name}</span>
      </label>
     )}</div>
    </fieldset>
    <div className="form-grid">
     {field("phone", "Номер телефона", "tel", channel !== "Telegram")}
     {field("telegram", "Telegram username", "text", false)}
    </div>
    <p className="form-note">{channel === "Telegram" ? "Достаточно указать телефон или Telegram username." : "Для этого мессенджера нужен номер телефона."}</p>
   </fieldset>
  </div>
  <label className="consent"><input type="checkbox" aria-required="true" aria-invalid={!!errors.consent}
   aria-describedby={errors.consent ? "consent-error" : undefined} {...register("consent")}/>
   <span>Я даю <Link href="/consent" target="_blank" rel="noopener">согласие на обработку персональных данных</Link></span>
  </label>
  {errors.consent && <p id="consent-error" className="field-error">{errors.consent.message}</p>}
  {errors.root && <p className="form-error" role="alert">{errors.root.message}</p>}
  <button className="button mt-4" type="submit" disabled={isSubmitting}>
   {isSubmitting ? "Отправляем…" : tour ? "Получить подборку путешествий" : "Отправить заявку"}<ArrowUpRight size={17} aria-hidden="true"/>
  </button>
  {staticSite && <p className="form-note">Заявку нужно будет отправить в Telegram. Ответим в выбранном вами мессенджере.</p>}
  <dialog ref={dialog} aria-labelledby="request-result">
   <h3 id="request-result">{received ? "Заявка принята" : "Заявка подготовлена"}</h3>
   {received ? <p>Менеджер ответит в выбранном мессенджере.</p> : <>
    <p>Откройте чат с Екатериной и нажмите «Отправить» в Telegram. Если черновик не появится, скопируйте текст заявки.</p>
    <label className="field">Текст заявки<textarea readOnly value={draft} rows={6}/></label>
    <div className="actions">
     <a className="button" href={draftUrl.length <= 7300 ? draftUrl : requestDelivery.telegram} target="_blank" rel="noopener noreferrer">Открыть Telegram</a>
     <button className="button" type="button" onClick={async () => {
      try { await navigator.clipboard.writeText(draft); setCopyStatus("Текст скопирован"); }
      catch { setCopyStatus("Выделите и скопируйте текст заявки вручную"); }
     }}>Скопировать</button>
    </div>
    <p role="status">{copyStatus}</p>
   </>}
   <button type="button" className="button" onClick={() => dialog.current?.close()}>{received ? "Закрыть" : "Вернуться к форме"}</button>
  </dialog>
 </form>;
}
