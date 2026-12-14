#!/usr/bin/env node
// Download logos and preview images for rows that don't have them yet, self-host them
// under public/, and point the rows at them. Prints {newFiles} so callers know to republish.
//   node tools/media/fetch.mjs [--all]
import { execFileSync } from "node:child_process";
import { existsSync, statSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const WIKI = join(ROOT, "tools", "daily", "wiki.mjs");
const PUB = join(ROOT, "public");
const TMP = join(ROOT, "tools", "daily", "tmp");
mkdirSync(TMP, { recursive: true });
const ALL = process.argv.includes("--all");
const UA = { "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36" };
let newFiles = 0;

const wiki = (...a) => JSON.parse(execFileSync("node", [WIKI, ...a], { encoding: "utf8", maxBuffer: 64 << 20 }));
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };
const slugify = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
const MAKER = { Anthropic: "anthropic.com", OpenAI: "openai.com", Google: "deepmind.google", xAI: "x.ai", Meta: "meta.com", DeepSeek: "deepseek.com", Alibaba: "qwen.ai", "Moonshot AI": "moonshot.ai", Mistral: "mistral.ai", GitHub: "github.com", Cognition: "cognition.ai", AWS: "kiro.dev", Replit: "replit.com", Lovable: "lovable.dev", StackBlitz: "bolt.new", Vercel: "v0.app", Perplexity: "perplexity.ai", Manus: "manus.im", "Zed Industries": "zed.dev", Anomaly: "opencode.ai", MiniMax: "minimax.io", "Z.ai": "z.ai", NVIDIA: "nvidia.com", Cohere: "cohere.com", Amazon: "aboutamazon.com", Moonshot: "moonshot.ai" };

async function get(url, ms = 15000) {
  const res = await fetch(url, { headers: UA, redirect: "follow", signal: AbortSignal.timeout(ms) });
  if (!res.ok) throw new Error(String(res.status));
  return res;
}

async function save(url, file) {
  const res = await get(url);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 200) throw new Error("tiny");
  writeFileSync(file, buf);
}

// 64px logo for a domain (or GitHub owner avatar). Returns public path or null.
async function logo(domainOrOwner, kind = "domain") {
  if (!domainOrOwner) return null;
  const name = (kind === "gh" ? "gh-" : "") + domainOrOwner.replace(/[^a-z0-9.-]/gi, "_");
  const rel = `/logos/${name}.png`, file = join(PUB, rel);
  if (existsSync(file)) return rel;
  const src = kind === "gh" ? `https://github.com/${domainOrOwner}.png?size=64` : `https://www.google.com/s2/favicons?domain=${domainOrOwner}&sz=64`;
  try {
    const tmp = join(TMP, name + ".img");
    await save(src, tmp);
    execFileSync("sips", ["-s", "format", "png", "-Z", "64", tmp, "--out", file], { stdio: "ignore" });
    rmSync(tmp, { force: true });
    const w = Number(execFileSync("sips", ["-g", "pixelWidth", file], { encoding: "utf8" }).match(/pixelWidth: (\d+)/)[1]);
    if (w < 32) { rmSync(file); return null; } // generic 16px globe = no real icon
    newFiles++;
    return rel;
  } catch { return null; }
}

// og:image of a page, resized to ≤960px wide JPEG. Returns public path or null.
async function preview(pageUrl, key) {
  const rel = `/img/${key}.jpg`, file = join(PUB, rel);
  if (existsSync(file)) return rel;
  try {
    const html = await (await get(pageUrl)).text();
    const m = html.match(/<meta[^>]+(?:property|name)=["'](?:og:image(?::secure_url)?|twitter:image)["'][^>]*content=["']([^"']+)["']/i)
      || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]*(?:property|name)=["'](?:og:image|twitter:image)["']/i);
    if (!m) return null;
    const img = new URL(m[1].replace(/&amp;/g, "&"), pageUrl).href;
    const tmp = join(TMP, key.replace(/\//g, "_") + ".img");
    await save(img, tmp);
    mkdirSync(dirname(file), { recursive: true });
    execFileSync("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "82", "-Z", "960", tmp, "--out", file], { stdio: "ignore" });
    rmSync(tmp, { force: true });
    if (statSync(file).size < 3000) { rmSync(file); return null; }
    newFiles++;
    return rel;
  } catch { return null; }
}

async function pass(table, fn) {
  const rows = wiki("list", table);
  const changes = [];
  for (const r of rows) {
    const set = await fn(r);
    if (set && Object.keys(set).length) changes.push({ id: r.id, ...set });
  }
  if (changes.length) {
    const f = join(TMP, `media-${table}.json`);
    writeFileSync(f, JSON.stringify(changes));
    wiki("update", table, f);
  }
  console.error(`${table}: ${changes.length} rows got media`);
}

await pass("products", async (r) => {
  const set = {};
  if ((ALL || !r.icon) && r.url) { const i = await logo(host(r.url)); if (i && i !== r.icon) set.icon = i; }
  if ((ALL || !r.image) && r.url) { const i = await preview(r.url, `products/${r.slug}`); if (i && i !== r.image) set.image = i; }
  return set;
});
await pass("stories", async (r) => {
  const set = {};
  if (!r.icon && r.url) { const i = await logo(host(r.url)); if (i) set.icon = i; }
  if (!r.image && r.url) { const i = await preview(r.url, `stories/${r.id}`); if (i) set.image = i; }
  return set;
});
await pass("links", async (r) => {
  if (r.icon || !r.url) return null;
  const gh = r.url.match(/^https:\/\/github\.com\/([^/]+)/);
  const i = gh ? await logo(gh[1], "gh") : await logo(host(r.url));
  return i ? { icon: i } : null;
});
await pass("models", async (r) => {
  if (r.icon) return null;
  const d = MAKER[r.maker] || MAKER[Object.keys(MAKER).find((k) => r.maker.startsWith(k))] || (r.url ? host(r.url) : "");
  const i = await logo(d);
  return i ? { icon: i } : null;
});
await pass("surfaces", async (r) => {
  if (r.icon) return null;
  const d = r.url ? host(r.url) : MAKER[r.vendor];
  const i = await logo(d);
  return i ? { icon: i } : null;
});

console.log(JSON.stringify({ newFiles }));
