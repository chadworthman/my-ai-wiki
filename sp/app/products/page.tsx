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

type ApiRow = { name: string; href: string; icon: string; what: string; inP: string; outP: string; unit: string; note: string };

const UNITS = [
  { unit: "1M tokens", label: "text & LLM APIs · USD per 1M tokens", two: true },
  { unit: "1M characters", label: "text-to-speech · USD per 1M characters", two: false },
  { unit: "minute", label: "speech & voice · USD per minute of audio", two: true },
  { unit: "image", label: "image generation · USD per image", two: false },
  { unit: "second", label: "video generation · USD per second", two: false },
];

function money(v: string | null | undefined): string {
  if (v === null || v === undefined || v === "") return "";
  return "$" + v;
}

export default async function Products({ search: params }: PageProps<typeof search>) {
  const costs = params.view === "costs";
  const api = params.view === "api";
  const sortBy = params.sort === "model" ? "model" : "price";
  const rows = await db.products.list({ orderBy: { sort: "asc" }, limit: 500 });
  const models = await db.models.list({ orderBy: { name: "asc" }, limit: 500 });
  const apiRows: ApiRow[] = [];
  for (const m of models) {
    if (m.status !== "legacy" && m.apiIn && m.apiOut) apiRows.push({ name: m.name, href: "/models", icon: m.icon || "", what: "model · " + m.maker, inP: m.apiIn, outP: m.apiOut, unit: "1M tokens", note: "" });
  }
  for (const p of rows) {
    if (p.usageIn && p.usageUnit) apiRows.push({ name: p.name, href: "/p/" + p.slug, icon: p.icon || "", what: p.kind, inP: p.usageIn, outP: p.usageOut || "", unit: p.usageUnit, note: p.priceUsage || "" });
  }
  const known = KINDS.map((k) => k.key);
  const match = (kind: string, key: string): boolean => kind === key || (key === "research" && kind === "search") || (key === "assistant" && known.indexOf(kind) < 0);
  return (
    <Shell tab="products" q="">
      <main>
        <div class="bar">
          <div class="seg" role="group" aria-label="View">
            <a href="/products" class={!costs ? "on" : ""}>cards</a>
            <a href="/products?view=costs" class={costs ? "on" : ""}>costs</a>
            <a href="/products?view=api" class={api ? "on" : ""}>API pricing</a>
          </div>
          {costs && (
            <div class="seg" role="group" aria-label="Sort">
              <a href="/products?view=costs" class={sortBy === "price" ? "on" : ""}>by entry price</a>
              <a href="/products?view=costs&sort=model" class={sortBy === "model" ? "on" : ""}>by pricing model</a>
            </div>
          )}
          {api && <p class="hint pricenote">Normalized to one unit per kind of usage so prices compare directly (e.g. $0.50 per 250K tokens is shown as $2.00 per 1M). Standard API list prices, no batch or cache discounts.</p>}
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
        {api && UNITS.filter((u) => apiRows.some((r) => r.unit === u.unit)).map((u) => (
          <section class="box apibox">
            <h2>{u.label}</h2>
            <table class="costs">
              <thead>
                <tr><th>name</th><th>what</th><th class="num">{u.two ? "input" : "price"}</th>{u.two && <th class="num">output</th>}<th>vendor's wording</th></tr>
              </thead>
              <tbody>
                {apiRows
                  .filter((r) => r.unit === u.unit)
                  .sort((a, b) => Number(a.inP) - Number(b.inP))
                  .map((r) => (
                    <tr>
                      <td data-k="name"><a href={r.href}>{r.icon !== "" && <img class="ico" src={r.icon} alt="" width="18" height="18" loading="lazy" />}{r.name}</a></td>
                      <td data-k="what" class="dim">{r.what}</td>
                      <td data-k={u.two ? "input" : "price"} class="num">{money(r.inP)}</td>
                      {u.two && <td data-k="output" class="num">{money(r.outP)}</td>}
                      <td data-k="vendor" class="dim">{r.note}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </section>
        ))}
        {!costs && !api && (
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
