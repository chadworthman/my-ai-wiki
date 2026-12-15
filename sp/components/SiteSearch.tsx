"use client";

import { useEffect, useState } from "react";

type Item = { t: string; n: string; s: string; b: string; h: string };
type Hit = { t: string; n: string; s: string; h: string; score: number; strong: boolean };

// Instant site-wide search. Loads /search-index.json once (on first focus), ranks in the browser.
export function SiteSearch({ q }: { q: string }) {
  const none: Item[] = [];
  const noHits: Hit[] = [];
  const [items, setItems] = useState(none);
  const [text, setText] = useState(q);
  const [hits, setHits] = useState(noHits);
  const [open, setOpen] = useState(false);
  const [sel, setSel] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (e.key === "/" && tag !== "INPUT" && tag !== "TEXTAREA") {
        e.preventDefault();
        const el = document.getElementById("site-search");
        if (el) (el as HTMLInputElement).focus();
      }
    };
    window.addEventListener("keydown", onKey);
  }, []);

  const load = async (): Promise<Item[]> => {
    if (items.length > 0) return items;
    const res = await window.fetch("/search-index.json");
    const list = (await res.json()) as Item[];
    setItems(list);
    return list;
  };

  const rank = (value: string, list: Item[]) => {
    const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9]+/g, "");
    const words = value.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 0);
    const nq = norm(value);
    if (nq.length < 2) {
      setHits(noHits);
      return;
    }
    const near = (a: string, b: string) => {
      // true if a and b differ by at most one edit (insert, delete or substitute)
      if (Math.abs(a.length - b.length) > 1) return false;
      let i = 0;
      let j = 0;
      let edits = 0;
      while (i < a.length && j < b.length) {
        if (a[i] === b[j]) {
          i++;
          j++;
        } else {
          edits++;
          if (edits > 1) return false;
          if (a.length > b.length) i++;
          else if (b.length > a.length) j++;
          else {
            i++;
            j++;
          }
        }
      }
      return edits + (a.length - i) + (b.length - j) <= 1;
    };
    const out: Hit[] = [];
    for (const it of list) {
      const name = it.n.toLowerCase();
      const nn = norm(it.n);
      let score = 0;
      if (nn === nq) score += 100;
      else if (nn.indexOf(nq) === 0) score += 70;
      else if (nn.indexOf(nq) >= 0) score += 50;
      const nameWords = name.split(/[^a-z0-9]+/);
      const short = it.s.toLowerCase();
      const body = it.b.toLowerCase();
      let all = true;
      let strong = score > 0;  // matched in the name or the one-line summary, not only somewhere in the body
      for (const w of words) {
        let hit = false;
        if (nameWords.some((x) => x.indexOf(w) === 0)) {
          score += 20;
          hit = true;
          strong = true;
        } else if (w.length >= 4 && nameWords.some((x) => near(x, w))) {
          score += 12;
          hit = true;
          strong = true;
        }
        if (short.indexOf(w) >= 0) {
          score += 8;
          hit = true;
          strong = true;
        }
        if (body.indexOf(w) >= 0) {
          score += 3;
          hit = true;
        }
        if (!hit) all = false;
      }
      if (!all && score < 50) continue;
      if (score > 0) {
        // the wiki's own pages outrank outside links: products and models, then terms and concepts, then repos and links
        if (it.t === "product" || it.t === "model") score += 10;
        else if (it.t === "term" || it.t === "concept" || it.t === "compare") score += 5;
        out.push({ t: it.t, n: it.n, s: it.s, h: it.h, score: score, strong: strong });
      }
    }
    // a word that only turns up somewhere in a page's body is noise when better matches exist
    const best = out.some((x) => x.strong) ? out.filter((x) => x.strong) : out;
    best.sort((a, b) => b.score - a.score || a.n.length - b.n.length);
    setHits(best.slice(0, 12));
    setSel("");
  };

  const onInput = async (e: Event) => {
    const v = (e.target as HTMLInputElement).value;
    setText(v);
    setOpen(true);
    const list = await load();
    rank(v, list);
  };

  const go = (h: string) => {
    window.location.href = h;
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const idx = hits.findIndex((x) => x.h === sel);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = hits[Math.min(idx + 1, hits.length - 1)];
      if (next) setSel(next.h);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prev = hits[idx - 1];
      setSel(prev ? prev.h : "");
    } else if (e.key === "Escape") {
      setOpen(false);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (sel !== "") go(sel);
      else if (text.trim() !== "") go("/find?q=" + encodeURIComponent(text.trim()));
    }
  };

  return (
    <div class="ss">
      <input
        id="site-search"
        type="search"
        value={text}
        placeholder="search everything…  /"
        aria-label="Search the wiki"
        autocomplete="off"
        onInput={onInput}
        onFocus={() => {
          setOpen(true);
          load();
        }}
        onBlur={() => window.setTimeout(() => setOpen(false), 180)}
        onKeyDown={onKeyDown}
      />
      <ul class={open && hits.length > 0 ? "ssr open" : "ssr"} role="listbox">
        {hits.map((x) => (
          <li key={x.h + x.n} class={x.h === sel ? "on" : ""}>
            <a href={x.h}>
              <span class="sst">{x.t}</span>
              <span class="ssn">{x.n}</span>
              <span class="sss">{x.s}</span>
            </a>
          </li>
        ))}
        {text.trim() !== "" && (
          <li class="ssall">
            <a href={"/find?q=" + encodeURIComponent(text.trim())}>all results for “{text.trim()}” ↵</a>
          </li>
        )}
      </ul>
    </div>
  );
}
