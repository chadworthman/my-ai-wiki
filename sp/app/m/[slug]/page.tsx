import { db } from "spacepress/server";
import { notFound } from "spacepress/app";
import { Linked, Shell, NewBadge, modelAnchor } from "../../../components/ui";
import type { Ref } from "../../../components/ui";

async function find(slug: string) {
  const all = await db.models.list({ limit: 500 });
  return all.filter((m) => modelAnchor(m.name) === slug)[0];
}

export async function metadata({ params }: { params: { slug: string } }) {
  const m = await find(params.slug);
  return { title: m ? m.name + " · my-ai-wiki" : "my-ai-wiki", description: m ? m.maker + " " + m.kind + " model. Best for: " + m.bestFor + ". " + m.strengths : "" };
}

// Which quadrant of /models the placement falls in (split at 50 on both axes).
function quadrant(x: number, y: number): string {
  if (x >= 50) return y >= 50 ? "leaders" : "visionaries";
  return y >= 50 ? "challengers" : "niche";
}

export default async function Model({ params }: { params: { slug: string } }) {
  const m = await find(params.slug);
  if (!m) return notFound();
  const terms = await db.terms.list({ orderBy: { term: "asc" }, limit: 2000 });
  const refs: Ref[] = [];
  for (const r of terms) refs.push({ term: r.term, slug: r.slug });
  // rivals: the other companies' entries in this model's rows of the across-companies chart
  const eq = await db.equivalents.list({ orderBy: { catSort: "asc" }, limit: 2000 });
  const mine = eq.filter((e) => e.name.indexOf(m.name) >= 0);
  const cats: string[] = [];
  for (const e of mine) if (cats.indexOf(e.category) < 0) cats.push(e.category);
  const rivals = eq.filter((e) => cats.indexOf(e.category) >= 0 && e.name.indexOf(m.name) < 0);
  // a rival that is a model on the wiki links to its own page
  const models = await db.models.list({ limit: 500 });
  const rivalHref = (name: string, href: string): string => {
    const hit = models.filter((x) => name.indexOf(x.name) >= 0).sort((a, b) => b.name.length - a.name.length)[0];  // "Grok 4.7", not "Grok 4"
    return hit ? "/m/" + modelAnchor(hit.name) : href;
  };
  // products that run on it, and the timeline entries that name it
  const products = (await db.products.list({ orderBy: { sort: "asc" }, limit: 1000 })).filter((p) => (p.what + " " + (p.why || "") + " " + (p.access || "")).indexOf(m.name) >= 0);
  const tl = (await db.events.list({ orderBy: { date: "desc" }, limit: 2000 })).filter((e) => (e.title + " " + (e.summary || "")).indexOf(m.name) >= 0).slice(0, 8);
  const qx = m.qx || 0;
  const qy = m.qy || 0;

  return (
    <Shell tab="models" q="">
      <main class="page wide">
        <p class="crumb"><a href="/models">models</a> / {m.maker}</p>
        <h1>{m.icon && <img class="ico big" src={m.icon} alt="" width="32" height="32" />}{m.name}{m.frontier === 1 && <span class="frontb" title="one of the most capable models available right now">frontier</span>} <NewBadge on={m.fresh} /></h1>
        <p class="lede">Best for: {m.bestFor}.{m.status === "legacy" ? " Superseded: kept for reference." : ""}</p>
        <div class="cols">
          <div class="prose">
            <div class="whyskip">
              <section class="box why">
                <h2>strengths</h2>
                <ul><li><Linked text={m.strengths} refs={refs} self="" /></li></ul>
              </section>
              <section class="box skip">
                <h2>weaknesses</h2>
                <ul><li><Linked text={m.weaknesses} refs={refs} self="" /></li></ul>
              </section>
            </div>
            {rivals.length > 0 && (
              <section class="box">
                <h2>does the same job{cats.length === 1 ? ": " + cats[0] : ""}</h2>
                <ul class="links">
                  {rivals.map((r) => (
                    <li><a href={rivalHref(r.name, r.href || "/models")}>{r.name}</a>{r.vendor !== "Others" && <span class="dim"> {r.vendor}</span>}{cats.length > 1 && <span class="dim"> · {r.category}</span>}</li>
                  ))}
                </ul>
              </section>
            )}
            {products.length > 0 && (
              <section class="box">
                <h2>products that run on it</h2>
                <ul class="links">
                  {products.map((p) => (<li><a href={"/p/" + p.slug}>{p.name}</a> <span class="dim">{p.kind}</span></li>))}
                </ul>
              </section>
            )}
            {tl.length > 0 && (
              <section class="box">
                <h2>on the timeline</h2>
                <ul class="links">
                  {tl.map((e) => (<li><span class="dim">{e.date.slice(0, 7)}</span> {e.title}</li>))}
                </ul>
              </section>
            )}
            <p class="hint">checked {m.verifiedOn || m.updatedOn}</p>
          </div>
          <div class="side">
            <section class="box">
              <h2>facts</h2>
              <ul class="links">
                <li>{m.maker}{m.country ? " · " + m.country : ""}</li>
                <li>{m.kind === "open" ? "open weights" : "closed (API and apps)"}</li>
                <li>released {m.released}</li>
                {m.context && <li>context {m.context} tokens</li>}
                {m.apiIn && m.apiOut && <li>API ${m.apiIn} in · ${m.apiOut} out per 1M tokens</li>}
                {m.qx !== null && m.qx !== undefined && <li><a href={"/models#" + modelAnchor(m.name)}>{quadrant(qx, qy)}</a> on the quadrant <span class="dim">(capability {qx}, value {qy})</span></li>}
                {m.url && <li><a href={m.url} rel="noopener" target="_blank">{m.kind === "open" ? "download the weights" : "official page"}</a></li>}
                {m.ollama && <li><a href={m.ollama} rel="noopener" target="_blank">run it with Ollama</a></li>}
              </ul>
            </section>
            <a class="box sheetlink" href={"/connections#" + modelAnchor(m.name)}>
              <b>see how it connects</b>
              <span>its topics, rivals and company in the relationship diagram</span>
            </a>
          </div>
        </div>
      </main>
    </Shell>
  );
}
