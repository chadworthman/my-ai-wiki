import { db } from "spacepress/server";
import { Shell, short, modelAnchor } from "../../components/ui";

export const metadata = { title: "my-ai-wiki · sitemap" };

const CATS = ["agents", "eval", "infra", "models", "prompting", "retrieval", "training"];

// Every page on the wiki, on one screen.
export default async function Sitemap() {
  const terms = await db.terms.list({ orderBy: { term: "asc" }, limit: 2000 });
  const concepts = await db.concepts.list({ orderBy: { sort: "asc" }, limit: 500 });
  const compares = await db.compares.list({ limit: 500 });
  const products = await db.products.list({ orderBy: { name: "asc" }, limit: 500 });
  const models = (await db.models.list({ orderBy: { name: "asc" }, limit: 500 })).filter((m) => m.status !== "legacy");
  const surfaces = await db.surfaces.list({ limit: 500 });
  const features = await db.features.list({ limit: 2000 });
  const ess = await db.essentials.list({ limit: 500 });
  const vendors: string[] = [];
  for (const r of surfaces) if (vendors.indexOf(r.vendor) < 0) vendors.push(r.vendor);
  for (const r of features) if (vendors.indexOf(r.vendor) < 0) vendors.push(r.vendor);
  for (const r of ess) if (vendors.indexOf(r.vendor) < 0) vendors.push(r.vendor);
  const sheets = vendors.filter((v) => surfaces.filter((s) => s.vendor === v).length + features.filter((x) => x.vendor === v).length + ess.filter((e) => e.vendor === v).length >= 8);
  const other = terms.filter((t) => CATS.indexOf(t.category) < 0);
  return (
    <Shell tab="" q="">
      <main class="smap">
        <h1>Sitemap</h1>
        <p class="smsub">Every page on the wiki: {terms.length} terms, {concepts.length} concepts, {compares.length} comparisons, {models.length} models, {products.length} products.</p>
        <section class="box smtop">
          <div>
            <h2><a href="/">10,000 ft view</a></h2>
            <ul>
              <li><a href="/">overview</a></li>
              <li><a href="/connections">relationship diagram</a></li>
            </ul>
          </div>
          <div>
            <h2><a href="/models">models</a></h2>
            <ul><li><a href="/models">quadrant and table</a></li></ul>
          </div>
          <div>
            <h2><a href="/products">products</a></h2>
            <ul>
              <li><a href="/products">browse</a></li>
              <li><a href="/products?view=costs">plans</a></li>
              <li><a href="/products?view=api">API prices</a></li>
              <li><a href="/products?view=matrix">across companies</a></li>
              <li><a href="/cheatsheets">cheat sheets</a>: {sheets.map((v, i) => (<span>{i > 0 ? ", " : ""}<a href={"/cheatsheets?v=" + encodeURIComponent(v)}>{short(v)}</a></span>))}</li>
            </ul>
          </div>
          <div>
            <h2><a href="/glossary">glossary</a></h2>
            <ul>
              <li><a href="/glossary">terms</a></li>
              <li><a href="/concepts">concepts</a></li>
              <li><a href="/glossary?view=vs">comparisons</a></li>
            </ul>
          </div>
          <div>
            <h2><a href="/news">news</a></h2>
            <ul>
              <li><a href="/news">news</a></li>
              <li><a href="/timeline">timeline</a></li>
              <li><a href="/feed.xml">rss feed</a></li>
            </ul>
          </div>
          <div>
            <h2><a href="/links">links</a></h2>
            <ul><li><a href="/links">open-source repos, sites and channels</a></li></ul>
          </div>
        </section>
        <section class="box smlist">
          <h2>terms <span>{terms.length}</span></h2>
          <div class="smcols">
            {CATS.concat(other.length > 0 ? ["other"] : []).map((c) => (
              <div class="smgroup">
                <h3>{c}</h3>
                <ul>
                  {(c === "other" ? other : terms.filter((t) => t.category === c)).map((t) => (<li><a href={"/t/" + t.slug}>{t.term}</a></li>))}
                </ul>
              </div>
            ))}
          </div>
        </section>
        <section class="box smlist">
          <h2>concepts <span>{concepts.length}</span></h2>
          <ul class="smflow">{concepts.map((c) => (<li><a href={"/c/" + c.slug}>{c.title}</a></li>))}</ul>
        </section>
        <section class="box smlist">
          <h2>comparisons <span>{compares.length}</span></h2>
          <ul class="smflow">{compares.map((c) => (<li><a href={"/vs/" + c.slug}>{c.a} vs {c.b}</a></li>))}</ul>
        </section>
        <section class="box smlist">
          <h2>models <span>{models.length}</span></h2>
          <ul class="smflow">{models.map((m) => (<li><a href={"/m/" + modelAnchor(m.name)}>{m.name}</a></li>))}</ul>
        </section>
        <section class="box smlist">
          <h2>products <span>{products.length}</span></h2>
          <ul class="smflow">{products.map((p) => (<li><a href={"/p/" + p.slug}>{p.name}</a></li>))}</ul>
        </section>
      </main>
    </Shell>
  );
}
