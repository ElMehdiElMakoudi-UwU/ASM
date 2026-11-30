import Image from "next/image";
import Link from "next/link";
import { Placeholder } from "@/components/placeholder";
import { categoryLabels, type Project } from "@/content/projects";
import type { Locale } from "@/lib/i18n";

/** A project as an angled-corner image with its name, programme and place. */
export function ProjectCard({
  project,
  locale,
  cursor,
  sizes = "(min-width: 721px) 60vw, 90vw",
  hidden = false,
}: {
  project: Project;
  locale: Locale;
  cursor: string;
  sizes?: string;
  hidden?: boolean;
}) {
  return (
    <Link
      href={`/${locale}/projects/${project.slug}`}
      className={`pcard${hidden ? " hide" : ""}`}
      data-cursor={cursor}
      data-type={project.category}
    >
      <div className="pcard-media">
        {project.cover ? (
          <Image src={project.cover} alt={project.title} fill sizes={sizes} />
        ) : (
          <Placeholder seed={project.slug} className="absolute inset-0 h-full w-full" />
        )}
      </div>
      <div className="pcard-info">
        <h3>
          <span className="pcard-ref">{project.ref}</span>
          {project.title}
        </h3>
        <span>
          {[categoryLabels[project.category][locale], project.location[locale]].filter(Boolean).join(" · ")}
        </span>
      </div>
    </Link>
  );
}
