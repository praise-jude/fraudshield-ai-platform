import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/dashboard", "/auth/callback", "/auth/reset-password"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
