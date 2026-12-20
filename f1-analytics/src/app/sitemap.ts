import type { MetadataRoute } from "next";
import { PRODUCTS } from "@/lib/analytics/registry";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const now = new Date();
  const staticRoutes = [
    "/",
    "/standings",
    "/chart-studio",
    "/charts-catalogue",
    "/newsroom",
    "/paddock-pulse",
    "/risers-desk/top-20-2026",
    "/data-lab",
    "/race-calendar",
    "/race-center",
    "/paddock-corner",
    "/drivers-lounge",
    "/cars-garage",
    "/season-pulse",
    "/premium",
  ];
  const productRoutes = PRODUCTS.map(p => `/analytics/${p.slug}`);

  return [...staticRoutes, ...productRoutes].map(route => ({
    url: `${baseUrl}${route === "/" ? "" : route}`,
    lastModified: now,
    changeFrequency: route === "/" || route === "/newsroom" || route === "/data-lab" ? "daily" : "weekly",
    priority: route === "/" ? 1.0 : route === "/newsroom" || route === "/data-lab" ? 0.9 : 0.8,
  }));
}

