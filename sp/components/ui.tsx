import "../app.css";
import { ThemeToggle } from "./ThemeToggle";
import { SiteSearch } from "./SiteSearch";

export type Ref = { term: string; slug: string };
export type Seg = { text: string; slug: string };

const WORD = "abcdefghijklmnopqrstuvwxyz0123456789";

// Split text into plain and linked segments: the first mention of each other
// glossary term becomes a link. Longest match wins; a trailing "s" is allowed.
type Cand = { t: string; slug: string };

export function linkify(text: string, refs: Ref[], self: string): Seg[] {
  // Index terms by first letter once, so each word start checks only a few candidates.
  const buckets: Record<string, Cand[]> = {};
  for (const r of refs) {
    if (r.slug === self) continue;
    const t = r.term.toLowerCase();
    const k = t.charAt(0);
    const list = buckets[k];
    if (list) list.push({ t: t, slug: r.slug });
    else buckets[k] = [{ t: t, slug: r.slug }];
  }
  const out: Seg[] = [];
  const used: string[] = [];
  const lower = text.toLowerCase();
  let start = 0;
  let i = 0;
  while (i < text.length) {
    const prev = i > 0 ? lower.charAt(i - 1) : " ";
    const cands = WORD.indexOf(prev) < 0 ? buckets[lower.charAt(i)] : undefined;
    let hit = "";
    let hitLen = 0;
    if (cands) {
      for (const c of cands) {
        if (c.t.length <= hitLen || used.indexOf(c.slug) >= 0) continue;
        if (lower.slice(i, i + c.t.length) !== c.t) continue;
        let end = i + c.t.length;
        if (lower.charAt(end) === "s") end = end + 1;
        const next = end < lower.length ? lower.charAt(end) : " ";
        if (WORD.indexOf(next) >= 0) continue;
        hit = c.slug;
        hitLen = end - i;
      }
    }
    if (hit !== "") {
      if (i > start) out.push({ text: text.slice(start, i), slug: "" });
      out.push({ text: text.slice(i, i + hitLen), slug: hit });
      used.push(hit);
      i = i + hitLen;
      start = i;
    } else {
      i = i + 1;
    }
  }
  if (start < text.length) out.push({ text: text.slice(start), slug: "" });
  return out;
}

export function Linked({ text, refs, self }: { text: string; refs: Ref[]; self: string }) {
  const segs = linkify(text, refs, self);
  return (
    <span>
      {segs.map((s) => (s.slug !== "" ? <a class="xref" href={"/t/" + s.slug}>{s.text}</a> : <span>{s.text}</span>))}
    </span>
  );
}

// Wiki article body: paragraphs separated by blank lines; a paragraph starting
// with "## " is a section heading.
export function Article({ body, refs, self }: { body: string; refs: Ref[]; self: string }) {
  return (
    <div class="article">
      {paragraphs(body).map((p) =>
        p.indexOf("## ") === 0 ? <h2 class="art">{p.slice(3)}</h2> : <p><Linked text={p} refs={refs} self={self} /></p>,
      )}
    </div>
  );
}

export function paragraphs(body: string): string[] {
  const out: string[] = [];
  for (const p of body.split("\n\n")) {
    const t = p.trim();
    if (t !== "") out.push(t);
  }
  return out;
}

export function lines(value: string): string[] {
  const out: string[] = [];
  for (const p of value.split("\n")) {
    const t = p.trim();
    if (t !== "") out.push(t);
  }
  return out;
}

export function cells(row: string): string[] {
  const out: string[] = [];
  for (const p of row.split("|")) out.push(p.trim());
  return out;
}

export function csv(value: string): string[] {
  const out: string[] = [];
  for (const p of value.split(",")) {
    const t = p.trim();
    if (t !== "") out.push(t);
  }
  return out;
}

// Short chip labels: the product people know, not the company's legal name.
export function short(vendor: string): string {
  if (vendor === "Amp Frontier Corporation") return "Amp";
  if (vendor === "Cline Bot Inc") return "Cline";
  if (vendor === "Aider-AI (open source)") return "Aider";
  if (vendor === "Zed Industries") return "Zed";
  if (vendor === "Anomaly") return "OpenCode";
  return vendor;
}

// Shelf life: volatile rows unverified for longer than this many days are hidden.
export const SHELF = { models: 3, products: 15, cheatsheets: 15, equivalents: 15 };

// Whole days since a YYYY-MM-DD date (large if missing or unparseable).
export function ageDays(d: string): number {
  if (!d || d.length < 10) return 9999;
  const t = Date.parse(d.slice(0, 10) + "T00:00:00Z");
  if (!(t > 0)) return 9999;
  return Math.floor((Date.now() - t) / 86400000);
}

