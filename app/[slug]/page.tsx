import type {Metadata} from "next";
import {notFound} from "next/navigation";
import { About, Button, ContactLinks, CTASection, FAQ, HeroSection, How, Reviews } from "@/components/site";
import { RequestSection } from "@/components/request";
import { offers, pages, type Offer } from "@/lib/content";
type Props={params:Promise<{slug:string}>;searchParams:Promise<{region?:string}>};
export function generateStaticParams(){return [...Object.keys(offers),...Object.keys(pages)].map(slug=>({slug}));}
export async function generateMetadata({params}:Props):Promise<Metadata>{const {slug}=await params;const offer=Object.hasOwn(offers,slug)?offers[slug as Offer]:undefined;const title=offer?.title??(Object.hasOwn(pages,slug)?pages[slug as keyof typeof pages]:undefined);return title?{title,description:offer?.text??title+" — Ermolova Travel",openGraph:{title,description:offer?.text??title},...(["privacy","consent"].includes(slug)?{robots:{index:false,follow:true}}:{})}:{};}
export default async function Page({params,searchParams}:Props){const {slug}=await params;
if(Object.hasOwn(offers,slug)){const offer=offers[slug as Offer];const {region}=(process.env.PAGES_BUILD === "1" ? {} : await searchParams);return <><HeroSection title={offer.title} text={offer.text} image={offer.image}/><section className="section"><p className="eyebrow">{offer.tour?"Формат путешествия":"Условия оформления"}</p><h2>{offer.tour?"Что входит в подбор":"Что важно знать"}</h2><ul className="detail-list">{offer.details.map(detail=><li key={detail}>{detail}</li>)}</ul><ContactLinks/></section>{offer.tour&&<How/>}<RequestSection service={slug as Offer} destination={region==="russia"?"Россия":region==="abroad"?"За рубежом":undefined}/>{offer.tour?<FAQ/>:<FAQ items={[["Какие документы потребуются?",offer.details[1]],["Сколько стоит сопровождение?","Менеджер уточнит стоимость после обсуждения вашей ситуации."],["Как начать оформление?","Оставьте заявку. Менеджер свяжется с вами и объяснит дальнейшие шаги."]]}/>}</>;}
if(!Object.hasOwn(pages,slug))notFound();
const title=pages[slug as keyof typeof pages];
return <><section className="section page-title"><p className="eyebrow">Ermolova Travel</p><h1>{title}</h1>{slug==="contacts"&&<><p>Обсудите с нами будущую поездку через форму подбора или напишите через доступный канал связи.</p><ContactLinks/><Button href="/#request">Подобрать тур</Button></>}{["privacy","consent"].includes(slug)&&<p>Документ готовится к согласованию. Утверждённый текст будет опубликован перед включением приёма заявок.</p>}</section>{slug==="about"&&<About/>}{slug==="reviews"&&<Reviews/>}{["about","reviews"].includes(slug)&&<CTASection/>}</>;}


