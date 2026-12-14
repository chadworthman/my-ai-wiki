import { db } from "spacepress/server";
import { Shell } from "../../components/ui";
import { NewBadge } from "../../components/ui";

export const metadata = { title: "my-ai-wiki · products" };

const KINDS = [
  { key: "always-on agent", label: "always-on agents" },
  { key: "assistant", label: "assistants" },
  { key: "coding agent", label: "coding agents" },
  { key: "app builder", label: "app builders" },
  { key: "automation", label: "automation" },
  { key: "agent framework", label: "agent frameworks" },
  { key: "local models", label: "local models" },
  { key: "model gateway", label: "model gateways" },
  { key: "research", label: "research & search" },
  { key: "audio & voice", label: "audio & voice" },
  { key: "image", label: "image" },
  { key: "video", label: "video" },
  { key: "search", label: "" },
];

export default async function Products() {
  const rows = await db.products.list({ orderBy: { sort: "asc" }, limit: 500 });
  const known = KINDS.map((k) => k.key);
  const match = (kind: string, key: string): boolean => kind === key || (key === "research" && kind === "search") || (key === "assistant" && known.indexOf(kind) < 0);
  return (
    <Shell tab="products" q="">
      <main>
        <div class="pgroups">
        {KINDS.filter((k) => k.label !== "" && rows.filter((p) => match(p.kind, k.key)).length > 0).map((k) => (
          <section class={rows.filter((p) => match(p.kind, k.key)).length > 2 ? "pgroup big" : "pgroup small"}>
            <h2 class="sec">{k.label}</h2>
            <ul class="pcards">
              {rows
                .filter((p) => match(p.kind, k.key))
                .map((p) => (
                  <li>
                    <a class="pcard" href={"/p/" + p.slug}>
                      {p.image && <img class="pthumb" src={p.image} alt="" loading="lazy" width="480" height="252" />}
                      <span class="pname">{p.icon && <img class="ico" src={p.icon} alt="" width="20" height="20" />}{p.name} <NewBadge on={p.fresh} /></span>
                      <span class="maker">{p.maker}</span>
                      <span class="pwhat">{p.what}</span>
                    </a>
                  </li>
                ))}
            </ul>
          </section>
        ))}
        </div>
      </main>
    </Shell>
  );
}
