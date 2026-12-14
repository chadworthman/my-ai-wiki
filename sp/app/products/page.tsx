import { f } from "spacepress";
import { db } from "spacepress/server";
import type { PageProps } from "./$types";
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

export const search = { view: f.text().optional(), sort: f.text().optional() };

const MODELS = ["free", "freemium", "subscription", "usage", "subscription + usage", "enterprise"];

function usd(n: number | null | undefined): string {
  if (n === null || n === undefined) return "";
  return n === 0 ? "$0" : "$" + String(n);
}

export default async function Products({ search: params }: PageProps<typeof search>) {
  const costs = params.view === "costs";
  const sortBy = params.sort === "model" ? "model" : "price";
  const rows = await db.products.list({ orderBy: { sort: "asc" }, limit: 500 });
  const known = KINDS.map((k) => k.key);
  const match = (kind: string, key: string): boolean => kind === key || (key === "research" && kind === "search") || (key === "assistant" && known.indexOf(kind) < 0);
  return (
    <Shell tab="products" q="">
      <main>
        <div class="bar">
          <div class="seg" role="group" aria-label="View">
            <a href="/products" class={!costs ? "on" : ""}>cards</a>
            <a href="/products?view=costs" class={costs ? "on" : ""}>costs</a>
          </div>
          {costs && (
            <div class="seg" role="group" aria-label="Sort">
              <a href="/products?view=costs" class={sortBy === "price" ? "on" : ""}>by entry price</a>
              <a href="/products?view=costs&sort=model" class={sortBy === "model" ? "on" : ""}>by pricing model</a>
            </div>
          )}
          {costs && <p class="hint pricenote">Individual plans, USD per month on monthly billing. Pricing changes often: check the official page before buying.</p>}
        </div>
        {costs && (
          <section class="box">
            <table class="costs">
              <thead>
                <tr><th>product</th><th>kind</th><th>pricing model</th><th>free tier</th><th class="num">entry /mo</th><th class="num">top /mo</th><th>usage pricing</th><th>checked</th></tr>
              </thead>
              <tbody>
                {rows
                  .filter((p) => p.priceModel)
                  .sort((a, b) =>
                    sortBy === "model"
                      ? MODELS.indexOf(a.priceModel || "") - MODELS.indexOf(b.priceModel || "") || (a.priceEntry || 0) - (b.priceEntry || 0)
                      : (a.priceEntry || 0) - (b.priceEntry || 0) || MODELS.indexOf(a.priceModel || "") - MODELS.indexOf(b.priceModel || ""),
                  )
                  .map((p) => (
                    <tr>
                      <td data-k="product"><a href={"/p/" + p.slug}>{p.icon && <img class="ico" src={p.icon} alt="" width="18" height="18" loading="lazy" />}{p.name}</a></td>
                      <td data-k="kind" class="dim">{p.kind}</td>
                      <td data-k="model"><span class={"pm pm-" + (p.priceModel || "").split(" ").join("")}>{p.priceModel}</span></td>
                      <td data-k="free tier">{p.freeTier || ""}</td>
                      <td data-k="entry" class="num">{usd(p.priceEntry)}<span class="pname2">{p.priceEntryName || ""}</span></td>
                      <td data-k="top" class="num">{usd(p.priceTop)}<span class="pname2">{p.priceTopName || ""}</span></td>
                      <td data-k="usage">{p.priceUsage || ""}</td>
                      <td data-k="checked" class="dim">{p.pricingUrl ? <a href={p.pricingUrl} rel="noopener" target="_blank">{p.priceCheckedOn || "pricing"}</a> : p.priceCheckedOn || ""}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </section>
        )}
        {!costs && (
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
        )}
      </main>
    </Shell>
  );
}
