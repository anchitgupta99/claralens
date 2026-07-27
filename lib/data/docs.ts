import type { DocArticle, DocCategory } from "@/lib/types";

/**
 * The documentation index. Every article title is listed so the nav is
 * complete; only `introduction` is written for now (status "published"), the
 * rest are stubs that render a "coming soon" state. Introduction is served at
 * /docs; all other articles at /docs/<slug>.
 */
const RAW: { id: string; title: string; articles: [string, string][] }[] = [
  {
    id: "getting-started",
    title: "Getting started",
    articles: [
      ["introduction", "Introduction"],
      ["quick-start", "Quick start"],
      ["core-concepts", "Core concepts"],
    ],
  },
  {
    id: "interactions",
    title: "Interactions & evaluations",
    articles: [
      ["browsing-interactions", "Browsing interactions"],
      ["reading-an-evaluation", "Reading an evaluation"],
      ["overriding-a-score", "Overriding a score"],
      ["evidence-and-moments", "Evidence & moments"],
    ],
  },
  {
    id: "quality",
    title: "Quality setup",
    articles: [
      ["detectors", "Detectors"],
      ["templates-and-scoring-trees", "Templates & scoring trees"],
      ["ztp-parameters", "ZTP parameters"],
      ["dictionaries", "Dictionaries"],
    ],
  },
  {
    id: "data",
    title: "Data",
    articles: [
      ["connections", "Connections"],
      ["batches", "Batches (fetch & upload)"],
      ["assignments", "Assignments"],
    ],
  },
  {
    id: "insights",
    title: "Insights & review",
    articles: [
      ["insights-dashboard", "Insights dashboard"],
      ["detector-health", "Detector health"],
      ["calibration", "Calibration"],
      ["sampling-and-rebuttals", "Sampling & rebuttals"],
    ],
  },
  {
    id: "admin",
    title: "Administration",
    articles: [
      ["users-and-roles", "Users & roles"],
      ["integrations", "Integrations"],
      ["retention-and-audit", "Retention & audit"],
      ["branding", "Branding"],
    ],
  },
  {
    id: "reference",
    title: "Reference",
    articles: [
      ["glossary", "Glossary"],
      ["scoring-model", "Scoring model"],
      ["faq", "FAQ"],
    ],
  },
];

/** Slugs that have written content. Everything else renders as a stub. */
const PUBLISHED = new Set(["introduction"]);

export const DOC_CATEGORIES: DocCategory[] = RAW.map((c) => ({
  id: c.id,
  title: c.title,
  articles: c.articles.map(([slug, title]) => ({
    slug,
    title,
    status: PUBLISHED.has(slug) ? "published" : "stub",
    href: slug === "introduction" ? "/docs" : `/docs/${slug}`,
  })),
}));

const ALL_ARTICLES: DocArticle[] = DOC_CATEGORIES.flatMap((c) => c.articles);

export function articleBySlug(slug: string): DocArticle | undefined {
  return ALL_ARTICLES.find((a) => a.slug === slug);
}

/** Slugs for the /docs/[...slug] route — every article except Introduction. */
export function docSlugs(): string[] {
  return ALL_ARTICLES.filter((a) => a.slug !== "introduction").map(
    (a) => a.slug,
  );
}
