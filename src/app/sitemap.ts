import type { MetadataRoute } from "next";
import { siteConfig } from "@/data/siteConfig";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = siteConfig.siteUrl;
  const routes = [
    "",
    "/about",
    "/rooms",
    "/gallery",
    "/experiences",
    "/contact",
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" || route === "/rooms" ? "weekly" : "monthly",
    priority: route === "" ? 1.0 : route === "/rooms" ? 0.9 : 0.8,
  }));
}
