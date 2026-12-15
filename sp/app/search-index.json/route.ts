import type { RouteCtx, RouteRequest, RouteResponse } from "spacepress/server";

export const access = "anyone";

// Compact search index for the header's instant search. Fields: t type, n name, s short text, b body text, h href.
type Item = { t: string; n: string; s: string; b: string; h: string };

// same as modelAnchor() in components/ui.tsx: "Kimi K3.1 Pro" -> "kimi-k3-1-pro"
function anchor(name: string): string {
  const ok = "abcdefghijklmnopqrstuvwxyz0123456789";
  let out = "";
  for (const ch of name.toLowerCase().split("")) {
    if (ok.indexOf(ch) >= 0) out = out + ch;
    else if (out !== "" && out.slice(-1) !== "-") out = out + "-";
  }
  return out.slice(-1) === "-" ? out.slice(0, -1) : out;
}

function plain(x: string): string {
  return x.split("## ").join("").split("\n").join(" ");
}

export async function GET(request: RouteRequest, { db }: RouteCtx): Promise<RouteResponse> {
  const items: Item[] = [];
  const terms = await db.terms.list({ limit: 2000 });
  for (const r of terms) items.push({ t: "term", n: r.term, s: r.short, b: plain(r.body || ""), h: "/t/" + r.slug });
  const concepts = await db.concepts.list({ limit: 500 });
  for (const r of concepts) items.push({ t: "concept", n: r.title, s: r.summary, b: plain(r.body), h: "/c/" + r.slug });
  const compares = await db.compares.list({ limit: 500 });
  for (const r of compares) items.push({ t: "compare", n: r.a + " vs " + r.b, s: r.summary, b: r.verdict, h: "/vs/" + r.slug });
  const products = await db.products.list({ limit: 1000 });
  for (const r of products) items.push({ t: "product", n: r.name, s: r.what, b: r.maker + " " + r.kind + " " + plain(r.why || "") + " " + plain(r.workflows), h: "/p/" + r.slug });
  const models = await db.models.list({ limit: 500 });
  for (const r of models) items.push({ t: "model", n: r.name, s: r.maker + " · " + r.kind + " · " + r.bestFor, b: r.strengths + " " + r.weaknesses, h: "/m/" + anchor(r.name) });
  const surfaces = await db.surfaces.list({ limit: 1000 });
  for (const r of surfaces) items.push({ t: "agent", n: r.name, s: r.vendor + " · " + r.bestFor, b: r.runs + " " + r.access, h: "/cheatsheets?v=" + encodeURIComponent(r.vendor) });
  const features = await db.features.list({ limit: 3000 });
  for (const r of features) items.push({ t: "feature", n: r.product + ": " + r.name, s: r.what, b: (r.when || "") + " " + (r.how || ""), h: "/cheatsheets?v=" + encodeURIComponent(r.vendor) });
  const links = await db.links.list({ limit: 2000 });
  for (const r of links) items.push({ t: r.grp.indexOf("repo") === 0 ? "repo" : "link", n: r.title, s: r.note || "", b: r.url, h: r.url });
  const stories = await db.stories.list({ limit: 500 });
  for (const r of stories) items.push({ t: "news", n: r.title, s: r.source + " · " + r.storyDate, b: r.summary, h: r.url });
  return {
    status: 200,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=3600, stale-while-revalidate=86400" },
    body: JSON.stringify(items),
  };
}
