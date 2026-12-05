import {createCipheriv,createDecipheriv,createHmac,randomBytes,randomUUID} from "node:crypto";
import {Pool} from "pg";
import {offers,type Offer} from "./content";
import type {RequestData} from "./request-schema";
let pool:Pool|undefined;
function db(){return pool??=new Pool({connectionString:process.env.DATABASE_URL,max:5,connectionTimeoutMillis:3500,statement_timeout:5000});}
function secret(){return Buffer.from(process.env.REQUEST_SECRET??"","base64");}
export function configured(){return process.env.REQUESTS_ENABLED==="true"&&Boolean(process.env.DATABASE_URL&&process.env.TELEGRAM_BOT_TOKEN&&process.env.TELEGRAM_CHAT_ID&&process.env.RETRY_SECRET)&&secret().length===32;}
function hmac(value:string){return createHmac("sha256",secret()).update(value).digest("hex");}
function pack(data:RequestData){const iv=randomBytes(12);const cipher=createCipheriv("aes-256-gcm",secret(),iv);const bytes=Buffer.concat([cipher.update(JSON.stringify(data),"utf8"),cipher.final()]);return Buffer.concat([iv,cipher.getAuthTag(),bytes]).toString("base64");}
function unpack(content:string):RequestData{const data=Buffer.from(content,"base64");const cipher=createDecipheriv("aes-256-gcm",secret(),data.subarray(0,12));cipher.setAuthTag(data.subarray(12,28));return JSON.parse(Buffer.concat([cipher.update(data.subarray(28)),cipher.final()]).toString("utf8"));}
export async function accept(data:RequestData,ip:string|undefined){
 const {website,...fields}=data;
 if(website)throw new Error("Invalid input");
 const normalized={...fields,phone:"+"+fields.phone.replace(/\D/g,"")};
 const duplicate=hmac("duplicate:"+JSON.stringify(normalized));
 const bucket=hmac(ip?"ip:"+ip:"phone:"+normalized.phone);
 const cx=await db().connect();
 try{
  await cx.query("BEGIN");
  await cx.query("SELECT pg_advisory_xact_lock(hashtext($1))",[duplicate]);
  const existing=await cx.query<{id:string}>("SELECT id FROM travel_requests WHERE duplicate_key=$1 AND created_at>now()-interval '30 minutes' LIMIT 1",[duplicate]);
  if(existing.rows[0]){await cx.query("COMMIT");return {id:existing.rows[0].id};}
  const rate=await cx.query<{hits:number}>(`INSERT INTO travel_request_limits(bucket,window_start) VALUES($1,date_bin('10 minutes',now(),TIMESTAMPTZ '2000-01-01')) ON CONFLICT(bucket,window_start) DO UPDATE SET hits=travel_request_limits.hits+1 RETURNING hits`,[bucket]);
  if(rate.rows[0].hits>5){await cx.query("COMMIT");return null;}
  const id=randomUUID();
  await cx.query("INSERT INTO travel_requests(id,duplicate_key,payload) VALUES($1,$2,$3)",[id,duplicate,pack(normalized)]);
  await cx.query("COMMIT");return {id};
 }catch(e){await cx.query("ROLLBACK");throw e;}finally{cx.release();}
}
type Pending={id:string;payload:string;created_at:Date;attempts:number};
function message(row:Pending,data:RequestData){
 const format=(value:unknown)=>String(value||"—").replace(/[\r\n\t]+/g," ").slice(0,1000);
 const service=data.service==="trip"?"Подбор путешествия":offers[data.service as Offer].title;
 const rows=[["Номер заявки",row.id],["Имя клиента",data.name],["Номер телефона",data.phone],["Тип услуги",service],["Страна",data.destination],["Даты путешествия",data.dates],["Количество ночей",data.nights],["Количество взрослых",data.adults],["Количество детей",data.children],["Возраст детей",data.ages],["Город вылета",data.city],["Бюджет",data.budget],["Предпочтительный способ связи",data.channel],["Комментарий",data.comment],["Дата и время отправки",row.created_at.toISOString()],["Источник заявки","Сайт Ermolova Travel"]];
 return "✈️ Новая заявка — Ermolova Travel\n\n"+rows.map(([label,value])=>label+": "+format(value)).join("\n");
}
export async function deliverOne(id?:string){
 const rows=await db().query<Pending>(`WITH pending AS (
 SELECT id FROM travel_requests WHERE delivered_at IS NULL AND next_attempt<=now() AND ($1::uuid IS NULL OR id=$1)
 ORDER BY next_attempt LIMIT 1 FOR UPDATE SKIP LOCKED
 ) UPDATE travel_requests r SET attempts=r.attempts+1,next_attempt=now()+interval '2 minutes' FROM pending WHERE r.id=pending.id
 RETURNING r.id,r.payload,r.created_at,r.attempts`,[id??null]);
 const row=rows.rows[0];if(!row)return false;
 try{
  const response=await fetch("https://api.telegram.org/bot"+process.env.TELEGRAM_BOT_TOKEN+"/sendMessage",{
   method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({chat_id:process.env.TELEGRAM_CHAT_ID,text:message(row,unpack(row.payload))}),signal:AbortSignal.timeout(6500)
  });
  if(!response.ok||!(await response.json()).ok)throw new Error("Delivery unavailable");
  await db().query("UPDATE travel_requests SET delivered_at=now() WHERE id=$1",[row.id]);
 }catch{
  const delay=Math.min(1440,2**Math.min(11,row.attempts));
  await db().query("UPDATE travel_requests SET next_attempt=now()+($2::integer*interval '1 minute') WHERE id=$1",[row.id,delay]);
 }
 return true;
}
