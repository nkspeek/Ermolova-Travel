import { z } from "zod";
import { parsePhoneNumberFromString } from "libphonenumber-js/max";
import { requestChannels } from "./request-channels";

const required = z.string().trim().min(1, "Заполните поле").max(120, "Не больше 120 символов");
const short = z.string().trim().max(120, "Не больше 120 символов").optional();
const count = (min: number, max: number) => z.string().regex(/^\d{1,3}$/, "Введите целое число").refine(value => +value >= min && +value <= max, `От ${min} до ${max}`);
export const isTour = (service: string) => ["trip", "package-tours", "custom-tours"].includes(service);

export const requestSchema = z.object({
 service: z.enum(["trip", "package-tours", "custom-tours", "passports", "visas", "bank-cards"]),
 phone: z.string().trim().max(36).optional(),
 telegram: z.string().trim().max(33).optional(),
 channel: z.enum(requestChannels),
 destination: short, dates: short, nights: short, adults: short, children: short, city: short, budget: short,
 ages: z.array(z.string()).max(30).optional(),
 flexible: z.boolean().optional(),
 comment: z.string().trim().max(1000, "Не больше 1000 символов").optional(),
 consent: z.boolean().refine(Boolean, "Нужно согласие на обработку данных"),
 website: z.string().max(0).optional(),
}).superRefine((data, ctx) => {
 const issue = (path: (string | number)[], message: string) => ctx.addIssue({ code: "custom", path, message });
 if (data.phone && (!/^\+[\d ()-]+$/.test(data.phone) || !parsePhoneNumberFromString(data.phone)?.isValid())) {
  issue(["phone"], "Проверьте международный номер телефона");
 }
 if (data.telegram && !/^@?[a-zA-Z][a-zA-Z0-9_]{3,30}[a-zA-Z0-9]$/.test(data.telegram)) {
  issue(["telegram"], "Введите username из 5–32 латинских букв, цифр или знаков подчёркивания");
 }
 if (!data.phone && (data.channel !== "Telegram" || !data.telegram)) {
  issue(["phone"], data.channel === "Telegram" ? "Укажите телефон или Telegram username" : "Для выбранного мессенджера нужен номер телефона");
 }
 if (!isTour(data.service)) return;
 const optionalCount = (min: number, max: number) => count(min, max).or(z.literal(""));
 const rules = { destination: required, city: required, nights: optionalCount(1, 365), adults: optionalCount(1, 50), children: optionalCount(0, 30) };
 for (const [key, rule] of Object.entries(rules)) {
  const result = rule.safeParse(data[key as keyof typeof rules] ?? "");
  if (!result.success) issue([key], result.error.issues[0].message);
 }
 for (let index = 0; index < Math.min(30, Number(data.children)); index++) {
  if (!count(0, 17).safeParse(data.ages?.[index]).success) issue(["ages", index], "Укажите возраст от 0 до 17 лет");
 }
});
export type RequestData = z.infer<typeof requestSchema>;
