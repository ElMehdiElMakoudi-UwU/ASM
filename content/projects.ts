import type { I18nList, I18nText } from "@/lib/i18n";

/**
 * Souhail Mharrech's projects. Le stade, Hôtel 5 étoiles, Gare routière and
 * Centre de santé come from his "Selected works 2026" portfolio; every
 * description of those is drawn from his own text in that document. Nothing
 * is invented — in particular there are no surfaces, budgets or client names,
 * because the portfolio gives none.
 *
 * TODO — confirm with the architect: `year` for the portfolio projects other
 * than Le stade (his PFE, promotion July 2025) is inferred from the studio
 * semesters, not documented.
 *
 * Tour ondulée, Résidence et piscine and Intérieurs de villa
 * come from renders supplied separately, outside the portfolio
 * document. Their text describes only what the images show; location, year,
 * frame and role are left empty (the site hides empty facts) until the
 * architect confirms them.
 *
 * Alma Marrakech comes from the "Alma Marrakech — résidence fermée" sketch
 * design dossier (Sept 2026). Every figure here is from that dossier; the
 * architect confirmed it is his project and that it is in Marrakech.
 *
 * Casa Luma (first published as "Villa aux arcades", hence the slug), Hôtel ESP,
 * Résidence de tourisme and the figures of Hôtel Azla come from the project
 * sheets supplied in December 2026.
 *
 * TODO — confirm with the architect: his role on Hôtel ESP and on the Asilah
 * residence (credited to Archifusion, as its brochure is), and the area of the
 * Asilah site (the documents give both 5,290 and 5,992 m², so neither is shown).
 */

/**
 * Four families, not eight. With a register this size a category per project
 * would give every filter a single result, which is no filter at all. The
 * precise programme is carried on each project instead.
 */
export const categories = ["equipment", "lodging", "housing", "urban", "reuse"] as const;

export type Category = (typeof categories)[number];

export const categoryLabels: Record<Category, I18nText> = {
  equipment: { fr: "Équipement public", en: "Public buildings" },
  lodging: { fr: "Hébergement", en: "Accommodation" },
  housing: { fr: "Habitat", en: "Housing" },
  urban: { fr: "Urbain et infrastructure", en: "Urban and infrastructure" },
  reuse: { fr: "Réhabilitation", en: "Adaptive reuse" },
};

export type GalleryShape = "wide" | "tall" | "plan" | "pair";

export type GalleryItem = {
  src: string | null;
  caption: I18nText;
  /**
   * "wide" spans the full measure, "tall" sits in a half column, "plan" is a
   * drawing shown whole on white with a magnifying lens, "pair" is a
   * before/after slider between `src` and `pair.src` (same viewpoint).
   */
  shape: GalleryShape;
  /** The second image of a "pair". */
  pair?: { src: string | null; caption: I18nText };
};

export type Project = {
  slug: string;
  /** Position in the portfolio. */
  ref: string;
  /** Kept in /admin only: no page, no listing, not in the sitemap. */
  draft?: boolean;
  title: string;
  category: Category;
  programme: I18nText;
  location: I18nText;
  year: string;
  /** How the project came about: thesis, studio, or work placement. */
  frame: I18nText;
  /** What he did on it. */
  role: I18nText;
  summary: I18nText;
  body: I18nList;
  cover: string | null;
  gallery: GalleryItem[];
  featured: boolean;
};

