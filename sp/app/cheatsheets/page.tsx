import { f } from "spacepress";
import { db } from "spacepress/server";
import type { PageProps } from "./$types";
import { Linked, Shell, SubNav, SUB_PRODUCTS, asOf, live, SHELF, short } from "../../components/ui";
import { CopyButton } from "../../components/CopyButton";
import { PrintButton } from "../../components/PrintButton";
import { NewBadge } from "../../components/ui";
import type { Ref } from "../../components/ui";

export const metadata = { title: "my-ai-wiki · cheat sheets" };

export const search = { v: f.text().optional() };

const ORDER = ["Anthropic", "OpenAI", "Google", "xAI"];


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
  // the "must check out" list opens as its own panel; inline only when it is the whole sheet (e.g. Ollama)
  const inline = surf.length === 0 && feats.length === 0;
  const products: string[] = [];
  for (const x of feats) if (products.indexOf(x.product) < 0) products.push(x.product);

  return (
    <Shell tab="products" q="">
      <main class="cheatsheet">
        <SubNav items={SUB_PRODUCTS} on="cheat sheets" />
        <header class="cshead">
          <h1 class="csh">{short(v)} cheat sheet</h1>
          {ess.length > 0 && !inline && <button type="button" class="mustbtn" popovertarget="mustpop">must check out <b>{ess.length}</b></button>}
          <PrintButton label="print / save as PDF" />
          <p class="csasof">as of {sheetAsOf}</p>
          <p class="csmeta">my-ai-wiki.space.fast/cheatsheets?v={v} · surfaces, features and plan requirements as of {sheetAsOf}</p>
        </header>
        <nav class="chips vendors" aria-label="Vendor">
          {vendors.map((name) => (
            <a href={"/cheatsheets?v=" + encodeURIComponent(name)} class={name === v ? "chip on" : "chip"} title={name}>{short(name)}</a>
          ))}
        </nav>
        {ess.length > 0 && !inline && (
          <div class="musttop">
            <b>must check out</b>
            {ess.slice(0, 5).map((e) => (
              <button type="button" class="musttopi" popovertarget="mustpop"><span class={"mustk mk-" + e.kind}>{e.kind}</span>{e.name}</button>
            ))}
            <button type="button" class="musttopall" popovertarget="mustpop">all {ess.length} with commands →</button>
          </div>
        )}
        {ess.length > 0 && !inline && (
          <div id="mustpop" class="qpop mustpop" popover="auto">
            <button type="button" class="qpopx" popovertarget="mustpop" popovertargetaction="hide" aria-label="Close">×</button>
            <h3>{short(v)}: must check out</h3>
            <p class="mustsub">The setup most {short(v)} users should at least try.</p>
            <table class="surf musttab">
              <thead>
                <tr><th>item</th><th>what it does · why try it</th><th>command</th></tr>
              </thead>
              <tbody>
                {ess.map((e) => (
                  <tr>
                    <td data-k="item">
                      <div class="musthd">
                        {e.icon && <img class="ico" src={e.icon} alt="" width="18" height="18" loading="lazy" />}
                        {e.url ? <a class="mname" href={e.url} rel="noopener" target="_blank">{e.name}</a> : <span class="mname">{e.name}</span>}
                        <NewBadge on={e.fresh} />
                      </div>
                      <div class="mustmeta"><span class={"mustk mk-" + e.kind}>{e.kind}</span> {e.product}{e.stars ? " · " + (e.stars >= 1000 ? Math.round(e.stars / 1000) + "k" : String(e.stars)) + " ★" : ""}</div>
                    </td>
                    <td data-k="what">{e.what}<span class="mustwhy">{e.why}</span></td>
                    <td data-k="command">
                      {e.how && <div class="musthowrap"><code class="musthow">{e.how}</code><CopyButton text={e.how} /></div>}
                      {e.note && <p class="mustnote">{e.note}</p>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {ess.length > 0 && inline && (
          <section class="box must" id="must">
            <h2>must check out <span>the setup most {short(v)} users should at least try</span></h2>
            <table class="surf musttab">
              <thead>
                <tr><th>item</th><th>what it does · why try it</th><th>command</th></tr>
              </thead>
              <tbody>
                {ess.map((e) => (
                  <tr>
                    <td data-k="item">
                      <div class="musthd">
                        {e.icon && <img class="ico" src={e.icon} alt="" width="18" height="18" loading="lazy" />}
                        {e.url ? <a class="mname" href={e.url} rel="noopener" target="_blank">{e.name}</a> : <span class="mname">{e.name}</span>}
                        <NewBadge on={e.fresh} />
                      </div>
                      <div class="mustmeta"><span class={"mustk mk-" + e.kind}>{e.kind}</span> {e.product}{e.stars ? " · " + (e.stars >= 1000 ? Math.round(e.stars / 1000) + "k" : String(e.stars)) + " ★" : ""}</div>
                    </td>
                    <td data-k="what">{e.what}<span class="mustwhy">{e.why}</span></td>
                    <td data-k="command">
                      {e.how && <div class="musthowrap"><code class="musthow">{e.how}</code><CopyButton text={e.how} /></div>}
                      {e.note && <p class="mustnote">{e.note}</p>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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
        {inline && ess.length === 0 && <p class="empty">no cheat sheet yet.</p>}
      </main>
    </Shell>
  );
}
