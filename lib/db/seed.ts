import { projects as seedProjects } from "@/content/projects";
import { dict } from "@/content/dictionary";
import { site } from "@/lib/site";
import { db } from "@/lib/db/client";

/**
 * Projects added to the seed after the site first went live. A database
 * seeded before then never sees them, because the initial seed only runs on
 * an empty table, so each batch is inserted once into an existing database
 * and recorded in `seed_batches`. Recording it means a project later deleted
 * in /admin is not brought back on the next boot.
 *
 * A batch can also `refresh` fields of projects already in the database from
 * the seed copy, once, for corrections that must reach the live site.
 */
type RefreshField = "ref" | "featured" | "location" | "role" | "body";
const seedBatches: {
  id: string;
  slugs?: string[];
  first?: boolean;
  refresh?: { slug: string; fields: RefreshField[] }[];
  remove?: string[];
  /** Puts these projects first, in this order, ahead of any others. */
  reorder?: string[];
  /**
   * Fields to bring up to the seed copy only where they still hold the old
   * text given here, so anything edited in /admin is kept.
   */
  replace?: { slug: string; was: Record<string, string> }[];
  /** Adds the last n body paragraphs and gallery images of the seed copy. */
  append?: { slug: string; body: number; gallery: number }[];
}[] = [
  {
    id: "2026-11-housing",
    slugs: ["villa-arcades", "tour-ondulee", "residence-piscine", "interieurs-villa"],
  },
  // The lead project: placed at the top of the register, so it also opens
  // the homepage slideshow.
  { id: "2026-11-alma", slugs: ["alma-marrakech"], first: true },
  // Alma confirmed as his project, in Marrakech; Le stade's site work credited
  // to the practice he was with at the time.
  {
    id: "2026-11-corrections",
    refresh: [
      { slug: "alma-marrakech", fields: ["location", "role"] },
      { slug: "le-stade", fields: ["body"] },
    ],
  },
  // Four projects judged below the level of the site, taken out; the
  // remaining ones renumbered 01–09 in register order.
  {
    id: "2026-11-trim",
    remove: ["cinquieme-facade", "hybride-urbain", "dar-el-hayat", "parking-sous-sol"],
    refresh: [
      "alma-marrakech", "le-stade", "hotel-azla", "gare-routiere", "centre-de-sante",
      "villa-arcades", "tour-ondulee", "residence-piscine", "interieurs-villa",
    ].map((slug) => ({ slug, fields: ["ref"] as RefreshField[] })),
  },
  // "Projets choisis" and the homepage slideshow both show the featured
  // projects: the strongest six, moved to the top of the register as 01–06.
  {
    id: "2026-11-selection",
    reorder: [
      "alma-marrakech", "villa-arcades", "le-stade", "tour-ondulee", "interieurs-villa",
      "hotel-azla", "centre-de-sante", "gare-routiere", "residence-piscine",
    ],
    refresh: [
      "alma-marrakech", "villa-arcades", "le-stade", "tour-ondulee", "interieurs-villa",
      "hotel-azla", "centre-de-sante", "gare-routiere", "residence-piscine",
    ].map((slug) => ({ slug, fields: ["ref", "featured"] as RefreshField[] })),
  },
  // Two new projects, and the full project sheets of two already on the site:
  // Villa aux arcades is Casa Luma, Hôtel 5 étoiles is Hôtel Azla.
  {
    id: "2026-12-sheets",
    slugs: ["hotel-esp", "residence-asilah"],
    replace: [
      {
        slug: "villa-arcades",
        was: {
          title: "Villa aux arcades", programme_fr: "Villa", programme_en: "Private house",
          location_fr: "", location_en: "", year: "", frame_fr: "", frame_en: "", role_fr: "", role_en: "",
        },
      },
      {
        slug: "hotel-azla",
        was: { title: "Hôtel 5 étoiles", programme_fr: "Équipement hôtelier", programme_en: "Hotel" },
      },
    ],
    append: [
      { slug: "villa-arcades", body: 1, gallery: 6 },
      { slug: "hotel-azla", body: 1, gallery: 3 },
    ],
  },
];

type SeedProject = (typeof seedProjects)[number];

