import { db } from "spacepress/server";
import { live, SHELF, SubNav, SUB_MAP, modelAnchor } from "./ui";
import { MapFilterUrl } from "./MapFilterUrl";

export type TreeModel = { name: string; released: string; kind: string; frontier: number; tier: number; cost: number; price: string };
export type Tree = { maker: string; icon: string; best: number; flag: string; country: string; co: number; open: number; models: TreeModel[] };
export type Lab = { name: string; icon: string };
export type Layer = { key: string; label: string; note: string; cells: { label: string; tiles: Tile[] }[]; trees: Tree[]; labs: Lab[] };
export type Tile = { name: string; href: string; icon: string; co: number; ow: number };

function uniq(tiles: Tile[]): Tile[] {
  const seen: string[] = [];
  const out: Tile[] = [];
  for (const t of tiles) {
    if (seen.indexOf(t.name.toLowerCase()) >= 0) continue;
    seen.push(t.name.toLowerCase());
    out.push(t);
  }
  return out;
}

function short(n: string): string {
  const i = n.indexOf(" (");
  return i > 0 ? n.slice(0, i) : n;
}

// Column widths follow how many tiles each cell shows, so a 2-tile cell
// doesn't get the same width as a 9-tile one.
function cols(cs: { label: string; tiles: Tile[] }[]): string {
  const out: string[] = [];
  for (const c of cs) {
    if (c.tiles.length === 0) continue;
    const shown = c.tiles.length;
    out.push("minmax(150px, " + String(Math.max(shown, 2)) + "fr)");
  }
  return out.join(" ");
}

