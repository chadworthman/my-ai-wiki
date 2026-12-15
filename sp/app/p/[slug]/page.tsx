import { db } from "spacepress/server";
import { notFound } from "spacepress/app";
import { Linked, Shell, lines, paragraphs } from "../../../components/ui";
import { asOf, live, SHELF, short } from "../../../components/ui";
import { NewBadge } from "../../../components/ui";
import type { Ref } from "../../../components/ui";

export async function metadata({ params }: { params: { slug: string } }) {
  const p = await db.products.get({ slug: params.slug });
  return { title: p ? p.name + " · my-ai-wiki" : "my-ai-wiki", description: p ? p.what : "" };
}

export default async function Product({ params }: { params: { slug: string } }) {
  const p = await db.products.get({ slug: params.slug });
  if (!p) return notFound();
  if (!live(p.verifiedOn || "", p.createdAt || "", SHELF.products)) {
    return (
      <Shell tab="products" q="">
        <main class="page"><h1>{p.name}</h1><p class="hint stalenote">This page is hidden pending re-verification: its details haven't been checked in the last {SHELF.products} days, and this wiki doesn't show stale product information.</p></main>
      </Shell>
    );
  }
  const all = await db.terms.list({ orderBy: { term: "asc" }, limit: 2000 });
  const refs: Ref[] = [];
  for (const r of all) refs.push({ term: r.term, slug: r.slug });
  const others = await db.products.list({ orderBy: { sort: "asc" }, limit: 500 });
  // alternatives: the other companies' answers in this product's rows of the across-companies chart, else the same kind of product
  const eq = await db.equivalents.list({ orderBy: { catSort: "asc" }, limit: 2000 });
  const myCats: string[] = [];
  for (const e of eq) if (e.href === "/p/" + p.slug && myCats.indexOf(e.category) < 0) myCats.push(e.category);
  const alts: { name: string; href: string; who: string }[] = [];
  for (const e of eq) if (myCats.indexOf(e.category) >= 0 && e.href !== "/p/" + p.slug && !alts.some((a) => a.name === e.name)) alts.push({ name: e.name, href: e.href || "", who: e.vendor });
  if (alts.length === 0) for (const o of others) if (o.kind === p.kind && o.slug !== p.slug) alts.push({ name: o.name, href: "/p/" + o.slug, who: o.maker });
  // its "must check out" items (essentials are filed under a product name such as "Grok Build CLI")
  const pn = p.name.toLowerCase();
  const musts = (await db.essentials.list({ orderBy: { sort: "asc" }, limit: 500 })).filter((e) => { const stem = e.product.toLowerCase().split(" cli").join(""); return stem !== "" && pn.indexOf(stem) >= 0; });
  // timeline entries that name it
  const shortName = p.name.split(" (").concat([""])[0] || p.name;
  const tl = (await db.events.list({ orderBy: { date: "desc" }, limit: 2000 })).filter((e) => (e.title + " " + (e.summary || "")).indexOf(shortName) >= 0).slice(0, 6);
  // the company's cheat sheet, if it has a full one (same 8-row bar as /cheatsheets)
  const surfaces = await db.surfaces.list({ orderBy: { sort: "asc" }, limit: 500 });
  const features = await db.features.list({ orderBy: { sort: "asc" }, limit: 2000 });
  const ess = await db.essentials.list({ orderBy: { sort: "asc" }, limit: 500 });
  const sheetVendors: string[] = [];
  for (const x of surfaces) if (sheetVendors.indexOf(x.vendor) < 0) sheetVendors.push(x.vendor);
  for (const x of features) if (sheetVendors.indexOf(x.vendor) < 0) sheetVendors.push(x.vendor);
  for (const x of ess) if (sheetVendors.indexOf(x.vendor) < 0) sheetVendors.push(x.vendor);
  const words = (p.maker + " " + p.name).toLowerCase().split("(").join(" ").split(")").join(" ").split(",").join(" ").split(".").join(" ").split(" ");
  const sheet = sheetVendors
    .filter((v) => words.indexOf(v.toLowerCase().split(" ")[0] || "") >= 0)
    .filter((v) => surfaces.filter((x) => x.vendor === v).length + features.filter((x) => x.vendor === v).length + ess.filter((x) => x.vendor === v).length >= 8)
    .concat([""])[0] || "";

  return (
    <Shell tab="products" q="">
      <main class="page wide">
        <p class="crumb"><a href="/products">products</a> / {p.maker}</p>
        <h1>{p.icon && <img class="ico big" src={p.icon} alt="" width="32" height="32" />}{p.name} <NewBadge on={p.fresh} /></h1>
        <p class="lede"><Linked text={p.what} refs={refs} self="" /></p>
        <div class="cols">
          <div class="prose">
            {p.why && (
              <div class="whyskip">
                <section class="box why">
                  <h2>why consider it</h2>
                  <ul>{lines(p.why).map((w) => <li><Linked text={w} refs={refs} self="" /></li>)}</ul>
                </section>
                {p.skip && (
                  <section class="box skip">
                    <h2>skip it if</h2>
                    <ul>{lines(p.skip).map((w) => <li><Linked text={w} refs={refs} self="" /></li>)}</ul>
                  </section>
                )}
              </div>
            )}
            <h2 class="sec">best workflows</h2>
            <ol class="flows">
              {lines(p.workflows).map((w) => (
                <li><Linked text={w} refs={refs} self="" /></li>
              ))}
            </ol>
            {p.tips && <h2 class="sec">tips</h2>}
            {paragraphs(p.tips || "").map((t) => (
              <p><Linked text={t} refs={refs} self="" /></p>
            ))}
            <p class="hint">checked {p.updatedOn}</p>
          </div>
          <div class="side">
            {p.priceModel && (
              <section class="box pricebox">
                <h2>pricing{p.priceCheckedOn ? " · as of " + asOf([p.priceCheckedOn]) : ""}</h2>
                <ul class="links">
                  <li><span class={"pm pm-" + (p.priceModel || "").split(" ").join("")}>{p.priceModel}</span></li>
                  {p.freeTier && <li>free tier: {p.freeTier}</li>}
                  {p.priceEntry !== null && p.priceEntry !== undefined && p.priceEntry > 0 && <li>from ${p.priceEntry}/mo{p.priceEntryName ? " (" + p.priceEntryName + ")" : ""}</li>}
                  {p.priceTop !== null && p.priceTop !== undefined && p.priceTop > 0 && <li>up to ${p.priceTop}/mo{p.priceTopName ? " (" + p.priceTopName + ")" : ""}</li>}
                  {p.priceUsage && <li>{p.priceUsage}</li>}
                  {p.pricingUrl && <li><a href={p.pricingUrl} rel="noopener" target="_blank">official pricing</a></li>}
                </ul>
              </section>
            )}
            {sheet !== "" && (
              <a class="box sheetlink" href={"/cheatsheets?v=" + encodeURIComponent(sheet)}>
                <b>{short(sheet)} cheat sheet</b>
                <span>surfaces, features and the setup most users should try</span>
              </a>
            )}
            <section class="box">
              <h2>facts</h2>
              <ul class="links">
                <li>{p.maker}</li>
                <li>{p.kind}</li>
                {p.access && <li>{p.access}</li>}
                {p.url && <li><a href={p.url} rel="noopener" target="_blank">official page</a></li>}
              </ul>
            </section>
            {musts.length > 0 && (
              <section class="box">
                <h2>must check out</h2>
                <ul class="links">
                  {musts.slice(0, 8).map((m) => (
                    <li><a href={"/cheatsheets?v=" + encodeURIComponent(m.vendor)}>{m.name}</a> <span class="dim">{m.kind}</span></li>
                  ))}
                </ul>
              </section>
            )}
            {alts.length > 0 && (
              <section class="box">
                <h2>alternatives</h2>
                <ul class="links">
                  {alts.slice(0, 10).map((a) => (
                    <li>{a.href !== "" ? <a href={a.href}>{a.name}</a> : <span>{a.name}</span>} <span class="dim">{a.who}</span></li>
                  ))}
                </ul>
              </section>
            )}
            {tl.length > 0 && (
              <section class="box">
                <h2>on the timeline</h2>
                <ul class="links">
                  {tl.map((e) => (
                    <li><span class="dim">{e.date.slice(0, 7)}</span> {e.title}</li>
                  ))}
                </ul>
              </section>
            )}
            <a class="box sheetlink" href={"/connections#" + p.slug}>
              <b>see how it connects</b>
              <span>its topics, rivals and company in the relationship diagram</span>
            </a>
          </div>
        </div>
      </main>
    </Shell>
  );
}
