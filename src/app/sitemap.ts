import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const routes = [
    "",
    "/about",
    "/rooms",
    "/gallery",
    "/experiences",
    "/contact",
    "/book",
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" || route === "/rooms" ? "weekly" : "monthly",
    priority: route === "" ? 1.0 : route === "/book" || route === "/rooms" ? 0.9 : 0.75,
  }));
}
