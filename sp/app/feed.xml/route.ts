import type { RouteCtx, RouteRequest, RouteResponse } from "spacepress/server";

export const access = "anyone";

const BASE = "https://my-ai-wiki.space.fast";

type Item = { title: string; link: string; desc: string; date: string; cat: string };

function esc(s: string): string {
  return s.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;");
}

function rfc(d: string): string {
  const t = Date.parse((d || "").slice(0, 10) + "T12:00:00Z");
  return t > 0 ? new Date(t).toUTCString() : new Date().toUTCString();
}

// RSS 2.0: newly added glossary terms, concepts, comparisons, models and products (latest 50).
export async function GET(request: RouteRequest, { db }: RouteCtx): Promise<RouteResponse> {
  const items: Item[] = [];
  for (const t of await db.terms.list({ orderBy: { id: "desc" }, limit: 30 })) items.push({ title: "Term: " + t.term, link: "/t/" + t.slug, desc: t.short, date: t.createdAt || "", cat: "glossary" });
  for (const c of await db.concepts.list({ orderBy: { id: "desc" }, limit: 15 })) items.push({ title: "Concept: " + c.title, link: "/c/" + c.slug, desc: c.summary || "", date: c.createdAt || "", cat: "concepts" });
  for (const c of await db.compares.list({ orderBy: { id: "desc" }, limit: 15 })) items.push({ title: "Compare: " + c.a + " vs " + c.b, link: "/vs/" + c.slug, desc: c.summary || "", date: c.createdAt || "", cat: "comparisons" });
  for (const m of await db.models.list({ orderBy: { id: "desc" }, limit: 30 })) {
    if (m.status !== "legacy") items.push({ title: "Model: " + m.name + " (" + m.maker + ")", link: "/models", desc: m.bestFor || "", date: m.createdAt || "", cat: "models" });
  }
  for (const p of await db.products.list({ orderBy: { id: "desc" }, limit: 30 })) items.push({ title: "Product: " + p.name, link: "/p/" + p.slug, desc: p.what || "", date: p.createdAt || "", cat: "products" });
  items.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  let body = '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>\n';
  body = body + "<title>my-ai-wiki: new additions</title><link>" + BASE + "/</link>";
  body = body + '<atom:link href="' + BASE + '/feed.xml" rel="self" type="application/rss+xml"/>';
  body = body + "<description>New glossary terms, concepts, comparisons, models and products on Chad's personal AI wiki. AI-generated (Claude Code), not necessarily verified.</description><language>en</language>\n";
  let n = 0;
  for (const it of items) {
    if (n >= 50) break;
    n = n + 1;
    body = body + "<item><title>" + esc(it.title) + "</title><link>" + BASE + it.link + "</link><guid isPermaLink=\"false\">" + esc(it.cat + ":" + it.link + ":" + it.title) + "</guid><category>" + it.cat + "</category><pubDate>" + rfc(it.date) + "</pubDate><description>" + esc(it.desc) + "</description></item>\n";
  }
  body = body + "</channel></rss>\n";
  return { status: 200, headers: { "content-type": "application/rss+xml; charset=utf-8", "cache-control": "public, max-age=1800" }, body: body };
}
