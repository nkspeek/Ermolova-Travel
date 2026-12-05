import {after,NextResponse} from "next/server";
import {requestSchema} from "@/lib/request-schema";
import {accept,configured,deliverOne} from "@/lib/request-store";
export const runtime="nodejs";
function reply(message:string,status:number){return NextResponse.json({message},{status});}
export async function POST(req:Request){
 if(!req.headers.get("content-type")?.toLowerCase().startsWith("application/json"))return reply("Неизвестный формат заявки.",415);
 const origin=req.headers.get("origin");
 const expected=process.env.SITE_URL?new URL(process.env.SITE_URL).origin:null;
 const localOrigin=origin==="http://"+req.headers.get("host") && req.headers.get("sec-fetch-site")==="same-origin";
 if(expected ? origin!==expected : !localOrigin)return reply("Откройте форму на сайте и попробуйте ещё раз.",403);
 if(!req.body)return reply("Заполните поля заявки.",400);
 const reader=req.body.getReader();const parts:Uint8Array[]=[];let size=0;
 let input:unknown;
 try{
  for(;;){const part=await reader.read();if(part.done)break;size+=part.value.byteLength;if(size>8192){void reader.cancel();return reply("Заявка слишком большая.",413);}parts.push(part.value);}
  input=JSON.parse(Buffer.concat(parts).toString("utf8"));
 }catch{return reply("Не удалось прочитать заявку.",400);}
 const parsed=requestSchema.safeParse(input);
 if(!parsed.success)return reply("Проверьте поля заявки и согласие на обработку данных.",422);
 if(!configured())return reply("Приём заявок пока недоступен. Посмотрите доступные способы связи в разделе «Контакты».",503);
 try{
  const ipHeader=process.env.TRUSTED_IP_HEADER;
  const ip=ipHeader?req.headers.get(ipHeader)?.split(",")[0]?.trim():undefined;
  const accepted=await accept(parsed.data,ip);
  if(!accepted)return reply("Слишком много заявок. Попробуйте через 10 минут.",429);
  after(async()=>{try{await deliverOne(accepted.id);}catch{/* The durable queue remains available for the retry scheduler. */}});
  return NextResponse.json({id:accepted.id},{status:202});
 }catch{return reply("Не удалось принять заявку. Попробуйте позже.",503);}
}

