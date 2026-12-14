import { f } from "spacepress";
import { db } from "spacepress/server";
import type { PageProps } from "./$types";
import { Linked, Shell, asOf, live, SHELF } from "../../components/ui";
import { PrintButton } from "../../components/PrintButton";
import { NewBadge } from "../../components/ui";
import type { Ref } from "../../components/ui";

export const metadata = { title: "my-ai-wiki · cheat sheets" };

export const search = { v: f.text().optional() };

const ORDER = ["Anthropic", "OpenAI", "Google", "xAI"];

// Short chip labels: the product people know, not the company's legal name.
function short(vendor: string): string {
  if (vendor === "Amp Frontier Corporation") return "Amp";
  if (vendor === "Cline Bot Inc") return "Cline";
  if (vendor === "Aider-AI (open source)") return "Aider";
  if (vendor === "Zed Industries") return "Zed";
  if (vendor === "Anomaly") return "OpenCode";
  return vendor;
}

export default async function Agents({ search: params }: PageProps<typeof search>) {
  const surfaces = await db.surfaces.list({ orderBy: { sort: "asc" }, limit: 500 });
  const features = await db.features.list({ orderBy: { sort: "asc" }, limit: 2000 });
  const terms = await db.terms.list({ orderBy: { term: "asc" }, limit: 2000 });
  const refs: Ref[] = [];
  for (const t of terms) refs.push({ term: t.term, slug: t.slug });

  // Only vendors with a substantial sheet (MIN_ROWS+ rows) get a chip; thin sheets stay hidden until filled in.
  const MIN_ROWS = 8;
  const allEss = await db.essentials.list({ orderBy: { sort: "asc" }, limit: 500 });
  const all: string[] = [];
  for (const o of ORDER) all.push(o);
  for (const s of surfaces) if (all.indexOf(s.vendor) < 0) all.push(s.vendor);
  for (const x of features) if (all.indexOf(x.vendor) < 0) all.push(x.vendor);
  for (const e of allEss) if (all.indexOf(e.vendor) < 0) all.push(e.vendor);
  const vendors = all.filter((name) => surfaces.filter((s) => s.vendor === name).length + features.filter((x) => x.vendor === name).length + allEss.filter((e) => e.vendor === name).length >= MIN_ROWS);
  const v = params.v && vendors.indexOf(params.v) >= 0 ? params.v : "Anthropic";

  const ess = allEss.filter((e) => e.vendor === v && live(e.verifiedOn || "", e.createdAt || "", SHELF.cheatsheets));
  const surf = surfaces.filter((s) => s.vendor === v && live(s.verifiedOn || "", s.createdAt || "", SHELF.cheatsheets));
  const feats = features.filter((x) => x.vendor === v && live(x.verifiedOn || "", x.createdAt || "", SHELF.cheatsheets));
  const sheetDates: string[] = [];
  for (const s of surf) sheetDates.push(s.verifiedOn || s.changedOn || "");
  for (const x of feats) sheetDates.push(x.verifiedOn || x.changedOn || "");
  const sheetAsOf = asOf(sheetDates) || "Dec 14, 2026";
  const products: string[] = [];
  for (const x of feats) if (products.indexOf(x.product) < 0) products.push(x.product);

  return (
    <Shell tab="cheatsheets" q="">
      <main class="cheatsheet">
        <header class="cshead">
          <h1 class="csh">{short(v)} cheat sheet</h1>
          <PrintButton label="print / save as PDF" />
          <a class="cscompare" href="/products?view=matrix">compare across companies →</a>
          <p class="csasof">as of {sheetAsOf}</p>
          <p class="csmeta">my-ai-wiki.space.fast/cheatsheets?v={v} · surfaces, features and plan requirements as of {sheetAsOf}</p>
        </header>
        <nav class="chips vendors" aria-label="Vendor">
          {vendors.map((name) => (
            <a href={"/cheatsheets?v=" + encodeURIComponent(name)} class={name === v ? "chip on" : "chip"} title={name}>{short(name)}</a>
          ))}
        </nav>
        {ess.length > 0 && (
          <section class="box must" id="must">
            <h2>must check out <span>the setup most {short(v)} users should at least try</span></h2>
            <ul class="mustgrid">
              {ess.map((e) => (
                <li>
                  <div class="musthd">
                    {e.icon && <img class="ico" src={e.icon} alt="" width="18" height="18" loading="lazy" />}
                    {e.url ? <a class="mname" href={e.url} rel="noopener" target="_blank">{e.name}</a> : <span class="mname">{e.name}</span>}
                    <NewBadge on={e.fresh} />
                    <span class={"mustk mk-" + e.kind}>{e.kind}</span>
                  </div>
                  <p class="mustp">{e.product}{e.stars ? " · " + (e.stars >= 1000 ? Math.round(e.stars / 1000) + "k" : String(e.stars)) + " stars" : ""}</p>
                  <p>{e.what}</p>
                  <p class="mustwhy">{e.why}</p>
                  {e.how && <code class="musthow">{e.how}</code>}
                </li>
              ))}
            </ul>
          </section>
        )}
        {surf.length > 0 && (
          <section class="box">
            <h2>{v} surfaces compared</h2>
            <table class="surf">
              <thead>
                <tr><th>surface</th><th>runs where</th><th>can touch</th><th>keeps going?</th><th>best for</th><th>hand-off</th></tr>
              </thead>
              <tbody>
                {surf.map((s) => (
                  <tr>
                    <td data-k="surface">{s.icon && <img class="ico" src={s.icon} alt="" width="18" height="18" loading="lazy" />}{s.url ? <a class="mname" href={s.url} rel="noopener" target="_blank">{s.name}</a> : <span class="mname">{s.name}</span>} <NewBadge on={s.fresh} /></td>
                    <td data-k="runs">{s.runs}</td>
                    <td data-k="can touch">{s.access}</td>
                    <td data-k="keeps going?">{s.persists}</td>
                    <td data-k="best for"><Linked text={s.bestFor} refs={refs} self="" /></td>
                    <td data-k="hand-off" class="how">{s.handoff || ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
        {products.map((p) => (
          <section class="box feats">
            <h2>{p}</h2>
            <ul class="featlist">
              {feats.filter((x) => x.product === p).map((x) => (
                <li>
                  <span class="fname">{x.url ? <a href={x.url} rel="noopener" target="_blank">{x.name}</a> : x.name} <NewBadge on={x.fresh} /></span>
                  <span class="fwhat"><Linked text={x.what} refs={refs} self="" />{x.when && <span class="fwhen"> · {x.when}</span>}</span>
                  <code class="fhow">{x.how || ""}</code>
                </li>
              ))}
            </ul>
          </section>
        ))}
        {surf.length === 0 && feats.length === 0 && <p class="empty">no cheat sheet yet.</p>}
      </main>
    </Shell>
  );
}