export const projects: Project[] = [
  {
    slug: "alma-marrakech",
    ref: "01",
    title: "Alma Marrakech",
    category: "housing",
    programme: {
      fr: "Résidence fermée de 115 villas",
      en: "Gated community of 115 villas",
    },
    location: { fr: "Marrakech", en: "Marrakech" },
    year: "2026",
    frame: { fr: "Esquisse architecturale", en: "Sketch design" },
    role: { fr: "Conception", en: "Design" },
    summary: {
      fr: "Cent quinze villas sur six hectares, deux types de maison et une rue pensée comme un jardin.",
      en: "A hundred and fifteen villas on six hectares, two house types, and a street designed as a garden.",
    },
    body: {
      fr: [
        "Le terrain, d'environ six hectares, se trouve aux portes de Marrakech, à proximité de la route nationale N7. Cet accès direct et cette visibilité en font un site à fort potentiel, notamment pour un habitat à vocation touristique.",
        "Le projet est une résidence fermée de 115 villas en rez-de-chaussée plus un étage, réparties en deux types : 34 villas de type 01 sur des lots d'environ 335 m², et 81 villas de type 02 sur des lots de 250 m². Les lots s'organisent en îlots le long de rues intérieures, avec plusieurs accès à la résidence, et un club house, une salle de sport et un équipement viennent compléter le programme.",
        "Chaque villa s'ouvre sur son jardin et sa piscine. Au rez-de-chaussée, le hall d'entrée distribue un salon marocain, un salon européen, un séjour et la cuisine ; à l'étage, une suite parentale avec dressing et des chambres ouvrent sur des terrasses. Le type 02 ajoute un séjour en double hauteur.",
        "Les façades alternent enduit blanc et parements couleur terre de Marrakech, rythmés par des débords de dalle et des garde-corps vitrés. Le long des rues, les palmiers, les jardins plantés et une place à jets d'eau font de l'espace commun un lieu où l'on s'arrête.",
      ],
      en: [
        "The site, about six hectares, lies on the edge of Marrakech, close to the N7 national road. That direct access and visibility give it strong potential, notably for tourism-oriented housing.",
        "The project is a gated community of 115 two-storey villas in two types: 34 Type 01 villas on plots of about 335 m², and 81 Type 02 villas on 250 m² plots. The plots are grouped in blocks along internal streets with several entrances to the residence, and a clubhouse, a gym and a community facility complete the brief.",
        "Every villa opens onto its own garden and pool. On the ground floor, the entrance hall leads to a Moroccan salon, a European-style lounge, a living room and the kitchen; upstairs, a master suite with dressing room and the bedrooms open onto terraces. Type 02 adds a double-height living room.",
        "The façades alternate white render with cladding in Marrakech's earth tones, set off by projecting slabs and glass balustrades. Along the streets, palms, planted gardens and a square with water jets make the shared space somewhere to stop.",
      ],
    },
    cover: "/projects/alma-marrakech-cover.jpg",
    gallery: [
      { src: "/projects/alma-marrakech-01.jpg", shape: "plan", caption: { fr: "Plan masse : 115 lots, les rues intérieures et les équipements", en: "Masterplan: 115 plots, the internal streets and the facilities" } },
      { src: "/projects/alma-marrakech-02.jpg", shape: "wide", caption: { fr: "L'entrée de la résidence", en: "The entrance to the residence" } },
      {
        src: "/projects/alma-marrakech-03.jpg",
        shape: "pair",
        caption: { fr: "La rue au coucher du soleil", en: "The street at sunset" },
        pair: { src: "/projects/alma-marrakech-04.jpg", caption: { fr: "La même rue, à la nuit tombée", en: "The same street at nightfall" } },
      },
      { src: "/projects/alma-marrakech-05.jpg", shape: "wide", caption: { fr: "La place aux jets d'eau", en: "The square with water jets" } },
      { src: "/projects/alma-marrakech-06.jpg", shape: "plan", caption: { fr: "Villa type 01, rez-de-chaussée", en: "Type 01 villa, ground floor" } },
      { src: "/projects/alma-marrakech-07.jpg", shape: "tall", caption: { fr: "Le séjour ouvert sur le jardin", en: "The living room open to the garden" } },
      { src: "/projects/alma-marrakech-08.jpg", shape: "tall", caption: { fr: "La piscine et la terrasse", en: "The pool and the terrace" } },
      { src: "/projects/alma-marrakech-09.jpg", shape: "tall", caption: { fr: "La suite parentale", en: "The master suite" } },
      { src: "/projects/alma-marrakech-10.jpg", shape: "tall", caption: { fr: "Le séjour en double hauteur", en: "The double-height living room" } },
    ],
    featured: true,
  },
  {
    slug: "villa-arcades",
    ref: "02",
    title: "Casa Luma",
    category: "housing",
    programme: { fr: "Villa familiale", en: "Family villa" },
    location: { fr: "Ksar Sghir", en: "Ksar Sghir" },
    year: "2026",
    frame: { fr: "Projet en cours", en: "Ongoing project" },
    role: { fr: "Conception", en: "Design" },
    summary: {
      fr: "Trois niveaux, trois matières : une arcade enduite, une loggia de pierre sèche, une boîte blanche en porte-à-faux.",
      en: "Three levels, three materials: a rendered arcade, a dry-stone loggia, a white box cantilevered above.",
    },
    body: {
      fr: [
        "La maison descend avec le terrain. Au niveau du jardin, une arcade de plein cintre enduite à la chaux ouvre les pièces de jour sur une terrasse en bois et la piscine ; un escalier extérieur longe le mur de clôture pour relier la rue au bas de la parcelle.",
        "Au-dessus, la façade recule : un mur de pierre sèche percé de baies cintrées, protégé par un garde-corps vitré, forme une loggia habitée où l'on mange dehors. Le dernier niveau est une boîte blanche aux angles arrondis qui déborde et abrite à son tour une terrasse sous une sous-face en bois.",
        "Les arcs et la pierre viennent du vocabulaire méditerranéen ; l'empilement des niveaux en retrait et en avancée, lui, est contemporain.",
        "La villa, estimée à 350 m² de planchers couverts, réunit un séjour familial, une salle à manger et une cuisine ouverte, puis trois à quatre chambres dont une suite parentale. Bois, pierre, travertin et textiles naturels prolongent à l'intérieur l'écriture des façades, et le séjour s'ouvre sur le jardin, la piscine et la Méditerranée.",
      ],
      en: [
        "The house steps down with the ground. At garden level, a lime-rendered arcade of round arches opens the day rooms onto a timber deck and the pool; an outside stair runs along the boundary wall from the street to the bottom of the plot.",
        "Above, the façade steps back: a dry-stone wall pierced by arched openings, behind a glass balustrade, makes a loggia to live and eat in. The top floor is a white box with rounded corners that overhangs and shelters a terrace of its own beneath a timber soffit.",
        "The arches and the stone come from the Mediterranean vocabulary; the stacking of levels, set back and pushed forward, is contemporary.",
        "The villa, estimated at 350 m² of covered floor area, brings together a family living room, a dining room and an open kitchen, then three to four bedrooms including a master suite. Timber, stone, travertine and natural textiles carry the language of the façades indoors, and the living room opens onto the garden, the pool and the Mediterranean.",
      ],
    },
    cover: "/projects/villa-arcades-cover.jpg",
    gallery: [
      { src: "/projects/villa-arcades-01.jpg", shape: "tall", caption: { fr: "La façade sur le jardin", en: "The garden façade" } },
      { src: "/projects/villa-arcades-02.jpg", shape: "tall", caption: { fr: "La piscine, lumière matinale", en: "The pool in morning light" } },
      { src: "/projects/villa-arcades-03.jpg", shape: "tall", caption: { fr: "Détail de façade à l'heure bleue", en: "Façade detail at blue hour" } },
      { src: "/projects/villa-arcades-04.jpg", shape: "tall", caption: { fr: "Le séjour ouvert sur le jardin", en: "The living room open to the garden" } },
      { src: "/projects/villa-arcades-05.jpg", shape: "tall", caption: { fr: "La cuisine et son îlot en travertin", en: "The kitchen and its travertine island" } },
      { src: "/projects/villa-arcades-06.jpg", shape: "tall", caption: { fr: "La suite parentale", en: "The master suite" } },
    ],
    featured: true,
  },
  {
    slug: "le-stade",
    ref: "03",
    title: "Le stade",
    category: "equipment",
    programme: {
      fr: "Reconversion du Grand Stade de Tanger",
      en: "Conversion of the Grand Stade de Tanger",
    },
    location: { fr: "Tanger", en: "Tangier" },
    year: "2025",
    frame: { fr: "Projet de fin d'études", en: "Final-year thesis" },
    role: { fr: "Intégralité du projet", en: "Sole author" },
    summary: {
      fr: "Rendre le Grand Stade de Tanger utile toute l'année, et non douze soirs par saison.",
      en: "Making the Grand Stade de Tanger useful all year, not twelve nights a season.",
    },
    body: {
      fr: [
        "Les grands stades posent un problème économique simple : ils coûtent en permanence et ne servent qu'épisodiquement. Passée la compétition qui les a fait construire, ils restent debout, vides, et pèsent sur la collectivité qui les entretient.",
        "Le projet prend le Grand Stade de Tanger comme cas d'étude et propose la multifonctionnalité comme réponse. Autour et sous les gradins viennent s'installer des fonctions qui vivent hors saison : commerces, salle de sport, cinéma, piste de bowling, salle de jeux, patinoire, musée du stade. L'enceinte devient un équipement de quartier qui se remplit les jours sans match.",
        "L'étude a porté sur l'intégralité du projet — analyse du site et de l'histoire de l'enceinte, plan masse, programmation des niveaux, coupes et images. Elle prolonge une expérience de terrain : au sein du cabinet d'architecture Anouar Amaoui, la participation au chantier du Grand Stade de Tanger, en suivi de chantier, coordination et préparation des dossiers de consultation.",
      ],
      en: [
        "Large stadiums pose a simple economic problem: they cost money continuously and are used only occasionally. Once the tournament that built them has passed, they stand empty and weigh on whoever maintains them.",
        "The project takes the Grand Stade de Tanger as its case and proposes multifunctionality as the answer. Around and beneath the stands sit uses that live out of season: shops, a gym, a cinema, a bowling alley, a games room, an ice rink, a stadium museum. The bowl becomes a neighbourhood facility that fills on days without a match.",
        "The study covered the whole project — site and stadium history, masterplan, programming of each level, sections and images. It follows on from time on site: at Cabinet d'architecture Anouar Amaoui, working on the construction of the Grand Stade de Tanger, on site supervision, coordination and tender documentation.",
      ],
    },
    cover: "/projects/le-stade-cover.jpg",
    gallery: [
      { src: "/projects/le-stade-01.jpg", shape: "plan", caption: { fr: "Plan masse : le stade et les équipements qui l'entourent", en: "Masterplan: the stadium and the facilities around it" } },
      { src: "/projects/le-stade-04.jpg", shape: "wide", caption: { fr: "Galerie commerciale sous les gradins", en: "Retail concourse beneath the stands" } },
      { src: "/projects/le-stade-03.jpg", shape: "tall", caption: { fr: "Axonométrie éclatée des niveaux", en: "Exploded axonometric of the levels" } },
      { src: "/projects/le-stade-05.jpg", shape: "tall", caption: { fr: "Insertion dans le grand paysage de Tanger", en: "Set into the wider landscape of Tangier" } },
      { src: "/projects/le-stade-02.jpg", shape: "plan", caption: { fr: "Coupe transversale", en: "Cross-section" } },
    ],
    featured: true,
  },
  {
    slug: "tour-ondulee",
    ref: "04",
    title: "Tour ondulée",
    category: "housing",
    programme: {
      fr: "Immeuble mixte : commerces, bureaux et logements",
      en: "Mixed-use: shops, offices and apartments",
    },
    location: { fr: "", en: "" },
    year: "",
    frame: { fr: "", en: "" },
    role: { fr: "", en: "" },
    summary: {
      fr: "Une tour de logements dont les balcons ondulent d'un étage à l'autre, posée sur un socle vitré de commerces et de bureaux.",
      en: "A residential tower whose balconies ripple from floor to floor, set on a glazed base of shops and offices.",
    },
    body: {
      fr: [
        "Le socle tient l'alignement de la rue : deux niveaux de commerces et un plateau de bureaux entièrement vitrés, qui gardent le trottoir animé.",
        "Au-dessus, la tour de logements est une grille sombre et régulière. Ce sont les nez de balcon, en blanc, qui la font bouger : chaque dalle ondule et se décale par rapport à celle du dessous, si bien que la façade change de dessin selon l'angle et l'heure.",
        "Chaque logement gagne ainsi un balcon profond par endroits, plus étroit ailleurs, et la tour se distingue des immeubles de brique qui l'entourent sans hausser le ton.",
      ],
      en: [
        "The base holds the street line: two floors of shops and a floor of offices, fully glazed, keeping the pavement lively.",
        "Above, the residential tower is a dark, regular grid. The white balcony edges are what make it move: each slab ripples and shifts against the one below, so the façade draws itself differently with the angle and the hour.",
        "Every apartment gets a balcony that is deep in places and narrower in others, and the tower stands apart from the brick blocks around it without raising its voice.",
      ],
    },
    cover: "/projects/tour-ondulee-cover.jpg",
    gallery: [],
    featured: true,
  },
  {
    slug: "interieurs-villa",
    ref: "05",
    title: "Intérieurs de villa",
    category: "housing",
    programme: { fr: "Architecture intérieure", en: "Interior architecture" },
    location: { fr: "", en: "" },
    year: "",
    frame: { fr: "", en: "" },
    role: { fr: "", en: "" },
    summary: {
      fr: "Deux séjours, deux registres : l'un contemporain sous double hauteur, l'autre qui fait entrer le salon marocain dans un plan ouvert.",
      en: "Two living spaces, two registers: one contemporary under a double height, one that brings the Moroccan salon into an open plan.",
    },
    body: {
      fr: [
        "Le premier séjour se développe sur double hauteur. Une mezzanine vitrée le domine, un escalier à marches suspendues monte le long d'un jardin intérieur, et de grands châssis toute hauteur s'effacent sur la terrasse et le jardin.",
        "Le second assemble deux mondes dans un même volume. D'un côté, un séjour contemporain autour d'une cheminée ; de l'autre, un salon marocain encadré d'arcs ciselés, sous un plafond en bois. Le même sol de marbre court sous les deux, et le patio planté au fond les relie.",
      ],
      en: [
        "The first living room rises through a double height. A glazed mezzanine looks down on it, a stair of floating treads climbs alongside an indoor garden, and full-height frames slide away onto the terrace and the garden.",
        "The second brings two worlds into one volume. On one side, a contemporary living area around a fireplace; on the other, a Moroccan salon framed by carved arches beneath a timber ceiling. The same marble floor runs under both, and the planted patio at the back ties them together.",
      ],
    },
    cover: "/projects/interieurs-villa-cover.jpg",
    gallery: [
      { src: "/projects/interieurs-villa-01.jpg", shape: "wide", caption: { fr: "Séjour contemporain et salon marocain, sur un même sol", en: "Contemporary living room and Moroccan salon, on one floor" } },
    ],
    featured: true,
  },
  {
    slug: "hotel-azla",
    ref: "06",
    title: "Hôtel Azla",
    category: "lodging",
    programme: { fr: "Hôtel cinq étoiles de 101 unités", en: "Five-star hotel, 101 units" },
    location: { fr: "Azla, Tétouan", en: "Azla, Tétouan" },
    year: "2023",
    frame: { fr: "Atelier S8", en: "Studio S8" },
    role: { fr: "Projet individuel", en: "Individual project" },
    summary: {
      fr: "Une façade en zig-zag, parce qu'une ligne brisée est plus longue qu'une ligne droite.",
      en: "A zig-zag façade, because a broken line is longer than a straight one.",
    },
    body: {
      fr: [
        "La parcelle est enclavée entre la courbe de la mer et les montagnes qui ferment l'arrière-plan d'Azla. Son atout est le front de mer ; tout le projet consiste à en tirer le maximum.",
        "D'où le parti : replier la façade principale en zig-zag pour allonger son développé et multiplier les chambres qui voient la mer. Les volumes se décalent ensuite les uns par rapport aux autres pour dégager des terrasses sur le front maritime, et le mouvement de l'ensemble suit celui de l'aménagement de la corniche.",
        "Le règlement fixait le cadre : CUS de 0,4, hauteur maximale de 15 mètres, recul de 4 mètres, parcelle minimale d'un hectare. Une ouverture zénithale éclaire le cœur du bâtiment et un porche marque l'entrée.",
        "Le programme compte 92 suites et 9 appartements familiaux sur 8 870 m² utiles, en rez-de-chaussée plus trois étages. Restaurant, lounge bar et bar rooftop, spa avec piscine intérieure chauffée, salle de fêtes, salles de conférences et coworking complètent l'hébergement ; 211 places de stationnement sont prévues en sous-sol.",
      ],
      en: [
        "The site is caught between the curve of the sea and the mountains closing the background at Azla. Its asset is the sea frontage, and the whole project is about taking as much of it as possible.",
        "Hence the move: folding the main façade into a zig-zag to lengthen its run and multiply the rooms that see the water. The volumes then step past one another to open terraces towards the sea, and the movement of the whole follows that of the corniche.",
        "Planning set the frame: a plot ratio of 0.4, a 15-metre height limit, a 4-metre setback and a one-hectare minimum plot. A rooflight brings daylight to the core, and a porch marks the entrance.",
        "The brief counts 92 suites and 9 family apartments over 8,870 m² of usable area, on a ground floor plus three storeys. A restaurant, a lounge bar and a rooftop bar, a spa with a heated indoor pool, a function hall, conference rooms and coworking complete the accommodation, with 211 parking spaces planned in the basement.",
      ],
    },
    cover: "/projects/hotel-azla-cover.jpg",
    gallery: [
      { src: "/projects/hotel-azla-01.jpg", shape: "wide", caption: { fr: "La façade en zig-zag, de nuit", en: "The zig-zag façade at night" } },
      { src: "/projects/hotel-azla-02.jpg", shape: "wide", caption: { fr: "Le parvis au crépuscule", en: "The forecourt at dusk" } },
      { src: "/projects/hotel-azla-03.jpg", shape: "wide", caption: { fr: "La façade ondulante", en: "The undulating façade" } },
      { src: "/projects/hotel-azla-04.jpg", shape: "wide", caption: { fr: "La promenade le long des jardins", en: "The walkway along the gardens" } },
    ],
    featured: true,
  },
  {
    slug: "centre-de-sante",
    ref: "07",
    title: "Centre de santé",
    category: "equipment",
    programme: {
      fr: "Kinésithérapie et rééducation fonctionnelle",
      en: "Physiotherapy and functional rehabilitation",
    },
    location: { fr: "Tétouan", en: "Tétouan" },
    year: "2025",
    frame: { fr: "Atelier S10", en: "Studio S10" },
    role: { fr: "Projet individuel", en: "Individual project" },
    summary: {
      fr: "Un centre dont la volumétrie est prise aux articulations du corps qu'il sert à réparer.",
      en: "A centre whose massing is taken from the joints of the body it exists to repair.",
    },
    body: {
      fr: [
        "Le programme est un centre de santé intégré, conçu spécifiquement pour la kinésithérapie et la rééducation fonctionnelle.",
        "La volumétrie s'inspire des articulations du corps humain : des pôles reliés par des pivots, qui produisent une figure articulée plutôt qu'un bloc. Ce n'est pas qu'une image — la liaison entre pôles organise le parcours du patient et le schéma de sécurité incendie.",
        "Les espaces de soin sont orientés pour recevoir la lumière naturelle, et le bassin de rééducation, sous charpente, forme le point bas et lumineux du parcours.",
      ],
      en: [
        "The brief is an integrated health centre, designed specifically for physiotherapy and functional rehabilitation.",
        "The massing takes after the joints of the human body: poles linked by pivots, producing an articulated figure rather than a block. It is not only an image — the link between poles organises the patient's route and the fire strategy.",
        "Treatment spaces are oriented for daylight, and the rehabilitation pool, under an exposed frame, forms the low, bright point of the sequence.",
      ],
    },
    cover: "/projects/centre-de-sante-cover.jpg",
    gallery: [
      { src: "/projects/centre-de-sante-01.jpg", shape: "wide", caption: { fr: "Maquette d'étude", en: "Study model" } },
      { src: "/projects/centre-de-sante-02.jpg", shape: "tall", caption: { fr: "Insertion dans le site", en: "Set into the site" } },
      { src: "/projects/centre-de-sante-03.jpg", shape: "plan", caption: { fr: "Plan : la liaison entre les pôles", en: "Plan: the link between the poles" } },
    ],
    featured: false,
  },
  {
    slug: "gare-routiere",
    ref: "08",
    title: "Gare routière",
    category: "reuse",
    programme: {
      fr: "Réaménagement de l'ancienne gare routière",
      en: "Adaptive reuse of the former bus station",
    },
    location: { fr: "Tétouan", en: "Tétouan" },
    year: "2024",
    frame: { fr: "Projet de stage", en: "Work placement" },
    role: { fr: "Conception", en: "Design" },
    summary: {
      fr: "L'ancienne gare routière de Tétouan reprise en parking public et en maison d'artiste.",
      en: "Tétouan's former bus station taken back as public parking and an artists' house.",
    },
    body: {
      fr: [
        "L'ancienne gare routière de Tétouan avait perdu sa fonction sans perdre sa place dans la ville. Le projet la réemploie plutôt que de la remplacer : un parking public d'un côté, une maison d'artiste de l'autre.",
        "Le bâtiment appartient au tissu de l'Ensanche, et l'étude a commencé par un relevé de ce voisinage — façades, gabarits, rythmes — pour situer l'intervention dans une famille existante plutôt que contre elle.",
        "À l'intérieur, les volumes de la gare, généreux parce qu'ils étaient faits pour des autocars, deviennent l'atout du programme culturel qui s'y installe.",
      ],
      en: [
        "Tétouan's former bus station had lost its function without losing its place in the city. The project reuses it rather than replacing it: public parking on one side, an artists' house on the other.",
        "The building belongs to the fabric of the Ensanche, and the study began by surveying that neighbourhood — façades, heights, rhythms — to place the intervention within an existing family rather than against it.",
        "Inside, the station's volumes, generous because they were built for coaches, become the asset of the cultural programme that moves in.",
      ],
    },
    cover: "/projects/gare-routiere-cover.jpg",
    gallery: [
      { src: "/projects/gare-routiere-01.jpg", shape: "plan", caption: { fr: "Relevé du voisinage : les façades de l'Ensanche", en: "Surveying the neighbours: the façades of the Ensanche" } },
      {
        src: "/projects/gare-routiere-02.jpg",
        shape: "pair",
        caption: { fr: "La halle réoccupée", en: "The hall reoccupied" },
        pair: { src: "/projects/gare-routiere-03.jpg", caption: { fr: "Vers la maison d'artiste", en: "Towards the artists' house" } },
      },
    ],
    featured: false,
  },
  {
    slug: "residence-piscine",
    ref: "09",
    title: "Résidence et piscine",
    category: "housing",
    programme: { fr: "Résidence de logements", en: "Apartment building" },
    location: { fr: "", en: "" },
    year: "",
    frame: { fr: "", en: "" },
    role: { fr: "", en: "" },
    summary: {
      fr: "Des appartements ouverts de bout en bout sur une piscine commune, et un toit-terrasse partagé.",
      en: "Apartments open end to end onto a shared pool, with a shared roof terrace.",
    },
    body: {
      fr: [
        "La résidence se retourne vers son jardin : chaque étage s'ouvre par de grandes baies coulissantes sur une terrasse continue, bordée d'un garde-corps vitré et plantée de bacs.",
        "En pied d'immeuble, les logements du rez-de-chaussée donnent de plain-pied sur la plage de la piscine commune. Au sommet, une pergola abrite un toit-terrasse partagé.",
        "La façade alterne enduit clair, pierre et panneaux sombres pour rythmer la longueur du bâtiment et lire chaque logement.",
      ],
      en: [
        "The building turns towards its garden: every floor opens through large sliding doors onto a continuous terrace, edged with a glass balustrade and lined with planters.",
        "At ground level, the apartments step straight out onto the deck of the shared pool. At the top, a pergola shelters a shared roof terrace.",
        "The façade alternates pale render, stone and dark panels to break up the length of the building and let each home read on its own.",
      ],
    },
    cover: "/projects/residence-piscine-cover.jpg",
    gallery: [],
    featured: false,
  },
  {
    slug: "hotel-esp",
    ref: "10",
    title: "Hôtel ESP",
    category: "lodging",
    programme: {
      fr: "Hôtel cinq étoiles, commerces et spa",
      en: "Five-star hotel, shops and spa",
    },
    location: { fr: "Tanger", en: "Tangier" },
    year: "2026",
    frame: { fr: "Esquisse architecturale", en: "Sketch design" },
    role: { fr: "", en: "" },
    summary: {
      fr: "Un hôtel urbain à deux minutes à pied de la gare TGV de Tanger, couronné d'un lounge et d'une piscine à débordement.",
      en: "A city hotel two minutes' walk from Tangier's high-speed rail station, crowned by a lounge and an infinity pool.",
    },
    body: {
      fr: [
        "L'hôtel occupe un terrain de 3 132 m² à proximité immédiate de la gare TGV de Tanger. Il associe dans un même bâtiment l'hébergement haut de gamme, les commerces, le bien-être et la restauration.",
        "Le socle, habillé de lames aux lignes ondulantes, accueille le lobby, l'administration et la bagagerie, avec un mall, un food court, un restaurant et un bar. Au-dessus, dix-neuf étages et une mezzanine portent les suites hôtelières et les penthouses, derrière des balcons filants aux angles arrondis.",
        "Un spa, une piscine intérieure et une salle de fitness complètent le séjour. Au sommet, à la cote de 63,20 mètres, le lounge panoramique et la piscine à débordement regardent la ville.",
      ],
      en: [
        "The hotel stands on a 3,132 m² site right by Tangier's high-speed rail station. It brings upscale accommodation, shops, wellness and dining together in a single building.",
        "The base, clad in slats that follow undulating lines, holds the lobby, administration and luggage room, with a mall, a food court, a restaurant and a bar. Above it, nineteen floors and a mezzanine carry the hotel suites and penthouses, behind continuous balconies with rounded corners.",
        "A spa, an indoor pool and a gym complete the stay. At the top, at a level of 63.20 metres, the panoramic lounge and the infinity pool look out over the city.",
      ],
    },
    cover: "/projects/hotel-esp-cover.jpg",
    gallery: [
      {
        src: "/projects/hotel-esp-01.jpg",
        shape: "pair",
        caption: { fr: "La tour de jour", en: "The tower by day" },
        pair: { src: "/projects/hotel-esp-02.jpg", caption: { fr: "La tour de nuit", en: "The tower at night" } },
      },
      { src: "/projects/hotel-esp-03.jpg", shape: "tall", caption: { fr: "Une suite hôtelière", en: "A hotel suite" } },
      { src: "/projects/hotel-esp-04.jpg", shape: "tall", caption: { fr: "Le lounge panoramique", en: "The panoramic lounge" } },
    ],
    featured: false,
  },
  {
    slug: "residence-asilah",
    ref: "11",
    title: "Résidence de tourisme",
    category: "lodging",
    programme: {
      fr: "Résidence touristique de 63 appartements",
      en: "Holiday residence of 63 apartments",
    },
    location: { fr: "Asilah", en: "Asilah" },
    year: "2026",
    frame: { fr: "Esquisse architecturale, Archifusion", en: "Sketch design, Archifusion" },
    role: { fr: "", en: "" },
    summary: {
      fr: "Deux volumes aux terrasses courbes, tournés vers les jardins, les piscines et l'horizon atlantique.",
      en: "Two volumes with curving terraces, turned towards the gardens, the pools and the Atlantic horizon.",
    },
    body: {
      fr: [
        "À proximité immédiate du littoral d'Asilah, cette résidence de tourisme de classe 2 s'ouvre sur le paysage côtier. Deux blocs reposent sur un socle mixte, et leur implantation ménage entre eux les espaces extérieurs.",
        "Le programme réunit 63 appartements et 6 commerces sur 12 646 m² de planchers couverts, sous-sol compris : un rez-de-chaussée, une mezzanine et trois étages, avec 96 places de stationnement en sous-sol.",
        "Les balcons filants, les angles arrondis et les vitrages donnent une lecture continue des façades. Le socle vitré relie l'architecture aux espaces ouverts ; la piscine, les terrasses et la végétation animent le cœur de l'ensemble et orientent les usages vers la mer.",
      ],
      en: [
        "Right by the Asilah shoreline, this class 2 holiday residence opens onto the coastal landscape. Two blocks rest on a mixed-use base, placed so as to keep the outdoor spaces between them.",
        "The brief brings together 63 apartments and 6 shops over 12,646 m² of covered floor area, basement included: a ground floor, a mezzanine and three storeys, with 96 parking spaces in the basement.",
        "Continuous balconies, rounded corners and glazing let the façades read as one line. The glazed base ties the architecture to the open spaces; the pool, the terraces and the planting bring the heart of the scheme to life and turn it towards the sea.",
      ],
    },
    cover: "/projects/residence-asilah-cover.jpg",
    gallery: [
      { src: "/projects/residence-asilah-01.jpg", shape: "plan", caption: { fr: "Plan masse paysager", en: "Landscape masterplan" } },
      { src: "/projects/residence-asilah-02.jpg", shape: "wide", caption: { fr: "Vue aérienne : la résidence et le littoral", en: "Aerial view: the residence and the shoreline" } },
      { src: "/projects/residence-asilah-03.jpg", shape: "wide", caption: { fr: "La façade et son socle vitré", en: "The façade and its glazed base" } },
      { src: "/projects/residence-asilah-04.jpg", shape: "tall", caption: { fr: "La cour intérieure et la piscine", en: "The inner courtyard and the pool" } },
      { src: "/projects/residence-asilah-05.jpg", shape: "tall", caption: { fr: "Vue d'ensemble de la piscine", en: "The pool, overall view" } },
      { src: "/projects/residence-asilah-06.jpg", shape: "wide", caption: { fr: "Terrasse, piscine et vue sur mer", en: "Terrace, pool and sea view" } },
      { src: "/projects/residence-asilah-07.jpg", shape: "tall", caption: { fr: "Le séjour ouvert sur l'horizon", en: "The living room open to the horizon" } },
      { src: "/projects/residence-asilah-08.jpg", shape: "tall", caption: { fr: "Chambre et terrasse privative", en: "Bedroom and private terrace" } },
      { src: "/projects/residence-asilah-09.jpg", shape: "wide", caption: { fr: "L'espace de restauration", en: "The dining area" } },
    ],
    featured: false,
  },
];

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}

export const featuredProjects = projects.filter((p) => p.featured);

export const usedCategories = categories.filter((c) =>
  projects.some((p) => p.category === c),
);
