import { f } from "spacepress";
import { db } from "spacepress/server";
import type { PageProps } from "./$types";
import { Shell, SubNav, SUB_PRODUCTS, asOf, live, SHELF, modelAnchor } from "../../components/ui";
import { NewBadge } from "../../components/ui";

export const metadata = { title: "my-ai-wiki · products" };

// same order as the 10,000 ft view: use it, then build with it, then run it
const KINDS = [
  { key: "assistant", label: "assistants" },
  { key: "always-on agent", label: "always-on agents" },
  { key: "coding agent", label: "coding agents" },
  { key: "app builder", label: "app builders" },
  { key: "research", label: "research & search" },
  { key: "audio & voice", label: "audio & voice" },
  { key: "image", label: "image" },
  { key: "video", label: "video" },
  { key: "automation", label: "automation" },
  { key: "agent framework", label: "agent frameworks" },
  { key: "model gateway", label: "model gateways" },
  { key: "hosting", label: "hosting & deploy" },
  { key: "local models", label: "local models" },
  { key: "search", label: "" },
];

export const search = { view: f.text().optional(), sort: f.text().optional(), kind: f.text().optional(), lic: f.text().optional() };

const MODELS = ["free", "freemium", "subscription", "usage", "subscription + usage", "enterprise"];

function usd(n: number | null | undefined): string {
  if (n === null || n === undefined) return "";
  return n === 0 ? "$0" : "$" + String(n);
}

const VENDORS = [
  { name: "Anthropic", logo: "/logos/anthropic.com.png" },
  { name: "OpenAI", logo: "/logos/openai.com.png" },
  { name: "Google", logo: "/logos/deepmind.google.png" },
  { name: "xAI", logo: "/logos/x.ai.png" },
  { name: "Meta", logo: "/logos/meta.com.png" },
  { name: "Microsoft", logo: "/logos/microsoft.com.png" },
  { name: "Others", logo: "" },
];

// Section bands for the across-companies matrix; categories not listed fall into "other".
const EQSECTIONS = [
  { name: "apps & agents", cats: ["chat assistant app", "desktop app", "always-on / proactive agent", "AI browser / browser agent"] },
  { name: "coding", cats: ["coding agent: terminal", "coding agent: IDE", "coding agent: cloud / async", "app builder"] },
  { name: "research & work", cats: ["deep research", "grounded notebook", "office & workspace integration"] },
  { name: "build with it", cats: ["agent SDK / framework", "tool protocol & connectors"] },
  { name: "models", cats: ["frontier model", "small fast model", "open-weights model"] },
  { name: "media & voice", cats: ["image generation", "video generation", "realtime voice", "text-to-speech"] },
];

type ApiRow = { name: string; href: string; icon: string; what: string; inP: string; outP: string; unit: string; note: string; kind: string; lic: string };

const UNITS = [
  { unit: "1M tokens", label: "text & LLM APIs · USD per 1M tokens", two: true },
  { unit: "1M characters", label: "text-to-speech · USD per 1M characters", two: false },
  { unit: "minute", label: "speech & voice · USD per minute of audio", two: true },
  { unit: "image", label: "image generation · USD per image", two: false },
  { unit: "second", label: "video generation · USD per second", two: false },
];

// licensing bucket used by the filter
function licOf(model: string, hasUsage: boolean): string {
  if (model === "free") return "free";
  if (model === "usage" || hasUsage) return model === "subscription" || model === "freemium" || model === "subscription + usage" ? "both" : "api";
  if (model === "subscription" || model === "freemium") return "sub";
  if (model === "subscription + usage") return "both";
  return "";
}

function licMatch(want: string, have: string): boolean {
  if (want === "") return true;
  if (have === "both") return want === "sub" || want === "api";
  return want === have;
}

function money(v: string | null | undefined): string {
  if (v === null || v === undefined || v === "") return "";
  return "$" + v;
}

