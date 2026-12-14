import { db } from "spacepress/server";
import { notFound } from "spacepress/app";
import { Linked, Shell, lines, paragraphs } from "../../../components/ui";
import { asOf, live, SHELF } from "../../../components/ui";
import { NewBadge } from "../../../components/ui";
import { FavStar } from "../../../components/FavStar";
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

  return (
    <Shell tab="products" q="">
      <main class="page wide">
        <p class="crumb"><a href="/products">products</a> / {p.maker}</p>
        <h1>{p.icon && <img class="ico big" src={p.icon} alt="" width="32" height="32" />}{p.name} <FavStar id={"product:" + p.slug} kind="product" title={p.name} href={"/p/" + p.slug} /> <NewBadge on={p.fresh} /></h1>
        <p class="lede"><Linked text={p.what} refs={refs} self="" /></p>
        {p.image && (
          <figure class="hero">
            <img src={p.image} alt={p.name + " preview"} width="960" height="504" />
          </figure>
        )}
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
            <section class="box">
              <h2>facts</h2>
              <ul class="links">
                <li>{p.maker}</li>
                <li>{p.kind}</li>
                {p.access && <li>{p.access}</li>}
                {p.url && <li><a href={p.url} rel="noopener" target="_blank">official page</a></li>}
              </ul>
            </section>
            <section class="box">
              <h2>other products</h2>
              <ul class="links">
                {others.map((o) => (
                  <li class={o.slug === p.slug ? "here" : ""}><a href={"/p/" + o.slug}>{o.name}</a></li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </main>
    </Shell>
  );
}
