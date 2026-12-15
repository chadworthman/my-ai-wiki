import { db } from "spacepress/server";
import { notFound } from "spacepress/app";
import { Article, Linked, Shell, cells, csv, lines } from "../../../components/ui";
import { NewBadge } from "../../../components/ui";
import type { Ref } from "../../../components/ui";

export async function metadata({ params }: { params: { slug: string } }) {
  const t = await db.terms.get({ slug: params.slug });
  return { title: t ? t.term + " · my-ai-wiki" : "my-ai-wiki", description: t ? t.short : "" };
}

export default async function Term({ params }: { params: { slug: string } }) {
  const t = await db.terms.get({ slug: params.slug });
  if (!t) return notFound();
  const all = await db.terms.list({ orderBy: { term: "asc" }, limit: 2000 });
  const refs: Ref[] = [];
  const bySlug: Record<string, string> = {};
  for (const r of all) {
    refs.push({ term: r.term, slug: r.slug });
    bySlug[r.slug] = r.term;
  }
  const see = csv(t.seeAlso || "");
  const backlinks = all.filter((r) => r.slug !== t.slug && csv(r.seeAlso || "").indexOf(t.slug) >= 0);
  const allConcepts = await db.concepts.list({ orderBy: { sort: "asc" }, limit: 200 });
  const inConcepts = allConcepts.filter((c) => csv(c.terms || "").indexOf(t.slug) >= 0);

  const alts = lines(t.alternatives || "").map((row) => {
    const parts = cells(row);
    const key = parts[0] || "";
    const name = bySlug[key] || "";
    return { key: key, name: name !== "" ? name : key, known: name !== "", when: parts[1] || "" };
  });
  const withDiagram = inConcepts.filter((c) => c.diagram);
  const conceptDiagram = withDiagram[0];
  const allVs = await db.compares.list({ orderBy: { sort: "asc" }, limit: 300 });
  const vs = allVs.filter((c) => c.aSlug === t.slug || c.bSlug === t.slug);

  return (
    <Shell tab="glossary" q="">
      <main class="page">
        <p class="crumb"><a href="/glossary">glossary</a> / <a href={"/glossary?cat=" + t.category}>{t.category}</a></p>
        <h1>{t.term} <NewBadge on={t.fresh} /></h1>
        {t.eli5 && <p class="eli5"><b>explain like I'm five</b>{t.eli5}</p>}
        <div class="cols">
        <div>
        <p class="lede"><Linked text={t.short} refs={refs} self={t.slug} /></p>
        {!t.diagram && conceptDiagram && (
          <figure class="diagram">
            <a href={"/c/" + conceptDiagram.slug}><img src={conceptDiagram.diagram || ""} alt={conceptDiagram.title + " diagram"} width="940" height="300" /></a>
            <figcaption class="diagfull"><a href={conceptDiagram.diagram || ""}>open the diagram full size</a></figcaption>
            <figcaption>from: <a href={"/c/" + conceptDiagram.slug}>{conceptDiagram.title}</a></figcaption>
          </figure>
        )}
        {t.diagram && (
          <figure class="diagram">
            <a href={t.diagram}><img src={t.diagram} alt={t.term + " diagram"} width="940" height="300" /></a>
            <figcaption class="diagfull"><a href={t.diagram}>open the diagram full size</a></figcaption>
          </figure>
        )}
        {t.body && <Article body={t.body} refs={refs} self={t.slug} />}
        </div>
        <div class="side">
          {alts.length > 0 && (
            <section class="box sidealts">
              <h2>instead of {t.term}</h2>
              <ul>
                {alts.map((a) => (
                  <li>
                    {a.known ? <a href={"/t/" + a.key}>{a.name}</a> : <span class="term">{a.name}</span>}
                    <span class="when"><Linked text={a.when} refs={refs} self={t.slug} /></span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {vs.length > 0 && (
            <section class="box">
              <h2>compare</h2>
              <ul class="links">
                {vs.map((c) => (
                  <li><a href={"/vs/" + c.slug}>{c.a} vs {c.b}</a></li>
                ))}
              </ul>
            </section>
          )}
          {see.length > 0 && (
            <section class="box">
              <h2>see also</h2>
              <ul class="links">
                {see.map((x) => (
                  <li><a href={"/t/" + x}>{bySlug[x] || x}</a></li>
                ))}
              </ul>
            </section>
          )}
          {backlinks.length > 0 && (
            <section class="box">
              <h2>linked from</h2>
              <ul class="links">
                {backlinks.map((r) => (
                  <li><a href={"/t/" + r.slug}>{r.term}</a></li>
                ))}
              </ul>
            </section>
          )}
          {inConcepts.length > 0 && (
            <section class="box">
              <h2>explained in</h2>
              <ul class="links">
                {inConcepts.map((c) => (
                  <li class="cthumb">
                    <a href={"/c/" + c.slug}>
                      {c.diagram && <img src={c.diagram} alt="" loading="lazy" width="270" height="90" />}
                      <span>{c.title}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
        </div>
      </main>
    </Shell>
  );
}