export default async function Products({ search: params }: PageProps<typeof search>) {
  const costs = params.view === "costs";
  const api = params.view === "api";
  const matrix = params.view === "matrix";
  const equiv = (matrix ? await db.equivalents.list({ orderBy: { catSort: "asc" }, limit: 1000 }) : []).filter((e) => live(e.verifiedOn || "", e.createdAt || "", SHELF.equivalents));
  const checks = await db.checks.list({ orderBy: { id: "desc" }, limit: 1 });
  const lastCheck = checks[0];
  const lastRun = lastCheck ? lastCheck.checkedOn : "";
  const cats: string[] = [];
  for (const e of equiv) if (cats.indexOf(e.category) < 0) cats.push(e.category);
  const listed: string[] = [];
  for (const sec of EQSECTIONS) for (const c of sec.cats) listed.push(c);
  const eqSecs = EQSECTIONS.concat([{ name: "other", cats: cats.filter((c) => listed.indexOf(c) < 0) }]).filter((sec) => cats.some((c) => sec.cats.indexOf(c) >= 0));
  const view = costs ? "costs" : api ? "api" : matrix ? "matrix" : "";
  const kindF = params.kind || "";
  const licF = "";
  const qs = (v: string, kk: string, ll: string, so: string): string => {
    const parts: string[] = [];
    if (v !== "") parts.push("view=" + v);
    if (so !== "" && v === "costs") parts.push("sort=" + so);
    if (kk !== "") parts.push("kind=" + encodeURIComponent(kk));
    if (ll !== "") parts.push("lic=" + ll);
    return parts.length > 0 ? "/products?" + parts.join("&") : "/products";
  };
  const sortBy = "price";
  const rows = (await db.products.list({ orderBy: { sort: "asc" }, limit: 500 })).filter((p) => live(p.verifiedOn || "", p.createdAt || "", SHELF.products));
  const priceDates: string[] = [];
  for (const p of rows) if (p.priceCheckedOn) priceDates.push(p.priceCheckedOn);
  const pricesAsOf = asOf(priceDates);
  const models = await db.models.list({ orderBy: { name: "asc" }, limit: 500 });
  const apiRows: ApiRow[] = [];
  for (const m of models) {
    const mIn: string = m.apiIn || "";
    const mOut: string = m.apiOut || "";
    const ok = m.status !== "legacy" && mIn !== "" && mOut !== "" && live(m.verifiedOn || "", m.createdAt || "", SHELF.models);
    const row: ApiRow = { name: m.name, href: "/m/" + modelAnchor(m.name), icon: m.icon || "", what: "model · " + m.maker, inP: mIn, outP: mOut, unit: "1M tokens", note: "", kind: "model", lic: "api" };
    if (ok) apiRows.push(row);
  }
  for (const p of rows) {
    if (p.ttsPrice && p.usageUnit !== "1M characters") apiRows.push({ name: p.name, href: "/p/" + p.slug, icon: p.icon || "", what: p.kind + " · TTS", inP: p.ttsPrice, outP: "", unit: "1M characters", note: "", kind: p.kind, lic: licOf(p.priceModel || "", true) });
    if (p.usageIn && p.usageUnit) apiRows.push({ name: p.name, href: "/p/" + p.slug, icon: p.icon || "", what: p.kind, inP: p.usageIn, outP: p.usageOut || "", unit: p.usageUnit, note: p.priceUsage || "", kind: p.kind, lic: licOf(p.priceModel || "", true) });
  }
  const known = KINDS.map((k) => k.key);
  const shown = rows.filter((p) => (kindF === "" || p.kind === kindF || (kindF === "research" && p.kind === "search")) && licMatch(licF, licOf(p.priceModel || "", !!p.usageIn)));
  const apiShown = apiRows.filter((r) => (kindF === "" || r.kind === kindF) && licMatch(licF, r.lic));
  const match = (kind: string, key: string): boolean => kind === key || (key === "research" && kind === "search") || (key === "assistant" && known.indexOf(kind) < 0);
  return (
    <Shell tab="products" q="">
      <main>
        <SubNav items={SUB_PRODUCTS} on="products" />
        <div class="bar pbar">
          <div class="seg" role="group" aria-label="Compare">
            <a href={qs("", kindF, "", "")} class={view === "" ? "on" : ""}>browse</a>
            <a href={qs("costs", kindF, "", "")} class={costs ? "on" : ""}>plans</a>
            <a href={qs("api", kindF, "", "")} class={api ? "on" : ""}>API prices</a>
            <a href="/products?view=matrix" class={matrix ? "on" : ""}>across companies</a>
          </div>
          <span class="where">
            showing: {matrix ? "the same kind of product, company by company" : costs ? "subscription plans" : api ? "API prices" : "all products"}
            {kindF !== "" ? " · " + (kindF === "model" ? "models" : kindF) : ""}
            {kindF !== "" && <a href={qs(view, "", "", "")}> · clear</a>}
          </span>
        </div>
        {!matrix && (
        <div class="pfilters">
        <nav class="chips kindchips" aria-label="Product type">
          <a href={qs(view, "", "", "")} class={kindF === "" ? "chip on" : "chip"}>all types</a>
          {api && apiRows.some((r) => r.kind === "model") && <a href={qs(view, "model", "", "")} class={kindF === "model" ? "chip on" : "chip"}>models</a>}
          {KINDS.filter((k) => k.label !== "" && (api ? apiRows.some((r) => r.kind === k.key) : costs ? rows.some((p) => p.kind === k.key && p.priceModel) : rows.some((p) => p.kind === k.key))).map((k) => (
            <a href={qs(view, k.key, "", "")} class={kindF === k.key ? "chip on" : "chip"}>{k.label}</a>
          ))}
        </nav>
        </div>
        )}
        {matrix && equiv.length === 0 && <p class="empty">Comparison table loading soon.</p>}
        {matrix && equiv.length > 0 && <p class="hint pricenote"><b class="asof">As of {asOf([lastRun])}.</b> Plan qualifiers in a cell (e.g. "Pro+ plans") can change: check the vendor before buying.</p>}
        {matrix && equiv.length > 0 && (
          <section class="box eqbox">
            <table class="eq">
              <thead>
                <tr>
                  <th></th>
                  {VENDORS.map((v) => (
                    <th>
                      {v.logo !== "" && <img class="ico" src={v.logo} alt="" width="16" height="16" />}{v.name}
                      <span class="eqcov">{cats.filter((c) => equiv.some((e) => e.category === c && e.vendor === v.name)).length} of {cats.length}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              {eqSecs.map((sec) => (
                <tbody>
                  <tr class="eqband"><th colspan="8">{sec.name}</th></tr>
                  {cats.filter((c) => sec.cats.indexOf(c) >= 0).map((c) => (
                    <tr class="eqr">
                      <th scope="row">{c}</th>
                      {VENDORS.map((v) => (
                        <td data-k={v.name}>
                          {equiv.filter((e) => e.category === c && e.vendor === v.name).map((e) => (
                            <span class="eqi">
                              {e.href ? <a href={e.href}>{e.icon && <img class="eqico" src={e.icon} alt="" width="16" height="16" loading="lazy" />}{e.name}</a> : <span>{e.icon && <img class="eqico" src={e.icon} alt="" width="16" height="16" loading="lazy" />}{e.name}</span>}
                              {e.note && <span class="eqn">{e.note}</span>}
                            </span>
                          ))}
                          {!equiv.some((e) => e.category === c && e.vendor === v.name) && <span class="eqnone">none</span>}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </section>
        )}
        {costs && <p class="hint pricenote"><b class="asof">Prices as of {pricesAsOf}.</b> Individual plans, USD per month on monthly billing: paid plans cheapest first, then free tools. Prices change often: check the official page before buying.</p>}
        {api && <p class="hint pricenote"><b class="asof">Prices as of {pricesAsOf}.</b> One unit per kind of usage so prices compare directly (e.g. $0.50 per 250K tokens shows as $2.00 per 1M). Standard API list prices, no batch or cache discounts.</p>}
        {costs && (
          <section class="box">
            <table class="costs">
              <thead>
                <tr><th>product</th><th>kind</th><th>pricing model</th><th>free tier</th><th class="num">entry /mo</th><th class="num">top /mo</th><th>usage pricing</th><th>checked</th></tr>
              </thead>
              <tbody>
                {shown
                  .filter((p) => p.priceModel)
                  .sort((a, b) =>
                    sortBy === "model"
                      ? MODELS.indexOf(a.priceModel || "") - MODELS.indexOf(b.priceModel || "") || (a.priceEntry || 0) - (b.priceEntry || 0)
                      : Number(!((b.priceEntry || 0) > 0 || (b.priceTop || 0) > 0)) - Number(!((a.priceEntry || 0) > 0 || (a.priceTop || 0) > 0)) === 0
                        ? (a.priceEntry || 0) - (b.priceEntry || 0) || MODELS.indexOf(a.priceModel || "") - MODELS.indexOf(b.priceModel || "")
                        : Number(!((a.priceEntry || 0) > 0 || (a.priceTop || 0) > 0)) - Number(!((b.priceEntry || 0) > 0 || (b.priceTop || 0) > 0)),
                  )
                  .map((p) => (
                    <tr>
                      <td data-k="product"><a href={"/p/" + p.slug}>{p.icon && <img class="ico" src={p.icon} alt="" width="18" height="18" loading="lazy" />}{p.name}</a></td>
                      <td data-k="kind" class="dim">{p.kind}</td>
                      <td data-k="model"><span class={"pm pm-" + (p.priceModel || "").split(" ").join("")}>{p.priceModel}</span></td>
                      <td data-k="free tier" class={p.freeTier ? "" : "nil"}>{p.freeTier || ""}</td>
                      <td data-k="entry" class={p.priceEntry === null || p.priceEntry === undefined ? "num nil" : "num"}>{usd(p.priceEntry)}<span class="pname2">{p.priceEntryName || ""}</span></td>
                      <td data-k="top" class={p.priceTop === null || p.priceTop === undefined ? "num nil" : "num"}>{usd(p.priceTop)}<span class="pname2">{p.priceTopName || ""}</span></td>
                      <td data-k="usage" class={p.priceUsage ? "" : "nil"}>{p.priceUsage || ""}</td>
                      <td data-k="checked" class="dim">{p.pricingUrl ? <a href={p.pricingUrl} rel="noopener" target="_blank">{p.priceCheckedOn || "pricing"}</a> : p.priceCheckedOn || ""}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </section>
        )}
        {api && UNITS.filter((u) => apiShown.some((r) => r.unit === u.unit)).map((u) => (
          <section class="box apibox">
            <h2>{u.label} · as of {pricesAsOf}</h2>
            <table class="costs">
              <thead>
                <tr><th>name</th><th>what</th><th class="num">{u.two ? "input" : "price"}</th>{u.two && <th class="num">output</th>}{apiShown.some((r) => r.unit === u.unit && r.note !== "") && <th>vendor's wording</th>}</tr>
              </thead>
              <tbody>
                {apiShown
                  .filter((r) => r.unit === u.unit)
                  .sort((a, b) => Number(a.inP) - Number(b.inP))
                  .map((r) => (
                    <tr>
                      <td data-k="name"><a href={r.href}>{r.icon !== "" && <img class="ico" src={r.icon} alt="" width="18" height="18" loading="lazy" />}{r.name}</a></td>
                      <td data-k="what" class="dim">{r.what}</td>
                      <td data-k={u.two ? "input" : "price"} class="num">{money(r.inP)}</td>
                      {u.two && <td data-k="output" class="num">{money(r.outP)}</td>}
                      {apiShown.some((x) => x.unit === u.unit && x.note !== "") && <td data-k="vendor" class="dim">{r.note}</td>}
                    </tr>
                  ))}
              </tbody>
            </table>
          </section>
        ))}
        {api && apiShown.length === 0 && <p class="empty">No normalized API prices for this filter yet.</p>}
        {costs && shown.filter((p) => p.priceModel).length === 0 && <p class="empty">No pricing for this filter yet.</p>}
        {!costs && !api && !matrix && (
        <div class="pgroups">
        {KINDS.filter((k) => k.label !== "" && shown.filter((p) => match(p.kind, k.key)).length > 0).map((k) => (
          <section class={shown.filter((p) => match(p.kind, k.key)).length > 2 ? "pgroup big" : "pgroup small"}>
            <h2 class="sec">{k.label}</h2>
            <ul class="pcards">
              {shown
                .filter((p) => match(p.kind, k.key))
                .map((p) => (
                  <li>
                    <a class="pcard" href={"/p/" + p.slug}>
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
