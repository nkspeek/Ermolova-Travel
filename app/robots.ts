import { sitePage } from "@/lib/content";
import type { MetadataRoute } from "next";
export default function robots():MetadataRoute.Robots {const url=process.env.SITE_URL || (process.env.PAGES_BUILD === "1" ? sitePage() : undefined);return {rules:{userAgent:"*",...(url?{allow:"/",disallow:"/api/"}:{disallow:"/"})},...(url?{sitemap:new URL("sitemap.xml",url).href}:{})};}
export const dynamic = "force-static";