export async function loadLayers(): Promise<Layer[]> {
  const products = (await db.products.list({ orderBy: { sort: "asc" }, limit: 1000 })).filter((p) => live(p.verifiedOn || "", p.createdAt || "", SHELF.products));
  const labs = await db.quadrant.list({ orderBy: { x: "desc" }, limit: 50 });
  const allModels = await db.models.list({ orderBy: { released: "desc" }, limit: 500 });
  const current = allModels.filter((m) => m.status !== "legacy" && live(m.verifiedOn || "", m.createdAt || "", SHELF.models));
  const makerOf = (maker: string): string => (maker.indexOf("xAI") === 0 ? "xAI" : maker);
  const makers: string[] = [];
  for (const m of current) if (makers.indexOf(makerOf(m.maker)) < 0) makers.push(makerOf(m.maker));
  // tier order: highest capability first, then most expensive
  const rank = (a: TreeModel, b: TreeModel): number => (a.tier !== b.tier ? b.tier - a.tier : b.cost - a.cost);
  const trees: Tree[] = makers
    .map((mk) => {
      const ms = current.filter((m) => makerOf(m.maker) === mk);
      const withIcon = ms.filter((m) => m.icon);
      const first = withIcon[0];
      const best = ms.reduce((acc, m) => ((m.qx || 0) > acc ? m.qx || 0 : acc), 0);
      const models: TreeModel[] = ms.map((m) => ({ name: m.name, released: m.released, kind: m.kind, frontier: m.frontier, tier: m.qx || 0, cost: Number(m.apiOut || "0"), price: m.apiIn && m.apiOut ? "$" + m.apiIn + " / $" + m.apiOut : "" })).sort(rank);
      const withCountry = ms.filter((m) => m.country);
      const c0 = withCountry[0];
      const parts = c0 ? (c0.country || "").split(" ") : [];
      const flag = parts[0] || "";
      const cname = parts.slice(1).join(" ");
      const country = cname === "US" ? "United States" : cname === "UK" ? "United Kingdom" : cname;
      return { maker: mk, icon: first ? first.icon || "" : "", best: best, flag: flag, country: country, co: 0, open: models.some((m) => m.kind === "open") ? 1 : 0, models: models };
    })
    .sort((a, b) => b.best - a.best);
  // companies with a filter chip: 2+ products on the map, most first (max 10); co = 1-based index, 0 = none
  const ALIAS: Record<string, string> = { GitHub: "Microsoft", "Microsoft AI": "Microsoft", "Mistral AI": "Mistral", SpaceX: "xAI", "Google DeepMind": "Google", "Moonshot AI": "Moonshot" };
  const headOf = (maker: string): string => {
    const head = maker.split(" (").join(";").split(";").concat([""])[0].trim();
    return ALIAS[head] || head;
  };
  const owners: string[] = [];
  for (const p of products) { const h = headOf(p.maker); if (owners.indexOf(h) < 0) owners.push(h); }
  const count = (who: string): number => products.filter((p) => headOf(p.maker) === who).length;
  const flabs: Lab[] = owners.filter((o) => count(o) >= 2).sort((a, b) => count(b) - count(a)).slice(0, 10).map((o) => {
    const tr = trees.filter((t) => headOf(t.maker) === o).concat([])[0];
    // logo: the company's own model list, else a product sold under its own name (Copilot, not GitHub Copilot)
    const pr = products.filter((p) => p.maker.indexOf(o) === 0 && p.icon).concat(products.filter((p) => headOf(p.maker) === o && p.icon))[0];
    return { name: o, icon: tr && tr.icon !== "" ? tr.icon : pr ? pr.icon || "" : "" };
  });
  const coOf = (maker: string): number => {
    const h = headOf(maker);
    for (let i = 0; i < flabs.length; i++) { const l = flabs[i]; if (l && l.name === h) return i + 1; }
    return 0;
  };
  for (const t of trees) t.co = coOf(t.maker);
  const links = await db.links.list({ orderBy: { sort: "asc" }, limit: 2000 });

  const isOpen = (txt: string): number => { const t = txt.toLowerCase(); return t.indexOf("open-weight") >= 0 || t.indexOf("open weight") >= 0 ? 1 : 0; };
  const byKind = (k: string): Tile[] =>
    products.filter((p) => p.kind === k).map((p) => ({ name: short(p.name), href: "/p/" + p.slug, icon: p.icon || "", co: coOf(p.maker), ow: p.kind === "local models" ? 1 : isOpen(p.maker + " " + p.what + " " + (p.access || "")) }));
  const repos = (g: string, n: number): Tile[] =>
    links.filter((l) => l.grp === g && l.star === 1).concat(links.filter((l) => l.grp === g && l.star !== 1)).slice(0, n).map((l) => ({ name: short(l.title), href: l.url, icon: l.icon || "", co: 0, ow: g === "repo-local" ? 1 : 0 }));
  const labTiles = (open: boolean): Tile[] =>
    labs.filter((l) => (open ? l.kind !== "closed" : l.kind !== "open")).map((l) => ({ name: l.name, href: "/models", icon: l.icon || "", co: 0, ow: 0 }));

  const layers: Layer[] = [
    {
      key: "use", label: "use it", note: "apps and agents people use directly", trees: [], labs: flabs,
      cells: [
        { label: "assistants", tiles: byKind("assistant") },
        { label: "always-on agents", tiles: byKind("always-on agent") },
        { label: "coding agents", tiles: byKind("coding agent") },
        { label: "app builders", tiles: byKind("app builder") },
        { label: "research & search", tiles: byKind("research").concat(byKind("search")) },
        { label: "voice & audio", tiles: byKind("audio & voice") },
        { label: "image", tiles: byKind("image") },
        { label: "video", tiles: byKind("video") },
      ],
    },
    {
      key: "models", label: "the models", note: "who makes them; each company's models from top tier down (API $ in / out per 1M tokens)", trees: trees, labs: flabs,
      cells: [
        { label: "closed / API labs", tiles: labTiles(false) },
        { label: "open-weights labs", tiles: labTiles(true) },
      ],
    },
    {
      key: "build", label: "build with it", note: "glue, frameworks and protocols for your own agents", trees: [], labs: flabs,
      cells: [
        { label: "protocols", tiles: [{ name: "MCP", href: "/c/mcp-architecture", icon: "", co: 0, ow: 0 }, { name: "Agent Skills", href: "/t/skill", icon: "", co: 0, ow: 0 }, { name: "Tool use", href: "/t/tool-use", icon: "", co: 0, ow: 0 }] },
        { label: "automation", tiles: byKind("automation") },
        { label: "agent frameworks", tiles: uniq(byKind("agent framework").concat(repos("repo-agents", 8))) },
        { label: "model gateways", tiles: byKind("model gateway") },
        { label: "memory & RAG", tiles: repos("repo-memory", 6) },
      ],
    },
    {
      key: "run", label: "run it", note: "host what you build; run models yourself", trees: [], labs: flabs,
      cells: [
        { label: "host & deploy", tiles: byKind("hosting") },
        { label: "local apps", tiles: byKind("local models") },
        { label: "engines & servers", tiles: uniq(repos("repo-local", 10)).filter((t) => t.name !== "Ollama" && t.name !== "LM Studio") },
      ],
    },
  ];

  return layers;
}

