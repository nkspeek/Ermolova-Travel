import {z} from "zod";
const required=z.string().trim().min(1,"Заполните поле").max(120,"Не больше 120 символов");
const short=z.string().trim().max(120,"Не больше 120 символов").optional();
const count=(min:number,max:number)=>z.string().regex(/^\d{1,3}$/,"Введите число").refine(v=>+v>=min&&+v<=max,`От ${min} до ${max}`);
export const requestSchema=z.object({
 service:z.enum(["trip","package-tours","custom-tours","passports","visas","bank-cards"]),
 name:required,phone:z.string().trim().regex(/^\+[\d ()-]{10,22}$/,"Введите телефон с кодом страны, например +7").refine(v=>/^\+[1-9]\d{9,14}$/.test("+"+v.replace(/\D/g,"")),"Проверьте номер телефона"),
 destination:short,dates:short,nights:short,adults:short,children:short,ages:short,city:short,budget:short,
 channel:z.enum(["","Telegram","WhatsApp","MAX"]).optional(),comment:z.string().trim().max(1000,"Не больше 1000 символов").optional(),
 consent:z.boolean().refine(Boolean,"Нужно согласие на обработку данных"),
 website:z.string().max(0).optional()
}).superRefine((data,ctx)=>{
 if(!["trip","package-tours","custom-tours"].includes(data.service))return;
 const rules={destination:required,dates:required,nights:count(1,365),adults:count(1,50),children:count(0,30),budget:required};
 for(const [key,rule] of Object.entries(rules)){const result=rule.safeParse(data[key as keyof typeof rules]??"");if(!result.success)ctx.addIssue({code:"custom",path:[key],message:result.error.issues[0].message});}
});
export type RequestData=z.infer<typeof requestSchema>;
