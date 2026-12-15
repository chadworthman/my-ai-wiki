import { db } from "spacepress/server";
import { Linked, Shell, SubNav, SUB_NEWS, short } from "../../components/ui";
import { NewBadge } from "../../components/ui";
import type { Ref } from "../../components/ui";

export const metadata = { title: "my-ai-wiki · news" };

const BUCKETS = [
  { key: "day", label: "last 48 hours" },
  { key: "week", label: "this week" },
  { key: "month", label: "this month" },
];

export default async function News() {
  const all = await db.stories.list({ orderBy: { score: "desc" }, limit: 300 });
  const terms = await db.terms.list({ orderBy: { term: "asc" }, limit: 2000 });
  const refs: Ref[] = [];
  for (const t of terms) refs.push({ term: t.term, slug: t.slug });
  const last = await db.checks.list({ orderBy: { id: "desc" }, limit: 1 });
  const lastCheck = last[0];
  const freshTerms = await db.terms.list({ where: { fresh: 1 }, limit: 50 });
  const freshModels = await db.models.list({ where: { fresh: 1 }, limit: 50 });
  const freshProducts = await db.products.list({ where: { fresh: 1 }, limit: 50 });
  const freshSurfaces = await db.surfaces.list({ where: { fresh: 1 }, limit: 500 });
  const freshFeatures = await db.features.list({ where: { fresh: 1 }, limit: 1000 });
  const freshLinks = await db.links.list({ where: { fresh: 1 }, limit: 50 });
  const sheetNames: string[] = freshSurfaces.map((x) => x.vendor).concat(freshFeatures.map((x) => x.vendor));
  const uniq: string[] = [];
  for (const r of sheetNames) if (uniq.indexOf(r) < 0) uniq.push(r);
  const sheetVendors = uniq.map((name) => ({ name: name, n: sheetNames.filter((r) => r === name).length })).sort((a, b) => b.n - a.n);
  const freshCount = freshTerms.length + freshModels.length + freshProducts.length + freshSurfaces.length + freshFeatures.length + freshLinks.length;

  return (
    <Shell tab="news" q="">
      <main>
        <SubNav items={SUB_NEWS} on="news" />
        {lastCheck && <p class="checked solo">updated <b>{lastCheck.checkedOn}</b></p>}
        {freshCount > 0 && (
          <p class="freshline">
            <b>new on the wiki this week</b>
            {freshModels.length > 0 && (
              <span><i>models</i> {freshModels.map((m) => <a href="/models">{m.name}</a>)}</span>
            )}
            {freshTerms.length > 0 && (
              <span><i>terms</i> {freshTerms.map((t) => <a href={"/t/" + t.slug}>{t.term}</a>)}</span>
            )}
            {freshProducts.length > 0 && (
              <span><i>products</i> {freshProducts.map((p) => <a href={"/p/" + p.slug}>{p.name}</a>)}</span>
            )}
            {sheetVendors.length > 0 && (
              <span><i>cheat sheets</i> {sheetVendors.map((v) => <a href={"/cheatsheets?v=" + encodeURIComponent(v.name)}>{short(v.name)} <em>{v.n}</em></a>)}</span>
            )}
            {freshLinks.length > 0 && (
              <span class="nowrap"><i>links</i> <a href="/links">{freshLinks.length} new</a></span>
            )}
          </p>
        )}
        <div class="news" style={{ gridTemplateColumns: "repeat(" + BUCKETS.filter((b) => all.some((s) => s.bucket === b.key)).length + ", minmax(0, 1fr))" }}>
          {BUCKETS.filter((b) => all.some((s) => s.bucket === b.key)).map((b) => (
            <section class="box">
              <h2>{b.label}</h2>
              <ol class="stories">
                {all.filter((s) => s.bucket === b.key).map((s) => (
                  <li>
                    {s.image && <img class="sthumb" src={s.image} alt="" loading="lazy" width="480" height="252" />}
                    <a class="headline" href={s.url} rel="noopener" target="_blank">{s.title}</a>
                    <span class="meta"><span class="score" title={"importance " + String(s.score) + " of 10, set when the story was added"}>{s.score}</span> {s.icon && <img class="ico sm" src={s.icon} alt="" width="14" height="14" />}{s.source} · {s.storyDate}</span>
                    <span class="sum"><Linked text={s.summary} refs={refs} self="" /></span>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      </main>
    </Shell>
  );
}
