import { f } from "spacepress";
import { db } from "spacepress/server";
import type { PageProps } from "./$types";
import { NewBadge, Shell, SubNav, SUB_GLOSSARY } from "../../components/ui";
import { GlossRow } from "../../components/GlossRow";
import type { GTerm } from "../../components/GlossRow";
import type { Ref } from "../../components/ui";

export const metadata = { title: "my-ai-wiki · glossary" };

export const search = {
  q: f.text().optional(),
  view: f.text().optional(),
  cat: f.text().optional(),
};

const CATS = ["agents", "eval", "infra", "models", "prompting", "retrieval", "training"];

function href(vs: boolean, cat: string, q: string): string {
  const parts: string[] = [];
  if (q !== "") parts.push("q=" + encodeURIComponent(q));
  if (vs) parts.push("view=vs");
  if (cat !== "") parts.push("cat=" + cat);
  return parts.length > 0 ? "/glossary?" + parts.join("&") : "/glossary";
}

export default async function Glossary({ search: params }: PageProps<typeof search>) {
  const q = (params.q || "").trim();
  const isVs = params.view === "vs";
  const cat = params.cat && CATS.indexOf(params.cat) >= 0 ? params.cat : "";
  const raw = await db.terms.list({ orderBy: { term: "asc" }, limit: 2000 });
  const refs: Ref[] = [];
  for (const t of raw) refs.push({ term: t.term, slug: t.slug });
  const buzz = raw.filter((t) => t.buzz > 0).sort((a, b) => a.buzz - b.buzz).slice(0, 15);
  const all: GTerm[] = raw.map((t) => ({ slug: t.slug, term: t.term, category: t.category, short: t.short, fresh: t.fresh }));

  const ql = q.toLowerCase();
  const allVs = await db.compares.list({ orderBy: { sort: "asc" }, limit: 300 });
  const vs = allVs.filter((c) => ql === "" || (c.a + " vs " + c.b + " " + c.summary).toLowerCase().indexOf(ql) >= 0);
  const rows = all.filter(
    (t) =>
      (ql === "" || t.term.toLowerCase().indexOf(ql) >= 0 || t.short.toLowerCase().indexOf(ql) >= 0) &&
      (cat === "" || t.category === cat),
  );
  const sections = CATS.filter((c) => (cat === "" || c === cat) && rows.filter((t) => t.category === c).length > 0);
  const jump = q === "" && cat === "";

  return (
    <Shell tab="glossary" q={q}>
      <main>
        <SubNav items={SUB_GLOSSARY} on="terms" />
        {buzz.length > 0 && q === "" && !isVs && (
          <section class="buzz" aria-label="Buzzwords">
            <h2>buzzwords <span>most used in AI coverage over the last two months</span></h2>
            <ol>
              {buzz.map((t) => (
                <li><a href={"/t/" + t.slug} title={t.short}><b>{t.buzz}</b>{t.term}</a></li>
              ))}
            </ol>
          </section>
        )}
        <div class="bar">
          <div class="chips" role="group" aria-label="Category">
            <a href={href(false, "", q)} class={cat === "" && !isVs ? "chip on" : "chip"}>all <b class="dim">{all.length}</b></a>
            {CATS.map((c) => (
              <a href={jump && !isVs ? "#cat-" + c : href(false, c, q)} class={cat === c ? "chip on c-" + c : "chip c-" + c}>{c}</a>
            ))}
          </div>
          <a href={isVs ? href(false, cat, q) : href(true, "", q)} class={isVs ? "chip vstog on" : "chip vstog"}>vs <b class="dim">{vs.length}</b></a>
        </div>
        {!isVs && q !== "" && vs.length > 0 && (
          <nav class="vschips" aria-label="Comparisons">
            <span class="lbl">compare:</span>
            {vs.map((c) => (
              <a class="vschip" href={"/vs/" + c.slug}>{c.a} <span class="dim">vs</span> {c.b}</a>
            ))}
          </nav>
        )}
        {q !== "" && <p class="hint">{rows.length} match{rows.length === 1 ? "" : "es"} for “{q}” · <a href={href(isVs, cat, "")}>clear</a></p>}
        {isVs && (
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
        {!isVs && q !== "" && (
          <section class="box" aria-label="Terms">
            <ul class="terms">
              {rows.map((t) => <GlossRow t={t} refs={refs} tag={true} />)}
            </ul>
            {rows.length === 0 && <p class="empty">nothing here.</p>}
          </section>
        )}
        {!isVs && q === "" && (
          <div class="gsecs">
            {sections.map((c) => (
              <section class="box gsec" id={"cat-" + c} aria-label={c}>
                <h2 class={"c-" + c}>{c} <span class="dim">{rows.filter((t) => t.category === c).length}</span></h2>
                <ul class="terms">
                  {rows.filter((t) => t.category === c).map((t) => <GlossRow t={t} refs={refs} tag={false} />)}
                </ul>
              </section>
            ))}
          </div>
        )}
      </main>
    </Shell>
  );
}
