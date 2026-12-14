import "../app.css";
import { ThemeToggle } from "./ThemeToggle";
import { SiteSearch } from "./SiteSearch";

export type Ref = { term: string; slug: string };
export type Seg = { text: string; slug: string };

const WORD = "abcdefghijklmnopqrstuvwxyz0123456789";

// Split text into plain and linked segments: the first mention of each other
// glossary term becomes a link. Longest match wins; a trailing "s" is allowed.
export function linkify(text: string, refs: Ref[], self: string): Seg[] {
  const out: Seg[] = [];
  const used: string[] = [];
  const lower = text.toLowerCase();
  let buf = "";
  let i = 0;
  while (i < text.length) {
    let hit = "";
    let hitLen = 0;
    const prev = i > 0 ? lower.charAt(i - 1) : " ";
    if (WORD.indexOf(prev) < 0) {
      for (const r of refs) {
        if (r.slug === self || used.indexOf(r.slug) >= 0) continue;
        const t = r.term.toLowerCase();
        if (t.length <= hitLen) continue;
        if (lower.slice(i, i + t.length) !== t) continue;
        let end = i + t.length;
        if (lower.charAt(end) === "s") end = end + 1;
        const next = end < lower.length ? lower.charAt(end) : " ";
        if (WORD.indexOf(next) >= 0) continue;
        hit = r.slug;
        hitLen = end - i;
      }
    }
    if (hit !== "") {
      if (buf !== "") out.push({ text: buf, slug: "" });
      out.push({ text: text.slice(i, i + hitLen), slug: hit });
      used.push(hit);
      buf = "";
      i = i + hitLen;
    } else {
      buf = buf + text.charAt(i);
      i = i + 1;
    }
  }
  if (buf !== "") out.push({ text: buf, slug: "" });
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

export function NewBadge({ on }: { on: number }) {
  return on ? <span class="newb" title="changed in the last 7 days">new</span> : <span></span>;
}

export function Shell({ tab, q, children }: { tab: string; q: string; children: JSX.Element }) {
  return (
    <div class="wrap">
      <header class="top">
        <a class="brand" href="/"><img src="/favicon.svg" alt="" width="28" height="28" /><b class="wm">my-ai-<span>wiki</span></b></a>
        <nav class="tabs" aria-label="Sections">
          <a href="/" class={tab === "map" ? "on" : ""}>map</a>
          <a href="/glossary" class={tab === "glossary" ? "on" : ""}>glossary</a>
          <a href="/concepts" class={tab === "concepts" ? "on" : ""}>concepts</a>
          <a href="/models" class={tab === "models" ? "on" : ""}>models</a>
          <a href="/products" class={tab === "products" ? "on" : ""}>products</a>
          <a href="/cheatsheets" class={tab === "cheatsheets" ? "on" : ""}>cheat sheets</a>
          <a href="/news" class={tab === "news" ? "on" : ""}>news</a>
          <a href="/timeline" class={tab === "timeline" ? "on" : ""}>timeline</a>
          <a href="/links" class={tab === "links" ? "on" : ""}>links</a>
          <a href="/favs" class={tab === "favs" ? "on" : ""}>★ favs</a>
        </nav>
        <form class="search" action="/find" method="get" role="search">
          <SiteSearch q={q} />
        </form>
        <ThemeToggle />
      </header>
      {children}
      <footer class="foot"><a href="https://chadworthman.com" rel="me">Chad</a>'s personal ai wiki · <span class="disclaimer">all content is AI-generated and not necessarily verified</span></footer>
    </div>
  );
}
