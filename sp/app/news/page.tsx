import { db } from "spacepress/server";
import { Linked, Shell } from "../../components/ui";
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
  const freshSurfaces = await db.surfaces.list({ where: { fresh: 1 }, limit: 50 });
  const freshFeatures = await db.features.list({ where: { fresh: 1 }, limit: 50 });
  const freshLinks = await db.links.list({ where: { fresh: 1 }, limit: 50 });
  const freshCount = freshTerms.length + freshModels.length + freshProducts.length + freshSurfaces.length + freshFeatures.length + freshLinks.length;

  return (
    <Shell tab="news" q="">
      <main>
        {lastCheck && <p class="checked solo">updated <b>{lastCheck.checkedOn}</b></p>}
        {freshCount > 0 && (
          <section class="box fresh">
            <h2>updated this week · {freshCount}</h2>
            <div class="freshrow">
              {freshModels.map((m) => <a href="/models">{m.name}</a>)}
              {freshProducts.map((p) => <a href={"/p/" + p.slug}>{p.name}</a>)}
              {freshTerms.map((t) => <a href={"/t/" + t.slug}>{t.term}</a>)}
              {freshSurfaces.map((s) => <a href={"/cheatsheets?v=" + encodeURIComponent(s.vendor)}>{s.name}</a>)}
              {freshFeatures.map((x) => <a href={"/cheatsheets?v=" + encodeURIComponent(x.vendor)}>{x.product}: {x.name}</a>)}
              {freshLinks.map((l) => <a href={l.url} rel="noopener" target="_blank">{l.title}</a>)}
            </div>
          </section>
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
                    <span class="meta"><span class="score">{s.score}</span> {s.icon && <img class="ico sm" src={s.icon} alt="" width="14" height="14" />}{s.source} · {s.storyDate}</span>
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
