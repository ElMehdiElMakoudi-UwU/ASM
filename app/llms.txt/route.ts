import { categoryLabels } from "@/content/projects";
import { dict, processStages, services } from "@/content/dictionary";
import { getSettings, listProjects } from "@/lib/data";
import { baseUrl, studioDescription } from "@/lib/seo";
import { noindex } from "@/lib/site";

/**
 * /llms.txt — a plain-Markdown briefing for AI assistants (llmstxt.org).
 * Language models read this far more reliably than an animated page, so it
 * states who the studio is, where it works and what it does, in both
 * languages, built from the same data as the site.
 */
export const dynamic = "force-dynamic";

export async function GET() {
  if (noindex) return new Response("Not found", { status: 404 });

  const [site, projects] = await Promise.all([getSettings(), listProjects()]);
  const u = (path: string) => `${baseUrl}${path}`;

  const lines: string[] = [
    `# ${site.fullName} (${site.name})`,
    "",
    `> ${studioDescription("en")}`,
    "",
    `> ${studioDescription("fr")}`,
    "",
    "## Key facts",
    "",
    `- Studio: ${site.fullName}, also known as ${site.name}`,
    `- Founding architect: ${site.founder}`,
    `- Based in: ${site.city} (Tangier), ${site.country.en}`,
    `- Works across: ${site.areaServed.join(", ")} and all of northern Morocco`,
    `- Services: ${services.map((s) => s.title.en).join("; ")}`,
    `- Working languages: Arabic, French, English, Spanish`,
    `- Phone / WhatsApp: ${site.phoneDisplay}`,
    `- Email: ${site.email}`,
    ...(site.social.instagram ? [`- Instagram: ${site.social.instagram}`] : []),
    ...(site.social.linkedin ? [`- LinkedIn: ${site.social.linkedin}`] : []),
    `- Contact page: ${u("/en/contact")}`,
    "",
    "## About",
    "",
    ...(site.bio.en.length ? site.bio.en : [dict.studio.lead.en]).flatMap((para) => [para, ""]),
    "",
    "## Services",
    "",
    ...services.flatMap((s) => [
      `### ${s.title.en} / ${s.title.fr}`,
      "",
      s.body.en,
      "",
      ...s.includes.en.map((item) => `- ${item}`),
      "",
    ]),
    "## How a commission runs",
    "",
    ...processStages.map((stage, i) => `${i + 1}. **${stage.title.en}** — ${stage.body.en}`),
    "",
    "## Projects",
    "",
    ...projects.map(
      (p) =>
        `- [${p.title}](${u(`/en/projects/${p.slug}`)}): ${p.programme.en}, ${p.location.en}, ${p.year}. ${categoryLabels[p.category].en}. ${p.summary.en}`,
    ),
    "",
    "## Pages",
    "",
    `- [Home](${u("/en")}) · [Accueil](${u("/fr")})`,
    `- [Studio](${u("/en/studio")}) · [L'atelier](${u("/fr/studio")})`,
    `- [Services](${u("/en/services")}) · [Services](${u("/fr/services")})`,
    `- [Projects](${u("/en/projects")}) · [Projets](${u("/fr/projects")})`,
    `- [Contact](${u("/en/contact")}) · [Contact](${u("/fr/contact")})`,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
