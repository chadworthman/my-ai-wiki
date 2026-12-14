import { db } from "spacepress/server";
import { notFound } from "spacepress/app";
import { Linked, Shell, cells, lines } from "../../../components/ui";
import { NewBadge } from "../../../components/ui";
import { FavStar } from "../../../components/FavStar";
import type { Ref } from "../../../components/ui";

export async function metadata({ params }: { params: { slug: string } }) {
  const c = await db.compares.get({ slug: params.slug });
  return { title: c ? c.a + " vs " + c.b + " · my-ai-wiki" : "my-ai-wiki", description: c ? c.summary : "" };
}

export default async function Compare({ params }: { params: { slug: string } }) {
  const c = await db.compares.get({ slug: params.slug });
  if (!c) return notFound();
  const all = await db.terms.list({ orderBy: { term: "asc" }, limit: 2000 });
  const refs: Ref[] = [];
  for (const r of all) refs.push({ term: r.term, slug: r.slug });
  const others = await db.compares.list({ orderBy: { sort: "asc" }, limit: 200 });

  return (
    <Shell tab="glossary" q="">
      <main class="page wide">
        <p class="crumb"><a href="/glossary">glossary</a> / compare</p>
        <h1 class="vsh">
          {c.aSlug ? <a href={"/t/" + c.aSlug}>{c.a}</a> : <span>{c.a}</span>}
          <span class="vs">vs</span>
          {c.bSlug ? <a href={"/t/" + c.bSlug}>{c.b}</a> : <span>{c.b}</span>}
          <FavStar id={"compare:" + c.slug} kind="compare" title={c.a + " vs " + c.b} href={"/vs/" + c.slug} />
          <NewBadge on={c.fresh} />
        </h1>
        <p class="lede"><Linked text={c.summary} refs={refs} self="" /></p>
        <div class="cols">
          <div>
            <section class="box">
              <table class="cmp">
                <thead><tr><th></th><th>{c.a}</th><th>{c.b}</th></tr></thead>
                <tbody>
                  {lines(c.rows).map((row) => (
                    <tr>
                      <th>{cells(row)[0]}</th>
                      <td><Linked text={cells(row)[1] || ""} refs={refs} self="" /></td>
                      <td><Linked text={cells(row)[2] || ""} refs={refs} self="" /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
            <p class="verdict"><b>use which?</b> <Linked text={c.verdict} refs={refs} self="" /></p>
          </div>
          <div class="side">
            <section class="box">
              <h2>more comparisons</h2>
              <ul class="links">
                {others.map((o) => (
                  <li class={o.slug === c.slug ? "here" : ""}><a href={"/vs/" + o.slug}>{o.a} vs {o.b}</a></li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </main>
    </Shell>
  );
}
