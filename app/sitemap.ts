import type { MetadataRoute } from "next";
import { listProjects } from "@/lib/data";
import { locales } from "@/lib/i18n";
import { baseUrl } from "@/lib/seo";

// Built per request: the build only sees the seed content, not the live database.
export const dynamic = "force-dynamic";

function alternates(path: string) {
  return {
    languages: Object.fromEntries([
      ...locales.map((l) => [l, `${baseUrl}/${l}${path}`]),
      ["x-default", `${baseUrl}/fr${path}`],
    ]),
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Read from the database, not the seed file, so projects added in /admin
  // are listed too.
  const projects = await listProjects();
  const pages = ["", "/projects", "/services", "/studio", "/contact", "/confidentialite"];
  const now = new Date();

  const staticEntries = locales.flatMap((locale) =>
    pages.map((page) => ({
      url: `${baseUrl}/${locale}${page}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: page === "" ? 1 : 0.8,
      alternates: alternates(page),
    })),
  );

  const projectEntries = locales.flatMap((locale) =>
    projects.map((project) => ({
      url: `${baseUrl}/${locale}/projects/${project.slug}`,
      lastModified: now,
      changeFrequency: "yearly" as const,
      priority: 0.6,
      alternates: alternates(`/projects/${project.slug}`),
      images: [project.cover, ...project.gallery.map((g) => g.src)]
        .filter((src): src is string => Boolean(src))
        .map((src) => `${baseUrl}${src}`),
    })),
  );

  return [...staticEntries, ...projectEntries];
}
