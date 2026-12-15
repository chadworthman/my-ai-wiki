import type { RouteCtx, RouteRequest, RouteResponse } from "spacepress/server";

export const access = "anyone";

const BASE = "https://my-ai-wiki.space.fast";

export async function GET(request: RouteRequest, { db }: RouteCtx): Promise<RouteResponse> {
  const urls: string[] = ["/", "/connections", "/sitemap", "/glossary", "/news", "/timeline", "/concepts", "/models", "/products", "/cheatsheets", "/links"];
  const terms = await db.terms.list({ limit: 2000 });
  for (const t of terms) urls.push("/t/" + t.slug);
  const concepts = await db.concepts.list({ limit: 500 });
  for (const c of concepts) urls.push("/c/" + c.slug);
  const compares = await db.compares.list({ limit: 500 });
  for (const c of compares) urls.push("/vs/" + c.slug);
  const models = await db.models.list({ limit: 500 });
  for (const m of models) {
    const ok = "abcdefghijklmnopqrstuvwxyz0123456789";
    let a = "";
    for (const ch of m.name.toLowerCase().split("")) { if (ok.indexOf(ch) >= 0) a = a + ch; else if (a !== "" && a.slice(-1) !== "-") a = a + "-"; }
    urls.push("/m/" + (a.slice(-1) === "-" ? a.slice(0, -1) : a));
  }
  const products = await db.products.list({ limit: 500 });
  for (const p of products) urls.push("/p/" + p.slug);
  let body = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
  for (const u of urls) body = body + "  <url><loc>" + BASE + u + "</loc></url>\n";
  body = body + "</urlset>\n";
  return { status: 200, headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" }, body: body };
}