// Model trees: a lab with one or two short model names is "half" height; halves are paired one over one.
function isHalf(t: Tree): boolean {
  return t.models.length <= 2 && t.models.every((m) => m.name.length <= 20);
}
function treeUnits(trees: Tree[]): Tree[][] {
  const units: Tree[][] = [];
  let openAt = -1;
  for (const t of trees) {
    if (!isHalf(t)) { units.push([t]); continue; }
    if (openAt >= 0) { units[openAt].push(t); openAt = -1; } else { openAt = units.length; units.push([t]); }
  }
  return units;
}
// For each width band (m = columns that fit), the column count from m/2..m that leaves the fewest empty slots (ties: more columns).
function colClasses(n: number): string {
  const out: string[] = [];
  for (let m = 2; m <= 12; m++) {
    let best = m;
    let bestEmpty = n;
    for (let c = m; c >= Math.max(1, Math.ceil(m / 2)); c--) {
      const empty = Math.ceil(n / c) * c - n;
      if (empty < bestEmpty) { best = c; bestEmpty = empty; }
    }
    out.push("w" + String(m) + "-c" + String(best));
  }
  return out.join(" ");
}

export function MapView({ layers }: { layers: Layer[] }) {
  const top = layers[0];
  const labs: Lab[] = top ? top.labs : [];
  return (
      <main class="mapmain">
        <SubNav items={SUB_MAP} on="overview" />
        <h1 class="maph">The 10,000 foot view</h1>
        {labs.length > 0 && (
          <form class="mapf" aria-label="Show one company, or open weights">
            <span class="dim">companies:</span>
            <input type="radio" name="mf" id="mf-0" checked />
            <label for="mf-0">all</label>
            {labs.map((l, i) => (
              <span class="mfi">
                <input type="radio" name="mf" id={"mf-" + String(i + 1)} />
                <label for={"mf-" + String(i + 1)}>{l.icon !== "" && <img src={l.icon} alt="" width="16" height="16" />}{l.name}</label>
              </span>
            ))}
            <span class="mfsep" aria-hidden="true"></span>
            <input type="radio" name="mf" id="mf-ow" />
            <label for="mf-ow" class="mfow" title="open-weights models, and the apps and engines that run them">open weights</label>
          </form>
        )}
        {labs.length > 0 && <MapFilterUrl />}
        <div class="map">
          {layers.map((L) => (
            <section class={"layer ly-" + L.key}>
              <header class="lyhead">
                <span class="lylabel">{L.label}</span>
                <span class="lynote">{L.note}</span>
              </header>
              {L.trees.length > 0 && (
                <div class="mtwrap">
                <div class={"mtrees " + colClasses(treeUnits(L.trees).length)}>
                  {treeUnits(L.trees).map((u) => (
                    <div class={u.length > 1 ? "mtunit mpair" : "mtunit"}>
                      {u.map((t) => (
                        <div class={"mtree co-" + String(t.co) + (t.open === 1 ? " ow" : "") + (isHalf(t) ? " half" : "")}>
                          <a class="mthead" href="/models">{t.icon !== "" && <img src={t.icon} alt="" width="22" height="22" />}<span>{t.maker}</span>{t.flag !== "" && <span class="mtflag" title={t.country} aria-label={t.country}>{t.flag}</span>}</a>
                          <ul>
                            {t.models.map((m) => (
                              <li class={"mk-" + m.kind}>
                                <a href={"/m/" + modelAnchor(m.name)}>{m.name}</a>
                                <span class="mtmeta">{m.released}{m.kind === "open" ? " · open" : ""}{m.frontier === 1 ? " · frontier" : ""}{m.price !== "" ? " · " + m.price : ""}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
                </div>
              )}
              {L.trees.length === 0 && (
              <div class="cells" style={{ gridTemplateColumns: cols(L.cells) }}>
                {L.cells.filter((c) => c.tiles.length > 0).map((c) => (
                  <div class="cell">
                    <h3>{c.label}</h3>
                    <div class="tiles">
                      {c.tiles.map((t) => (
                        <a class={"tile co-" + String(t.co) + (t.ow === 1 ? " ow" : "")} href={t.href} title={t.name}>
                          {t.icon ? <img src={t.icon} alt="" width="28" height="28" /> : <span class="tinit">{t.name.slice(0, 1)}</span>}
                          <span>{t.name}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              )}
            </section>
          ))}
        </div>
      </main>
  );
}