// True while a row is within its shelf life (never-verified rows age from creation).
export function live(verifiedOn: string, createdAt: string, days: number): boolean {
  return ageDays(verifiedOn !== "" ? verifiedOn : createdAt) <= days;
}

const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Latest YYYY-MM-DD among the given dates, formatted "Dec 14, 2026" ("" if none).
export function asOf(dates: string[]): string {
  let best = "";
  for (const d of dates) if (d && d.length >= 10 && d > best) best = d;
  if (best === "") return "";
  return MON[Number(best.slice(5, 7)) - 1] + " " + String(Number(best.slice(8, 10))) + ", " + best.slice(0, 4);
}

export function NewBadge({ on }: { on: number }) {
  return on ? <span class="newb" title="changed in the last 7 days">new</span> : <span></span>;
}

// Anchor for a model's row on /models ("Kimi K3.1 Pro" -> "kimi-k3-1-pro"); public/graph/build.js makes the same one.
export function modelAnchor(name: string): string {
  const ok = "abcdefghijklmnopqrstuvwxyz0123456789";
  let out = "";
  for (const ch of name.toLowerCase().split("")) {
    if (ok.indexOf(ch) >= 0) out = out + ch;
    else if (out !== "" && out.slice(-1) !== "-") out = out + "-";
  }
  return out.slice(-1) === "-" ? out.slice(0, -1) : out;
}

// Second-level views inside a tab (products · cheat sheets, terms · concepts, news · timeline).
export function SubNav({ items, on }: { items: { href: string; label: string }[]; on: string }) {
  return (
    <nav class="subnav" aria-label="View">
      {items.map((x) => (
        <a href={x.href} class={x.label === on ? "on" : ""}>{x.label}</a>
      ))}
    </nav>
  );
}

export const SUB_MAP = [{ href: "/", label: "overview" }, { href: "/connections", label: "relationship diagram" }];
export const SUB_PRODUCTS = [{ href: "/products", label: "products" }, { href: "/cheatsheets", label: "cheat sheets" }];
export const SUB_GLOSSARY = [{ href: "/glossary", label: "terms" }, { href: "/concepts", label: "concepts" }];
export const SUB_NEWS = [{ href: "/news", label: "news" }, { href: "/timeline", label: "timeline" }];

export function Shell({ tab, q, children }: { tab: string; q: string; children: JSX.Element }) {
  return (
    <div class="wrap">
      <a class="hostedon" href="https://spacefast.com/" rel="noopener" aria-label="Spacefast: Home for what your AI makes. Make it with Spacefast.">
        <picture>
          <source media="(max-width: 760px)" srcset="/img/hosted-on-spacefast.png" width="320" height="100" />
          <img src="/img/hosted-on-spacefast-wide.png" alt="Spacefast: Home for what your AI makes. Make it with Spacefast." width="728" height="90" fetchpriority="high" />
        </picture>
      </a>
      <header class="top">
        <a class="brand" href="/"><img src="/favicon.svg" alt="" width="28" height="28" /><b class="wm">my-ai-<span>wiki</span></b></a>
        <nav class="tabs" aria-label="Sections">
          <a href="/" class={tab === "map" ? "on" : ""}><span class="tlong">10,000 ft view</span><span class="tshort">map</span></a>
          <a href="/models" class={tab === "models" ? "on" : ""}>models</a>
          <a href="/products" class={tab === "products" ? "on" : ""}>products</a>
          <a href="/glossary" class={tab === "glossary" ? "on" : ""}>glossary</a>
          <a href="/news" class={tab === "news" ? "on" : ""}>news</a>
          <a href="/links" class={tab === "links" ? "on" : ""}>links</a>
        </nav>
        <label class="sbtn" for="site-search" aria-label="Search the wiki"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"></circle><path d="M15.5 15.5 21 21" stroke="currentColor" stroke-width="2" stroke-linecap="round"></path></svg></label>
        <form class="search" action="/find" method="get" role="search">
          <SiteSearch q={q} />
        </form>
        <ThemeToggle />
      </header>
      {children}
      <footer class="foot"><a href="https://chadworthman.com" rel="me">Chad</a>'s personal ai wiki · <span class="disclaimer">written by Claude Code from a daily scan of the AI landscape, so it changes often and isn't independently verified</span> · hosted on <a href="https://spacefast.com/" rel="noopener">space.fast</a> · <a href="/feed.xml">rss</a> · <a href="/sitemap">sitemap</a></footer>
    </div>
  );
}
