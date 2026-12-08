import { sitePage } from "@/lib/content";
import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/500-italic.css";
import "./globals.css";
import { Header, Footer } from "@/components/site";
export const metadata: Metadata = { alternates:{canonical:sitePage()}, title:{ default:"Ermolova Travel — путешествия по России и миру", template:"%s | Ermolova Travel" }, description:"Пакетные и индивидуальные путешествия по России и всему миру. Подбор тура по вашим пожеланиям.", openGraph:{type:"website",locale:"ru_RU",siteName:"Ermolova Travel"} };
export default function Layout({children}:{children:React.ReactNode}) {return <html lang="ru"><body><a className="skip" href="#main">К содержанию</a><Header/><main id="main">{children}</main><Footer/></body></html>}
