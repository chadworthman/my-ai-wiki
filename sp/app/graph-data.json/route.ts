import type { RouteCtx, RouteRequest, RouteResponse } from "spacepress/server";

export const access = "anyone";

// Raw rows for the connections graph (/connections). The browser works out the links (public/graph/build.js).
export async function GET(request: RouteRequest, { db }: RouteCtx): Promise<RouteResponse> {
  const terms = await db.terms.list({ limit: 2000 });
  const concepts = await db.concepts.list({ orderBy: { sort: "asc" }, limit: 500 });
  const compares = await db.compares.list({ limit: 500 });
  const models = await db.models.list({ limit: 500 });
  const products = await db.products.list({ limit: 1000 });
  const events = await db.events.list({ limit: 2000 });
  const stories = await db.stories.list({ limit: 500 });
  const equivalents = await db.equivalents.list({ limit: 2000 });
  const body = JSON.stringify({
    terms: terms.map((t) => ({ slug: t.slug, term: t.term, category: t.category, short: t.short, seeAlso: t.seeAlso || "" })),
    concepts: concepts.map((c) => ({ slug: c.slug, title: c.title, summary: c.summary, terms: c.terms || "" })),
    compares: compares.map((c) => ({ aSlug: c.aSlug || "", bSlug: c.bSlug || "" })),
    models: models.filter((m) => m.status !== "legacy").map((m) => ({ name: m.name, maker: m.maker, kind: m.kind, frontier: m.frontier, strengths: m.strengths, weaknesses: m.weaknesses, bestFor: m.bestFor, fit: m.fit || "", icon: m.icon || "" })),
    products: products.map((p) => ({ slug: p.slug, name: p.name, maker: p.maker, kind: p.kind, what: p.what, why: p.why || "", workflows: p.workflows || "", icon: p.icon || "" })),
    events: events.map((e) => ({ date: e.date, title: e.title, summary: e.summary || "" })),
    stories: stories.map((s) => ({ title: s.title, summary: s.summary || "" })),
    equivalents: equivalents.map((e) => ({ category: e.category, name: e.name, href: e.href || "" })),
  });
  return { status: 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=900" }, body: body };
}
