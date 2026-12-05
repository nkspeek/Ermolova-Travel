import {timingSafeEqual} from "node:crypto";
import {NextResponse} from "next/server";
import {configured,deliverOne} from "@/lib/request-store";
export const runtime="nodejs";
export const maxDuration=60;
export async function POST(req:Request){
 const secret=process.env.RETRY_SECRET;
 const expected=Buffer.from("Bearer "+secret);
 const token=Buffer.from(req.headers.get("authorization")??"");
 if(!secret||expected.length!==token.length||!timingSafeEqual(expected,token))return new Response(null,{status:401});
 if(!configured())return new Response(null,{status:503});
 try{let processed=0;while(processed<5&&await deliverOne())processed++;return NextResponse.json({processed});}
 catch{return new Response(null,{status:503});}
}
