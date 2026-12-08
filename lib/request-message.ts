import { offers } from "./content";
import { isTour, type RequestData } from "./request-schema";

export function formatRequest(data: RequestData) {
 const lines: [string, string | undefined][] = [
  ["Услуга", data.service === "trip" ? "Подбор путешествия" : offers[data.service].title],
  ["Предпочтительный мессенджер", data.channel],
  ["Телефон", data.phone],
  ["Telegram", data.telegram ? "@" + data.telegram.replace(/^@/, "") : undefined],
  ["Имя", (data as RequestData & { name?: string }).name],
 ];
 if (isTour(data.service)) lines.push(
  ["Направления", data.destination], ["Город вылета", data.city], ["Общий бюджет", data.budget],
  ["Взрослые", data.adults], ["Дети", data.children],
  ["Возраст детей", Array.isArray(data.ages) ? data.ages.join(", ") : data.ages],
  ["Количество ночей", data.nights], ["Период", data.dates],
  ["Гибкие даты", data.flexible === undefined ? undefined : data.flexible ? "Да" : "Нет"],
 );
 lines.push(["Пожелания", data.comment]);
 return ["Заявка · Ermolova Travel", ...lines.filter(([, value]) => value).map(([label, value]) => `${label}: ${value!.replace(/[\r\n]+/g, " ")}`)].join("\n");
}
