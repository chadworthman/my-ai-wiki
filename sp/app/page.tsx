import { f } from "spacepress";
import { db } from "spacepress/server";
import type { PageProps } from "./$types";
import { Linked, Shell } from "../components/ui";
import { NewBadge } from "../components/ui";
import { FavStar } from "../components/FavStar";
import type { Ref } from "../components/ui";

export const metadata = { title: "my-ai-wiki · glossary" };

export const search = {
  q: f.text().optional(),
  level: f.text().optional(),
  cat: f.text().optional(),
};

const CATS = ["models", "training", "prompting", "agents", "retrieval", "eval", "infra"];

function href(level: string, cat: string, q: string): string {
  const parts: string[] = [];
  if (q !== "") parts.push("q=" + encodeURIComponent(q));
  if (level !== "") parts.push("level=" + level);
  if (cat !== "") parts.push("cat=" + cat);
  return parts.length > 0 ? "/?" + parts.join("&") : "/";
}

export default async function Glossary({ search: params }: PageProps<typeof search>) {
  const q = (params.q || "").trim();
  const level = params.level === "high" || params.level === "low" || params.level === "vs" ? params.level : "";
  const cat = params.cat && CATS.indexOf(params.cat) >= 0 ? params.cat : "";
  const all = await db.terms.list({ orderBy: { term: "asc" }, limit: 2000 });
  const refs: Ref[] = [];
  for (const t of all) refs.push({ term: t.term, slug: t.slug });

  const ql = q.toLowerCase();
  const allVs = await db.compares.list({ orderBy: { sort: "asc" }, limit: 300 });
  const vs = allVs.filter((c) => ql === "" || (c.a + " vs " + c.b + " " + c.summary).toLowerCase().indexOf(ql) >= 0);
  const base = all.filter(
    (t) =>
      (ql === "" || t.term.toLowerCase().indexOf(ql) >= 0 || t.short.toLowerCase().indexOf(ql) >= 0) &&
      (cat === "" || t.category === cat),
  );
  const nHigh = base.filter((t) => t.level === "high").length;
  const nLow = base.filter((t) => t.level === "low").length;
  const rows = base.filter((t) => level === "" || t.level === level);

  return (
    <Shell tab="glossary" q={q}>
      <main>
        <div class="bar">
          <div class="seg" role="group" aria-label="Level">
            <a href={href("", cat, q)} class={level === "" ? "on" : ""}>all <b>{nHigh + nLow}</b></a>
            <a href={href("high", cat, q)} class={level === "high" ? "on" : ""}>high level <b>{nHigh}</b></a>
            <a href={href("low", cat, q)} class={level === "low" ? "on" : ""}>low level <b>{nLow}</b></a>
            <a href={href("vs", "", q)} class={level === "vs" ? "on" : ""}>vs <b>{vs.length}</b></a>
          </div>
          <div class="chips" role="group" aria-label="Category">
            <a href={href(level, "", q)} class={cat === "" ? "chip on" : "chip"}>any</a>
            {CATS.map((c) => (
              <a href={href(level, c, q)} class={cat === c ? "chip on c-" + c : "chip c-" + c}>{c}</a>
            ))}
          </div>
        </div>
        {level !== "vs" && q !== "" && vs.length > 0 && (
          <nav class="vschips" aria-label="Comparisons">
            <span class="lbl">compare:</span>
            {vs.map((c) => (
              <a class="vschip" href={"/vs/" + c.slug}>{c.a} <span class="dim">vs</span> {c.b}</a>
            ))}
          </nav>
        )}
        {q !== "" && <p class="hint">{rows.length} match{rows.length === 1 ? "" : "es"} for “{q}” · <a href={href(level, cat, "")}>clear</a></p>}
        {level === "vs" && (
          <section class="box" aria-label="Comparisons">
            <ul class="vslist">
              {vs.map((c) => (
                <li>
                  <a href={"/vs/" + c.slug}>{c.a} <span class="dim">vs</span> {c.b} <NewBadge on={c.fresh} /></a>
                  <span class="def">{c.summary}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
        {level !== "vs" && (
        <section class="box" aria-label="Terms">
          <ul class="terms">
            {rows.map((t) => (
              <li>
                <span class="tcell"><FavStar id={"term:" + t.slug} kind="term" title={t.term} href={"/t/" + t.slug} /><a class="term" href={"/t/" + t.slug}>{t.term}</a><NewBadge on={t.fresh} /></span>
                <span class={"tag c-" + t.category}>{t.category}</span>
                <span class="lvl">{t.level}</span>
                <span class="def"><Linked text={t.short} refs={refs} self={t.slug} /></span>
              </li>
            ))}
          </ul>
          {rows.length === 0 && <p class="empty">nothing here.</p>}
        </section>
        )}
      </main>
    </Shell>
  );
}
