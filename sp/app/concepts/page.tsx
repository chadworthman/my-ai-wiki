import { db } from "spacepress/server";
import { Shell } from "../../components/ui";
import { NewBadge } from "../../components/ui";

export const metadata = { title: "my-ai-wiki · concepts" };

export default async function Concepts() {
  const rows = await db.concepts.list({ orderBy: { sort: "asc" }, limit: 200 });
  return (
    <Shell tab="concepts" q="">
      <main>
        <ul class="cards">
          {rows.map((c) => (
            <li class="card">
              <a href={"/c/" + c.slug}>
                {c.diagram && <img src={c.diagram} alt="" loading="lazy" width="940" height="330" />}
                <h2>{c.title} <NewBadge on={c.fresh} /></h2>
                <p>{c.summary}</p>
              </a>
            </li>
          ))}
        </ul>
      </main>
    </Shell>
  );
}
