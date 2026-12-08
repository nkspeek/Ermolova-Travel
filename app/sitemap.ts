import type {MetadataRoute} from "next";
import {offers,pages,sitePage} from "@/lib/content";
export default function sitemap():MetadataRoute.Sitemap {return ["",...Object.keys(offers),...Object.keys(pages).filter(slug=>slug!=="privacy"&&slug!=="consent")].map(slug=>({url:sitePage(slug)}));}
export const dynamic = "force-static";
