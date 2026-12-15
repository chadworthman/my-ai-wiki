import { db } from "spacepress/server";
import { Shell, SubNav, SUB_GLOSSARY } from "../../components/ui";
import { NewBadge } from "../../components/ui";

export const metadata = { title: "my-ai-wiki · concepts" };

// One fixed viewer frame on top; preview cards below scroll in their own panel.
// No JS: every viewer is rendered and CSS :target shows the selected one (first by default).
export default async function Concepts() {
  const rows = await db.concepts.list({ orderBy: { sort: "asc" }, limit: 200 });
  return (
    <Shell tab="glossary" q="">
      <main class="cpage">
        <SubNav items={SUB_GLOSSARY} on="concepts" />
        <div class="cviewers">
          {rows.map((c, i) => (
            <section class="cview" id={c.slug} aria-label={c.title}>
              <div class="cvdiagram">
                {c.diagram && <a href={"/c/" + c.slug}><img src={c.diagram} alt={c.title + " diagram"} width="940" height="330" loading={i === 0 ? "eager" : "lazy"} /></a>}
              </div>
              <div class="cvtext">
                <h1>{c.title} <NewBadge on={c.fresh} /></h1>
                <p>{c.summary}</p>
                <a class="cvread" href={"/c/" + c.slug}>read the full article →</a>
              </div>
            </section>
          ))}
        </div>
        <ul class="cstrip" aria-label="All concepts">
          {rows.map((c) => (
            <li>
              <a class="ccard" href={"#" + c.slug}>
                {c.diagram && <img src={c.diagram} alt="" loading="lazy" width="940" height="330" />}
                <span>{c.title}</span>
              </a>
            </li>
          ))}
        </ul>
      </main>
    </Shell>
  );
}