/** A seed project as the columns of its database row. */
const toRow = (p: SeedProject) => ({
  slug: p.slug,
  ref: p.ref,
  title: p.title,
  category: p.category,
  programme_fr: p.programme.fr,
  programme_en: p.programme.en,
  location_fr: p.location.fr,
  location_en: p.location.en,
  year: p.year,
  frame_fr: p.frame.fr,
  frame_en: p.frame.en,
  role_fr: p.role.fr,
  role_en: p.role.en,
  summary_fr: p.summary.fr,
  summary_en: p.summary.en,
  body_fr: JSON.stringify(p.body.fr),
  body_en: JSON.stringify(p.body.en),
  cover: p.cover,
  gallery: JSON.stringify(p.gallery),
  featured: p.featured ? 1 : 0,
});

/**
 * First boot only: copies the hand-written portfolio and practice details
 * into the database, so nothing already correct in the codebase is lost.
 * After that, only seed batches not yet applied are inserted (see above).
 */
export function seedIfEmpty() {
  db.exec("CREATE TABLE IF NOT EXISTS seed_batches (id TEXT PRIMARY KEY)");
  const projectCount = (
    db.prepare("SELECT COUNT(*) AS n FROM projects").get() as { n: number }
  ).n;

  {
    const insert = db.prepare(`
      INSERT OR IGNORE INTO projects (
        slug, ref, title, category, programme_fr, programme_en,
        location_fr, location_en, year, frame_fr, frame_en, role_fr, role_en,
        summary_fr, summary_en, body_fr, body_en, cover, gallery, featured, sort_order
      ) VALUES (
        @slug, @ref, @title, @category, @programme_fr, @programme_en,
        @location_fr, @location_en, @year, @frame_fr, @frame_en, @role_fr, @role_en,
        @summary_fr, @summary_en, @body_fr, @body_en, @cover, @gallery, @featured, @sort_order
      )
    `);
    const insertOne = (p: (typeof seedProjects)[number], i: number) =>
      insert.run({ ...toRow(p), sort_order: i });
    const refreshFields = (p: (typeof seedProjects)[number], fields: RefreshField[]) => {
      for (const f of fields) {
        if (f === "ref") {
          db.prepare("UPDATE projects SET ref = ? WHERE slug = ?").run(p.ref, p.slug);
          continue;
        }
        if (f === "featured") {
          db.prepare("UPDATE projects SET featured = ? WHERE slug = ?").run(p.featured ? 1 : 0, p.slug);
          continue;
        }
        const [fr, en] =
          f === "body"
            ? [JSON.stringify(p.body.fr), JSON.stringify(p.body.en)]
            : [p[f].fr, p[f].en];
        db.prepare(`UPDATE projects SET ${f}_fr = ?, ${f}_en = ? WHERE slug = ?`).run(fr, en, p.slug);
      }
    };
    const replaceUnedited = (p: SeedProject, was: Record<string, string>) => {
      const row: Record<string, unknown> = toRow(p);
      for (const [column, old] of Object.entries(was)) {
        db.prepare(`UPDATE projects SET ${column} = ? WHERE slug = ? AND ${column} = ?`).run(row[column], p.slug, old);
      }
    };
    const appendTo = (p: SeedProject, counts: { body: number; gallery: number }) => {
      const row = db.prepare("SELECT body_fr, body_en, gallery FROM projects WHERE slug = ?").get(p.slug) as
        | { body_fr: string; body_en: string; gallery: string }
        | undefined;
      if (!row) return; // deleted in /admin
      // Skips what is already there: a row inserted by an earlier batch in this
      // same boot comes from the current seed and is complete.
      const add = (json: string, items: unknown[]) => {
        const current = (JSON.parse(json) as unknown[]).map((x) => JSON.stringify(x));
        return `[${[...current, ...items.map((x) => JSON.stringify(x)).filter((x) => !current.includes(x))].join(",")}]`;
      };
      db.prepare("UPDATE projects SET body_fr = ?, body_en = ?, gallery = ? WHERE slug = ?").run(
        add(row.body_fr, p.body.fr.slice(-counts.body)),
        add(row.body_en, p.body.en.slice(-counts.body)),
        add(row.gallery, p.gallery.slice(-counts.gallery)),
        p.slug,
      );
    };
    const insertMany = db.transaction((rows: typeof seedProjects) => {
      rows.forEach((p, i) => insertOne(p, i));
    });
    const markBatch = db.prepare("INSERT OR IGNORE INTO seed_batches (id) VALUES (?)");
    const applied = new Set(
      (db.prepare("SELECT id FROM seed_batches").all() as { id: string }[]).map((r) => r.id),
    );

    if (projectCount === 0) {
      // A fresh database gets everything, and every batch counts as applied.
      insertMany(seedProjects);
      seedBatches.forEach((b) => markBatch.run(b.id));
    } else {
      // An existing one gets only the batches it has not seen yet, placed
      // after whatever order /admin has set.
      const { lo, hi } = db
        .prepare("SELECT COALESCE(MIN(sort_order), 0) AS lo, COALESCE(MAX(sort_order), -1) AS hi FROM projects")
        .get() as { lo: number; hi: number };
      db.transaction(() => {
        let last = hi + 1;
        let first = lo - 1;
        for (const batch of seedBatches) {
          if (applied.has(batch.id)) continue;
          const rows = (batch.slugs ?? [])
            .map((slug) => seedProjects.find((x) => x.slug === slug))
            .filter((p) => p !== undefined);
          if (batch.first) {
            [...rows].reverse().forEach((p) => insertOne(p, first--));
          } else {
            rows.forEach((p) => insertOne(p, last++));
          }
          for (const slug of batch.remove ?? []) {
            db.prepare("DELETE FROM projects WHERE slug = ?").run(slug);
          }
          if (batch.reorder) {
            const lowest = (
              db.prepare("SELECT COALESCE(MIN(sort_order), 0) AS m FROM projects").get() as { m: number }
            ).m;
            const setOrder = db.prepare("UPDATE projects SET sort_order = ? WHERE slug = ?");
            const base = lowest - batch.reorder.length;
            batch.reorder.forEach((slug, i) => setOrder.run(base + i, slug));
          }
          for (const { slug, fields } of batch.refresh ?? []) {
            const p = seedProjects.find((x) => x.slug === slug);
            if (p) refreshFields(p, fields);
          }
          for (const { slug, was } of batch.replace ?? []) {
            const p = seedProjects.find((x) => x.slug === slug);
            if (p) replaceUnedited(p, was);
          }
          for (const { slug, ...counts } of batch.append ?? []) {
            const p = seedProjects.find((x) => x.slug === slug);
            if (p) appendTo(p, counts);
          }
          markBatch.run(batch.id);
        }
      })();
    }
  }

  const settingsRow = db
    .prepare("SELECT id FROM site_settings WHERE id = 1")
    .get();

  if (!settingsRow) {
    db.prepare(`
      INSERT OR IGNORE INTO site_settings (
        id, full_name, founder, city, street_fr, street_en,
        postal_city_fr, postal_city_en, phone_display, phone_href,
        whatsapp_display, whatsapp_number, email, coordinates, map_query,
        instagram, linkedin, ordre_number, bio_fr, bio_en, portrait
      ) VALUES (
        1, @full_name, @founder, @city, @street_fr, @street_en,
        @postal_city_fr, @postal_city_en, @phone_display, @phone_href,
        @whatsapp_display, @whatsapp_number, @email, @coordinates, @map_query,
        @instagram, @linkedin, @ordre_number, @bio_fr, @bio_en, @portrait
      )
    `).run({
      full_name: site.fullName,
      founder: site.founder,
      city: site.city,
      street_fr: site.street.fr,
      street_en: site.street.en,
      postal_city_fr: site.postalCity.fr,
      postal_city_en: site.postalCity.en,
      phone_display: site.phoneDisplay,
      phone_href: site.phoneHref,
      whatsapp_display: site.whatsappDisplay,
      whatsapp_number: site.whatsappNumber,
      email: site.email,
      coordinates: site.coordinates,
      map_query: site.mapQuery,
      instagram: site.social.instagram,
      linkedin: site.social.linkedin,
      ordre_number: site.ordreNumber,
      bio_fr: JSON.stringify(dict.studio.bio.fr),
      bio_en: JSON.stringify(dict.studio.bio.en),
      portrait: "/souhail-mharrech.jpg",
    });
  }
}

seedIfEmpty();
