"use client";
import Link from "next/link";
import {useRef} from "react";
import {useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {ArrowUpRight} from "lucide-react";
import {requestSchema,type RequestData} from "@/lib/request-schema";
const tourFields = [["destination","Страна или направление","text"],["dates","Даты тура","text"],["nights","Количество ночей","number"],["budget","Бюджет","text"],["adults","Взрослые","number"],["children","Дети","number"],["ages","Возраст детей (необязательно)","text"],["city","Город вылета (необязательно)","text"]] as const;
function formatPhone(value:string){const digits=value.replace(/\D/g,"");if(!digits)return value.startsWith("+")?"+":"";if(!/^[78]/.test(digits))return "+"+digits.slice(0,15);const n=digits.slice(1,11);return "+7"+(n?" ("+n.slice(0,3):"")+(n.length>=3?")":"")+(n.length>3?" "+n.slice(3,6):"")+(n.length>6?"-"+n.slice(6,8):"")+(n.length>8?"-"+n.slice(8,10):"");}
export function RequestForm({service,tour,destination}:{service:RequestData["service"];tour:boolean;destination?:string}){
 const modal=useRef<HTMLDialogElement>(null);
 const {register,handleSubmit,reset,setError,clearErrors,formState:{errors,isSubmitting}}=useForm<RequestData>({resolver:zodResolver(requestSchema),defaultValues:{service,consent:false,...(tour?{adults:"2",children:"0",destination:destination??""}:{})}});
 const submit=(event:React.FormEvent<HTMLFormElement>)=>handleSubmit(async data=>{clearErrors("root");try{const response=await fetch("/api/requests",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data),signal:AbortSignal.timeout(12000)});const result=await response.json();if(!response.ok){setError("root",{message:result.message});return;}reset();modal.current?.showModal();}catch{setError("root",{message:"Не удалось связаться с сервером. Попробуйте ещё раз."});}})(event);
 const field=(key:keyof RequestData,label:string,type:string,mandatory=true)=>{const attrs=register(key);return <label className="field" key={key}><span id={key+"-label"}>{label}</span><input aria-labelledby={key+"-label"} {...attrs} id={"request-"+key} type={type} maxLength={type==="tel"?22:120} autoComplete={key==="phone"?"tel":key==="name"?"given-name":undefined} aria-required={mandatory||undefined} aria-invalid={!!errors[key]} aria-describedby={errors[key]?key+"-error":undefined} placeholder={key==="dates"?"Например, 15–24 июня":key==="phone"?"+7 (___) ___-__-__":undefined} onChange={e=>{if(key==="phone") e.target.value=formatPhone(e.target.value);void attrs.onChange(e)}}/>{errors[key]&&<span className="field-error" id={key+"-error"}>{errors[key]?.message}</span>}</label>;};
 return <form className="form" onSubmit={submit} noValidate>
 <input type="hidden" {...register("service")}/><div className="trap" aria-hidden="true"><label>Сайт<input tabIndex={-1} autoComplete="off" {...register("website")}/></label></div>
 <div className="form-grid">{field("name","Имя","text")}{field("phone","Номер телефона","tel")}{tour&&tourFields.map(([key,label,type])=>field(key,label,type,key!=="ages"&&key!=="city"))}
 <label className="field wide">Предпочтительный способ связи (необязательно)<select {...register("channel")}><option value="">Любой способ</option><option>Telegram</option><option>WhatsApp</option><option>MAX</option></select></label>
 <label className="field wide">Комментарий (необязательно)<textarea rows={3} maxLength={1000} {...register("comment")} aria-invalid={!!errors.comment} aria-describedby={errors.comment?"comment-error":undefined}/>{errors.comment&&<span id="comment-error" className="field-error">{errors.comment.message}</span>}</label></div>
 <label className="consent"><input type="checkbox" aria-required="true" aria-invalid={!!errors.consent} aria-describedby={errors.consent?"consent-error":undefined} {...register("consent")}/><span>Я даю <Link href="/consent" target="_blank" rel="noopener">согласие на обработку персональных данных</Link></span></label>{errors.consent&&<p id="consent-error" className="field-error">{errors.consent.message}</p>}
 {errors.root&&<p className="form-error" role="alert">{errors.root.message}</p>}
 <button className="button mt-4" type="submit" disabled={isSubmitting}>{isSubmitting?"Отправляем…":tour?"Получить индивидуальный подбор":"Отправить заявку"}<ArrowUpRight size={17} aria-hidden="true"/></button>
 {tour&&<p className="form-note">Стоимость путешествия рассчитывается индивидуально.</p>}
 <dialog ref={modal} aria-labelledby="request-result"><h3 id="request-result">Спасибо!</h3><p>Ваша заявка получена. Менеджер свяжется с вами для уточнения деталей {tour?"путешествия":"заявки"}.</p><button type="button" className="button" onClick={()=>modal.current?.close()}>Закрыть</button></dialog>
 </form>;
}


