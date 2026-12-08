import { About, CTASection, FAQ, HeroSection, How, PhotoGallery, Reviews, ServiceCard, TourCard } from "@/components/site";
import { RequestSection } from "@/components/request";
export default function Home(){return <>
<HeroSection home text="Пакетные и индивидуальные путешествия по России и всему миру. Подберём тур, который подходит именно вам."/>
<section className="section" id="tours"><div className="section-head"><div><p className="eyebrow">Форматы путешествий</p><h2>У каждого своё<br/><em>путешествие</em></h2></div><p>От нескольких дней у моря до большого маршрута по местам, которые давно хотелось увидеть.</p></div><div className="tour-grid">
<TourCard title="Пакетные туры" text="Подберём удобный вылет, отель и формат отдыха." image="island" href="/package-tours"/>
<TourCard title="Индивидуальные туры" text="Составим маршрут под ваши интересы." image="italy" href="/custom-tours"/>
<TourCard title="Путешествия по России" text="Горы, природные маршруты и города рядом." image="baikal" href="/custom-tours?region=russia#request"/>
<TourCard title="Путешествия за рубеж" text="Побережья, острова и новые города." image="beach" href="/package-tours?region=abroad#request"/>
</div></section><About/><RequestSection/><How/>
<section className="section services" id="services"><p className="eyebrow">Сопровождение</p><h2>Больше, чем путешествия</h2><div className="service-grid"><ServiceCard slug="passports"/><ServiceCard slug="visas"/><ServiceCard slug="bank-cards"/></div></section>
<PhotoGallery/><Reviews/><FAQ/><CTASection/></>}

