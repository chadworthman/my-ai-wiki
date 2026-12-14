import { db } from "spacepress/server";

export type Layer = { key: string; label: string; note: string; cells: { label: string; tiles: Tile[] }[] };
export type Tile = { name: string; href: string; icon: string };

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
    const shown = Math.min(c.tiles.length, 8) + (c.tiles.length > 8 ? 1 : 0);
    out.push("minmax(150px, " + String(Math.max(shown, 2)) + "fr)");
  }
  return out.join(" ");
}

export async function loadLayers(): Promise<Layer[]> {
  const products = await db.products.list({ orderBy: { sort: "asc" }, limit: 1000 });
  const labs = await db.quadrant.list({ orderBy: { x: "desc" }, limit: 50 });
  const links = await db.links.list({ orderBy: { sort: "asc" }, limit: 2000 });

  const byKind = (k: string): Tile[] =>
    products.filter((p) => p.kind === k).map((p) => ({ name: short(p.name), href: "/p/" + p.slug, icon: p.icon || "" }));
  const repos = (g: string, n: number): Tile[] =>
    links.filter((l) => l.grp === g && l.star === 1).concat(links.filter((l) => l.grp === g && l.star !== 1)).slice(0, n).map((l) => ({ name: short(l.title), href: l.url, icon: l.icon || "" }));
  const labTiles = (open: boolean): Tile[] =>
    labs.filter((l) => (open ? l.kind !== "closed" : l.kind !== "open")).map((l) => ({ name: l.name, href: "/models", icon: l.icon || "" }));

  const layers: Layer[] = [
    {
      key: "use", label: "use it", note: "apps and agents people use directly",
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
      key: "build", label: "build with it", note: "glue, frameworks and protocols for your own agents",
      cells: [
        { label: "protocols", tiles: [{ name: "MCP", href: "/c/mcp-architecture", icon: "" }, { name: "Agent Skills", href: "/t/skill", icon: "" }, { name: "Tool use", href: "/t/tool-use", icon: "" }] },
        { label: "automation", tiles: byKind("automation") },
        { label: "agent frameworks", tiles: uniq(byKind("agent framework").concat(repos("repo-agents", 8))) },
        { label: "model gateways", tiles: byKind("model gateway") },
        { label: "memory & RAG", tiles: repos("repo-memory", 6) },
      ],
    },
    {
      key: "models", label: "the models", note: "who makes them (placement on the models tab)",
      cells: [
        { label: "closed / API labs", tiles: labTiles(false) },
        { label: "open-weights labs", tiles: labTiles(true) },
      ],
    },
    {
      key: "run", label: "run it", note: "local and self-hosted inference",
      cells: [
        { label: "local apps", tiles: byKind("local models") },
        { label: "engines & servers", tiles: uniq(repos("repo-local", 10)).filter((t) => t.name !== "Ollama" && t.name !== "LM Studio") },
      ],
    },
  ];

  return layers;
}

export function MapView({ layers }: { layers: Layer[] }) {
  return (
      <main>
        <h1 class="maph">The AI landscape on one page</h1>
        <p class="hint">Top to bottom: what you use → what you build with → who makes the models → how you run them yourself. Every tile links to its page. Updated daily.</p>
        <div class="map">
          {layers.map((L) => (
            <section class={"layer ly-" + L.key}>
              <header class="lyhead">
                <span class="lylabel">{L.label}</span>
                <span class="lynote">{L.note}</span>
              </header>
              <div class="cells" style={{ gridTemplateColumns: cols(L.cells) }}>
                {L.cells.filter((c) => c.tiles.length > 0).map((c) => (
                  <div class="cell">
                    <h3>{c.label}</h3>
                    <div class="tiles">
                      {c.tiles.slice(0, 8).map((t) => (
                        <a class="tile" href={t.href} title={t.name}>
                          {t.icon ? <img src={t.icon} alt="" width="28" height="28" loading="lazy" /> : <span class="tinit">{t.name.slice(0, 1)}</span>}
                          <span>{t.name}</span>
                        </a>
                      ))}
                      {c.tiles.length > 8 && <a class="tile more" href={L.key === "use" ? "/products" : "/links"}><span class="tinit">+{c.tiles.length - 8}</span><span>more</span></a>}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </main>
  );
}
