"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { FloatImage } from "@/components/site/float-image";
import { ProjectCard } from "@/components/site/project-card";
import { dict } from "@/content/dictionary";
import { categories, categoryLabels, type Category, type Project } from "@/content/projects";
import { gsap, prefersReducedMotion, ScrollTrigger } from "@/lib/gsap";
import type { Locale } from "@/lib/i18n";

/** The projects page: filter by programme, and switch between gallery and index. */
export function ProjectsIndex({ projects, locale }: { projects: Project[]; locale: Locale }) {
  const [filter, setFilter] = useState<Category | "all">("all");
  const [view, setView] = useState<"grid" | "list">("grid");
  const grid = useRef<HTMLDivElement>(null);
  const used = categories.filter((c) => projects.some((p) => p.category === c));
  const shown = (p: Project) => filter === "all" || p.category === filter;

  const animate = () => {
    requestAnimationFrame(() => {
      if (!prefersReducedMotion() && grid.current) {
        gsap.fromTo(
          grid.current.querySelectorAll(".pcard:not(.hide)"),
          { opacity: 0, y: 26 },
          { opacity: 1, y: 0, duration: 0.8, stagger: 0.06, ease: "expo.out" },
        );
      }
      ScrollTrigger.refresh();
    });
  };

  const chips: [Category | "all", string, number][] = [
    ["all", dict.projects.filterAll[locale], projects.length],
    ...used.map(
      (c) =>
        [c, categoryLabels[c][locale], projects.filter((p) => p.category === c).length] as [
          Category,
          string,
          number,
        ],
    ),
  ];

  return (
    <>
      <div className="pi-bar">
        <div className="chips" role="group" aria-label={dict.projects.filterLabel[locale]}>
          {chips.map(([key, label, n]) => (
            <button
              key={key}
              type="button"
              className="chip"
              aria-pressed={filter === key}
              onClick={() => {
                setFilter(key);
                animate();
              }}
            >
              {label}
              <small>{n}</small>
            </button>
          ))}
        </div>
        <div className="chips" role="group" aria-label={dict.ui.viewLabel[locale]}>
          {(["grid", "list"] as const).map((v) => (
            <button
              key={v}
              type="button"
              className="chip"
              aria-pressed={view === v}
              onClick={() => {
                setView(v);
                requestAnimationFrame(() => ScrollTrigger.refresh());
              }}
            >
              {v === "grid" ? dict.ui.viewGrid[locale] : dict.ui.viewList[locale]}
            </button>
          ))}
        </div>
      </div>

      <div ref={grid} className={`pi-grid${filter !== "all" ? " filtered" : ""}${view === "list" ? " hide" : ""}`}>
        {projects.map((p) => (
          <ProjectCard
            key={p.slug}
            project={p}
            locale={locale}
            cursor={dict.ui.view[locale]}
            sizes="(min-width: 721px) 58vw, 92vw"
            hidden={!shown(p)}
          />
        ))}
      </div>

      <div className={`pi-list${view === "grid" ? " hide" : ""}`} id="pi-list">
        {projects.filter(shown).map((p) => (
          <Link key={p.slug} href={`/${locale}/projects/${p.slug}`} data-float={p.slug}>
            <span className="num">{p.ref}</span>
            <span className="display d-m">{p.title}</span>
            <span className="muted">{categoryLabels[p.category][locale]}</span>
            <span className="muted">{p.location[locale]}</span>
            <span className="muted yr">{p.year}</span>
          </Link>
        ))}
      </div>
      <FloatImage
        scope="#pi-list"
        images={projects.filter((p) => p.cover).map((p) => ({ key: p.slug, src: p.cover! }))}
      />
    </>
  );
}
