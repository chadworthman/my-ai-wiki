import { db } from "spacepress/server";
import { notFound } from "spacepress/app";
import { Article, Linked, Shell, csv } from "../../../components/ui";
import { NewBadge } from "../../../components/ui";
import type { Ref } from "../../../components/ui";

export async function metadata({ params }: { params: { slug: string } }) {
  const c = await db.concepts.get({ slug: params.slug });
  return { title: c ? c.title + " · my-ai-wiki" : "my-ai-wiki", description: c ? c.summary : "" };
}

export default async function Concept({ params }: { params: { slug: string } }) {
  const c = await db.concepts.get({ slug: params.slug });
  if (!c) return notFound();
  const all = await db.terms.list({ orderBy: { term: "asc" }, limit: 2000 });
  const refs: Ref[] = [];
  const bySlug: Record<string, string> = {};
  for (const r of all) {
    refs.push({ term: r.term, slug: r.slug });
    bySlug[r.slug] = r.term;
  }
  const keys = csv(c.terms || "");
  const others = await db.concepts.list({ orderBy: { sort: "asc" }, limit: 200 });

  return (
    <Shell tab="glossary" q="">
      <main class="page wide">
        <p class="crumb"><a href="/concepts">concepts</a></p>
        <h1>{c.title} <NewBadge on={c.fresh} /></h1>
        {c.eli5 && <p class="eli5"><b>explain like I'm five</b>{c.eli5}</p>}
        <p class="lede"><Linked text={c.summary} refs={refs} self="" /></p>
        {c.diagram && (
          <figure class="diagram">
            <a href={c.diagram}><img src={c.diagram} alt={c.title} width="940" height="330" /></a>
            <figcaption class="diagfull"><a href={c.diagram}>open the diagram full size</a></figcaption>
          </figure>
        )}
        <div class="cols">
          <div class="prose">
            <Article body={c.body} refs={refs} self="" />
          </div>
          <div class="side">
            {keys.length > 0 && (
              <section class="box">
                <h2>key terms</h2>
                <ul class="links">
                  {keys.map((s) => (
                    <li><a href={"/t/" + s}>{bySlug[s] || s}</a></li>
                  ))}
                </ul>
              </section>
            )}
            <section class="box">
              <h2>more concepts</h2>
              <ul class="links">
                {others.map((o) => (
                  <li class={o.slug === c.slug ? "here" : ""}><a href={"/c/" + o.slug}>{o.title}</a></li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </main>
    </Shell>
  );
}
