import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ChevronDown, Menu, MapPin, CalendarDays, UsersRound, NotebookPen, MessagesSquare, ListChecks, Plane, BookOpen, CreditCard, Stamp } from "lucide-react";
import { brand, contacts, faq, founder, instagram, offers, photos, pages, reviews, reviewSource, team, type Offer } from "@/lib/content";
import reviewImages from "@/lib/review-images.json";
import { ReviewPhotos } from "./review-photos";
import { ReviewsCarousel, Entrance, MobileMenu } from "./interactive";
const navigation = [["Туры","/#tours"],["Услуги","/#services"],["О нас","/about"],["Отзывы","/reviews"],["Контакты","/contacts"]];
export function Button({href,children,variant=""}:{href:string;children:React.ReactNode;variant?:string}) {return <Link prefetch={false} className={"button "+variant} href={href}>{children}<ArrowUpRight size={17} aria-hidden="true"/></Link>}
export function Header(){return <header className="header"><Link prefetch={false} href="/" className="brand">{brand}</Link><nav className="desktop-nav" aria-label="Основная навигация">{navigation.map(([label,href])=><Link prefetch={false} href={href} key={href}>{label}</Link>)}</nav><Button href={contacts.telegram}>Telegram</Button><MobileMenu links={[...navigation, ["Написать в Telegram", contacts.telegram]]} icon={<Menu aria-hidden="true"/>}/></header>}
export function ContactLinks(){return <div className="contact-links">{Object.entries({Telegram:contacts.telegram,WhatsApp:contacts.whatsapp,MAX:contacts.max,Instagram:instagram}).filter(([,url])=>url?.startsWith("https://")).map(([label,url])=><a key={label} href={url}>{label} <ArrowUpRight size={14} aria-hidden="true"/></a>)}{contacts.phone&&<a href={"tel:"+contacts.phone}>{contacts.phone}</a>}</div>}
export function Footer(){return <footer className="footer"><div className="footer-grid"><div><Link prefetch={false} className="brand" href="/">{brand}</Link><p>Путешествия по России и всему миру</p><ContactLinks/>{contacts.legal&&<p>{contacts.legal}</p>}</div><nav aria-label="Разделы">{navigation.map(([label,href])=><Link prefetch={false} key={href} href={href}>{label}</Link>)}</nav><nav aria-label="Услуги">{Object.entries(offers).map(([slug,offer])=><Link prefetch={false} key={slug} href={"/"+slug}>{offer.title}</Link>)}</nav></div><div className="footer-tail"><span>© {new Date().getFullYear()} Ermolova Travel</span><Link prefetch={false} href="/privacy">{pages.privacy}</Link><Link prefetch={false} href="/consent">{pages.consent}</Link></div></footer>}
export function Photo({name,hero=false,sizes="(max-width: 740px) 100vw, 50vw"}:{name:string;hero?:boolean;sizes?:string}){return <Image src={(process.env.NEXT_PUBLIC_BASE_PATH || "")+"/travel/"+name+".webp"} alt={photos[name]??""} fill sizes={sizes} preload={hero}/>}
export function HeroSection({title,text,image="coast",home=false}:{title?:string;text:string;image?:string;home?:boolean}){
 if (!home) return <section className="hero inner-hero">
  <div className="hero-media"><Photo name={image} hero sizes="100vw"/><div className="hero-shade"/></div>
  <Entrance className="hero-content"><h1>{title}</h1><p className="hero-description">{text}</p><Button href="#request" variant="cream">Оставить заявку</Button></Entrance>
 </section>;
 return <section className="hero home-hero">
  <div className="hero-media"><Photo name={image} hero sizes="100vw"/><div className="hero-shade"/></div>
  <h1 className="home-title">Ermolova <em>Travel</em></h1>
  <div className="home-intro"><p className="hero-description">{text}</p>
   <div className="quick" role="group" aria-label="Параметры поездки">
    <a href="#request-destination"><MapPin aria-hidden="true"/>Куда?</a>
    <a href="#request-dates"><CalendarDays aria-hidden="true"/>Когда?</a>
    <a href="#request-adults"><UsersRound aria-hidden="true"/>Кто едет?</a>
   </div>
   <Button href="#request" variant="cream">Подобрать путешествие</Button>
  </div>
  <span className="hero-location"><MapPin size={15} aria-hidden="true"/> Позитано, Италия</span>
  <div className="hero-tours">
   {([["Пакетные туры","island","/package-tours"],["Индивидуальные туры","italy","/custom-tours"]]).map(([label, photo, href]) =>
    <Link prefetch={false} href={href} className="hero-tour" key={href}>
     <div className="hero-tour-photo"><Photo name={photo} sizes="(max-width: 740px) 45vw, 20vw"/></div>
     <span>{label}<ArrowUpRight size={14} aria-hidden="true"/></span>
    </Link>
   )}
  </div>
 </section>;
}
export function TourCard({title,text,image,href}:{title:string;text:string;image:string;href:string}){return <Link prefetch={false} className="tour-card" href={href}><div className="card-photo"><Photo name={image}/></div><div className="card-text"><h3>{title}</h3><ArrowUpRight aria-hidden="true"/><p>{text}</p></div></Link>}
export function ServiceCard({slug}:{slug:Offer}){const offer=offers[slug];const Icon=slug==="passports"?BookOpen:slug==="visas"?Stamp:CreditCard;return <article className="service-card"><Icon size={29} strokeWidth={1.3} aria-hidden="true"/><h3>{offer.title}</h3><p>{offer.text}</p><Link prefetch={false} href={"/"+slug}>Подробнее <ArrowUpRight size={16} aria-hidden="true"/></Link></article>}
export function FAQ({items=faq}:{items?:string[][]}){return <section className="section faq"><div><p className="eyebrow">Перед поездкой</p><h2>Частые вопросы</h2></div><div>{items.map(([q,a])=><details key={q}><summary>{q}<ChevronDown size={20} aria-hidden="true"/></summary><p>{a}</p></details>)}</div></section>}
export function How(){const items=["Вы оставляете заявку","Менеджер уточняет ваши пожелания","Мы подбираем подходящие варианты","Вы выбираете своё путешествие"];const icons=[NotebookPen,MessagesSquare,ListChecks,Plane];return <section className="section"><p className="eyebrow">От идеи до поездки</p><h2>Как мы работаем</h2><ol className="steps">{items.map((title,i)=>{const Icon=icons[i];return <li key={title}><div><span>0{i+1}</span><Icon size={23} strokeWidth={1.4} aria-hidden="true"/></div>{title}</li>})}</ol></section>}
export function PhotoGallery(){return <section className="section gallery"><h2>Путешествия, которые<br/><em>остаются с вами</em></h2><div className="gallery-grid">{["italy","baikal"].map(name=><figure key={name}><div className="card-photo"><Photo name={name}/></div><figcaption>{photos[name]}</figcaption></figure>)}</div></section>}
export function TeamCard({member}:{member:(typeof team)[number]}){return <article>{member.photo&&<Image src={member.photo} width={360} height={450} alt={member.name}/>}<h3>{member.name}</h3><p>{member.role}</p><p>{member.text}</p></article>}
export function About(){
 return <section className="section about" id="founder">
  <figure><div className="portrait"><Photo name={founder.photo}/></div><figcaption>Основатель Ermolova Travel</figcaption></figure>
  <div><h2>{founder.name}</h2>
   {founder.story.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
   <dl className="founder-stats">{founder.milestones.map(([value,label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
   <Button href={contacts.telegram}>Написать Екатерине</Button>
   {team.length > 0 && <div><h3>Команда</h3>{team.map(member => <TeamCard key={member.name} member={member}/>)}</div>}
  </div>
 </section>
}
export function Reviews(){return <section className="section reviews"><h2>Отзывы о путешествиях</h2>{reviews.length > 0 && <ReviewsCarousel items={reviews}/>}<ReviewPhotos items={reviewImages}/><Button href={reviewSource}>Больше отзывов в Instagram</Button></section>}
export function CTASection(){return <section className="cta"><h2>Следующее путешествие<br/><em>начинается здесь</em></h2><Button href={contacts.telegram} variant="cream">Обсудить путешествие в Telegram</Button><ContactLinks/></section>}


