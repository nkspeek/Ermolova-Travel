import type {MetadataRoute} from "next";
import {offers,pages} from "@/lib/content";
export default function sitemap():MetadataRoute.Sitemap {const url=process.env.SITE_URL;return url?["",...Object.keys(offers),...Object.keys(pages).filter(slug=>slug!=="privacy"&&slug!=="consent")].map(slug=>({url:new URL("/"+slug,url).href})):[];}
export const dynamic = "force-static";
