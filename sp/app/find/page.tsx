import { f } from "spacepress";
import { db } from "spacepress/server";
import type { PageProps } from "./$types";
import { Shell } from "../../components/ui";

export const metadata = { title: "my-ai-wiki · search" };

export const search = { q: f.text().optional() };

type Hit = { t: string; n: string; s: string; h: string; score: number };

const ALNUM = "abcdefghijklmnopqrstuvwxyz0123456789";

function norm(x: string): string {
  const l = x.toLowerCase();
  let out = "";
  for (let i = 0; i < l.length; i++) {
    const c = l.charAt(i);
    if (ALNUM.indexOf(c) >= 0) out = out + c;
  }
  return out;
}

function words(x: string): string[] {
  const l = x.toLowerCase();
  const out: string[] = [];
  let cur = "";
  for (let i = 0; i < l.length; i++) {
    const c = l.charAt(i);
    if (ALNUM.indexOf(c) >= 0) cur = cur + c;
    else if (cur !== "") {
      out.push(cur);
      cur = "";
    }
  }
  if (cur !== "") out.push(cur);
  return out;
}

function score(q: string, name: string, short: string, body: string): number {
  const nq = norm(q);
  const nn = norm(name);
  let s = 0;
  if (nn === nq) s = s + 100;
  else if (nn.indexOf(nq) === 0) s = s + 70;
  else if (nn.indexOf(nq) >= 0) s = s + 50;
  const sl = short.toLowerCase();
  const bl = body.toLowerCase();
  const nl = name.toLowerCase();
  let all = true;
  for (const w of words(q)) {
    let hit = false;
    if (nl.indexOf(w) >= 0) {
      s = s + 20;
      hit = true;
    }
    if (sl.indexOf(w) >= 0) {
      s = s + 8;
      hit = true;
    }
    if (bl.indexOf(w) >= 0) {
      s = s + 3;
      hit = true;
    }
    if (!hit) all = false;
  }
  if (!all && s < 50) return 0;
  return s;
}

const GROUPS = [
  { key: "term", label: "glossary" },
  { key: "concept", label: "concepts" },
  { key: "compare", label: "comparisons" },
  { key: "product", label: "products" },
  { key: "model", label: "models" },
  { key: "agent", label: "cheat sheets: surfaces" },
  { key: "feature", label: "cheat sheets: features" },
  { key: "repo", label: "open-source repos" },
  { key: "link", label: "links" },
  { key: "news", label: "news" },
];

export default async function Search({ search: params }: PageProps<typeof search>) {
  const q = (params.q || "").trim();
  const hits: Hit[] = [];
  if (norm(q).length >= 2) {
    const add = (t: string, n: string, s: string, b: string, h: string) => {
      const sc = score(q, n, s, b);
      if (sc > 0) hits.push({ t: t, n: n, s: s, h: h, score: sc });
    };
    for (const r of await db.terms.list({ limit: 2000 })) add("term", r.term, r.short, r.body || "", "/t/" + r.slug);
    for (const r of await db.concepts.list({ limit: 500 })) add("concept", r.title, r.summary, r.body, "/c/" + r.slug);
    for (const r of await db.compares.list({ limit: 500 })) add("compare", r.a + " vs " + r.b, r.summary, r.verdict, "/vs/" + r.slug);
    for (const r of await db.products.list({ limit: 1000 })) add("product", r.name, r.what, r.maker + " " + (r.why || "") + " " + r.workflows, "/p/" + r.slug);
    for (const r of await db.models.list({ limit: 500 })) add("model", r.name, r.maker + " · " + r.bestFor, r.strengths + " " + r.weaknesses, "/models");
    for (const r of await db.surfaces.list({ limit: 1000 })) add("agent", r.name, r.vendor + " · " + r.bestFor, r.runs + " " + r.access, "/cheatsheets?v=" + encodeURIComponent(r.vendor));
    for (const r of await db.features.list({ limit: 3000 })) add("feature", r.product + ": " + r.name, r.what, (r.when || "") + " " + (r.how || ""), "/cheatsheets?v=" + encodeURIComponent(r.vendor));
    for (const r of await db.links.list({ limit: 2000 })) add(r.grp.indexOf("repo") === 0 ? "repo" : "link", r.title, r.note || "", r.url, r.url);
    for (const r of await db.stories.list({ limit: 500 })) add("news", r.title, r.source + " · " + r.storyDate, r.summary, r.url);
  }
  hits.sort((a, b) => b.score - a.score);

  return (
    <Shell tab="" q={q}>
      <main class="page wide">
        <h1 class="sh">{q === "" ? "search" : hits.length + " results for “" + q + "”"}</h1>
        {q !== "" && hits.length === 0 && <p class="hint">Nothing matched. Try fewer or shorter words.</p>}
        <div class="sgroups">
          {GROUPS.filter((g) => hits.some((x) => x.t === g.key)).map((g) => (
            <section class="box">
              <h2>{g.label}</h2>
              <ul class="srows">
                {hits.filter((x) => x.t === g.key).slice(0, 25).map((x) => (
                  <li>
                    <a href={x.h}>{x.n}</a>
                    <span>{x.s}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </main>
    </Shell>
  );
}
