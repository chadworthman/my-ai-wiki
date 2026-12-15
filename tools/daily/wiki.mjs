#!/usr/bin/env node
// Small CLI over the my-ai-wiki database (via `sf db rows`), used by the daily job
// and handy by hand.
//
//   node wiki.mjs list <table> [col=value ...]     rows as JSON (meta columns dropped)
//   node wiki.mjs add <table> <file.json>          insert an array of rows
//   node wiki.mjs update <table> <file.json> [--quiet]   array of {id, ...changes}; --quiet = backfill, no "new" badge
//   node wiki.mjs delete <table> <id> [id ...]
//   node wiki.mjs age                              re-bucket stories by date, cap bucket sizes,
//                                                  and clear "new" flags older than 7 days
//   node wiki.mjs due [N]                          the N rows most overdue for fact-checking (default 40)
//   node wiki.mjs verify <table> <id> [id ...]     mark rows checked today without marking them new
//   node wiki.mjs links                            HTTP-check every URL on the site; prints failures
//   node wiki.mjs refs "<name>"                    every row/field in every table that mentions the name
//   node wiki.mjs repos                            refresh GitHub star counts on repo links; flag archived/moved repos
//   node wiki.mjs log "<summary>"                  record a check in the log
//
// Content changes made through add/update are stamped changedOn=today, fresh=1
// (shown as a "new" badge for 7 days) and verifiedOn=today. Updates that only touch
// bookkeeping fields (verifiedOn, sort, bucket, score) don't count as changes.
//
// Tables: terms concepts models checks links stories compares products surfaces features
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const SPACE = "spc_48f38dda5fbb4cbc8a96c8c89b274c91";
const TABLES = ["terms", "concepts", "models", "checks", "links", "stories", "compares", "products", "surfaces", "features", "events", "quadrant", "equivalents", "essentials"];
const META = new Set(["author", "createdAt", "updatedAt", "deletedAt", "deletedBy", "deletedGroup", "_live"]);
const CAPS = { day: 8, week: 12, month: 15 };
// Tables that carry verifiedOn/changedOn/fresh, with re-check intervals in days.
const AUDIT = { events: 90, models: 1, products: 5, surfaces: 5, features: 5, equivalents: 5, essentials: 7, links: 30, compares: 60, concepts: 60, terms: 60 };
const QUIET = new Set(["id", "verifiedOn", "changedOn", "fresh", "sort", "bucket", "score", "icon", "image"]);
const today = () => now().slice(0, 10);
const daysAgo = (d) => Math.round((Date.parse(today()) - Date.parse(d)) / 86400000);
const now = () => new Date().toISOString();
const dir = mkdtempSync(join(tmpdir(), "wiki-"));

function table(name) {
  if (!TABLES.includes(name)) throw new Error(`unknown table ${name}; use one of ${TABLES.join(", ")}`);
  return "wp_sp_" + name;
}

function sf(args) {
  const out = execFileSync("sf", [...args, "--space", SPACE, "--json"], { encoding: "utf8", maxBuffer: 64 << 20 });
  return JSON.parse(out);
}

function list(name, where = []) {
  const rows = [];
  let cursor = null;
  do {
    const args = ["db", "rows", "list", table(name), "--limit", "100"];
    for (const w of where) args.push("--where", w);
    if (cursor) args.push("--cursor", cursor);
    const res = sf(args);
    for (const r of res.data.rows) {
      if (r.deletedAt) continue;
      const clean = {};
      for (const [k, v] of Object.entries(r)) if (!META.has(k)) clean[k] = v;
      rows.push(clean);
    }
    cursor = res.pagination?.hasMore ? res.pagination.nextCursor : null;
  } while (cursor);
  return rows;
}

function add(name, rows) {
  const track = name in AUDIT ? { changedOn: today(), fresh: 1, verifiedOn: today() } : {};
  const stamped = rows.map((r) => ({ ...r, ...track, createdAt: now(), updatedAt: now() }));
  for (let i = 0; i < stamped.length; i += 50) {
    const f = join(dir, `add-${i}.json`);
    writeFileSync(f, JSON.stringify(stamped.slice(i, i + 50)));
    sf(["db", "rows", "add", table(name), "--data", "@" + f]);
  }
  return stamped.length;
}

function update(name, changes, quiet = false) {
  const batch = changes.map(({ id, ...set }) => {
    const content = Object.keys(set).some((k) => !QUIET.has(k));
    const track = name in AUDIT && content && !quiet ? { changedOn: today(), fresh: 1, verifiedOn: today() } : {};
    return { key: { id }, set: { ...set, ...track, updatedAt: now() } };
  });
  for (let i = 0; i < batch.length; i += 50) {
    const f = join(dir, `upd-${i}.json`);
    writeFileSync(f, JSON.stringify(batch.slice(i, i + 50)));
    sf(["db", "rows", "update", table(name), "--data", "@" + f]);
  }
  return batch.length;
}

function del(name, ids) {
  for (let i = 0; i < ids.length; i += 50) {
    const f = join(dir, `del-${i}.json`);
    writeFileSync(f, JSON.stringify(ids.slice(i, i + 50).map((id) => ({ id: Number(id) }))));
    sf(["db", "rows", "delete", table(name), "--data", "@" + f, "--yes"]);
  }
  return ids.length;
}

// day: <= 2 days old, week: <= 7, month: <= 30, else archive. Within each bucket keep
// the top CAPS[bucket] by score; overflow drops to the next bucket down.
function age() {
  const stories = list("stories");
  const today = Date.parse(now().slice(0, 10));
  const want = {};
  const order = ["day", "week", "month", "archive"];
  const byBucket = { day: [], week: [], month: [], archive: [] };
  for (const s of stories) {
    const days = Math.round((today - Date.parse(s.storyDate)) / 86400000);
    const b = days <= 2 ? "day" : days <= 7 ? "week" : days <= 30 ? "month" : "archive";
    byBucket[b].push(s);
  }
  for (let i = 0; i < 3; i++) {
    const b = order[i];
    byBucket[b].sort((x, y) => y.score - x.score || y.storyDate.localeCompare(x.storyDate));
    const overflow = byBucket[b].splice(CAPS[b]);
    byBucket[order[i + 1]].push(...overflow);
  }
  for (const b of order) for (const s of byBucket[b]) if (s.bucket !== b) want[s.id] = b;
  const changes = Object.entries(want).map(([id, bucket]) => ({ id: Number(id), bucket }));
  if (changes.length) update("stories", changes);
  const counts = Object.fromEntries(order.map((b) => [b, byBucket[b].length]));
  // expire "new" badges after 7 days
  const expired = {};
  for (const t of Object.keys(AUDIT)) {
    const stale = list(t, ["fresh=1"]).filter((r) => !r.changedOn || daysAgo(r.changedOn) >= 7);
    if (stale.length) update(t, stale.map((r) => ({ id: r.id, fresh: 0 })), true);
    expired[t] = stale.length;
  }
  return { moved: changes.length, counts, expiredNew: expired };
}

// Rows most overdue for a fact-check: never verified first, then oldest, volatile tables first.
function due(n) {
  const rows = [];
  for (const [t, every] of Object.entries(AUDIT)) {
    for (const r of list(t)) {
      if (r.status === "legacy") continue;
      const age = r.verifiedOn ? daysAgo(r.verifiedOn) : 9999;
      if (age >= every) rows.push({ table: t, overdue: age - every, every, row: r });
    }
  }
  rows.sort((a, b) => b.overdue - a.overdue || a.every - b.every);
  return { totalDue: rows.length, batch: rows.slice(0, n).map((x) => ({ table: x.table, ...x.row })) };
}

function verify(name, ids) {
  return update(name, ids.map((id) => ({ id: Number(id), verifiedOn: today() })), true);
}

// HTTP-check every URL. 401/403/429 usually mean bot blocking, reported separately.
async function links() {
  const fields = { links: ["url"], models: ["url", "ollama"], products: ["url"], surfaces: ["url"], features: ["url"], stories: ["url"], events: ["url"] };
  const targets = [];
  for (const [t, fs] of Object.entries(fields)) for (const r of list(t)) for (const f of fs) if (r[f]) targets.push({ table: t, id: r.id, field: f, url: r[f] });
  const broken = [], blocked = [];
  const check = async (x) => {
    try {
      const res = await fetch(x.url, { method: "GET", redirect: "follow", signal: AbortSignal.timeout(15000), headers: { "user-agent": "Mozilla/5.0 (Macintosh) my-ai-wiki link check" } });
      if ([401, 403, 429].includes(res.status)) blocked.push({ ...x, status: res.status });
      else if (!res.ok) broken.push({ ...x, status: res.status });
    } catch (e) {
      broken.push({ ...x, status: String(e.cause?.code || e.name) });
    }
  };
  for (let i = 0; i < targets.length; i += 12) await Promise.all(targets.slice(i, i + 12).map(check));
  return { checked: targets.length, broken, blocked };
}

// Refresh "Nk stars on GitHub." in repo link notes; report archived or renamed repos.
async function repos() {
  const rows = list("links").filter((l) => /^https:\/\/github\.com\/[^/]+\/[^/]+/.test(l.url));
  const changes = [], archived = [], moved = [], failed = [];
  const fmt = (n) => (n >= 1000 ? Math.round(n / 1000) + "k" : String(n));
  for (const l of rows) {
    const repo = l.url.replace("https://github.com/", "").split("/").slice(0, 2).join("/");
    try {
      const res = await fetch("https://api.github.com/repos/" + repo, { headers: { "user-agent": "my-ai-wiki", accept: "application/vnd.github+json" }, signal: AbortSignal.timeout(15000) });
      if (!res.ok) { failed.push({ id: l.id, repo, status: res.status }); continue; }
      const d = await res.json();
      if (d.archived) archived.push({ id: l.id, repo });
      if (d.full_name.toLowerCase() !== repo.toLowerCase()) moved.push({ id: l.id, from: repo, to: d.full_name });
      const note = (l.note || "").replace(/ ?\d+k? stars on GitHub\.$/, "").trim();
      const next = (note ? note + " " : "") + fmt(d.stargazers_count) + " stars on GitHub.";
      if (next !== l.note) changes.push({ id: l.id, note: next });
    } catch (e) { failed.push({ id: l.id, repo, status: String(e.name) }); }
  }
  if (changes.length) update("links", changes, true);
  return { checked: rows.length, starCountsUpdated: changes.length, archived, moved, failed };
}

// Find every mention of a name across all tables (for renames, new generations, retirements).
function refs(name) {
  const needle = name.toLowerCase();
  const hitsOut = [];
  for (const t of TABLES) {
    for (const r of list(t)) {
      for (const [k, v] of Object.entries(r)) {
        if (typeof v !== "string" || k === "slug") continue;
        const i = v.toLowerCase().indexOf(needle);
        if (i < 0) continue;
        hitsOut.push({ table: t, id: r.id, field: k, label: r.name || r.term || r.title || r.slug || "", text: v.slice(Math.max(0, i - 40), i + needle.length + 40) });
      }
    }
  }
  return { name, count: hitsOut.length, hits: hitsOut };
}

const [cmd, ...rest] = process.argv.slice(2);
const readJson = (f) => JSON.parse(readFileSync(f, "utf8"));
let out;
switch (cmd) {
  case "list": out = list(rest[0], rest.slice(1)); break;
  case "add": out = { added: add(rest[0], readJson(rest[1])) }; break;
  case "update": out = { updated: update(rest[0], readJson(rest[1]), rest.includes("--quiet")) }; break;
  case "delete": out = { deleted: del(rest[0], rest.slice(1)) }; break;
  case "age": out = age(); break;
  case "due": out = due(Number(rest[0]) || 40); break;
  case "verify": out = { verified: verify(rest[0], rest.slice(1)) }; break;
  case "links": out = await links(); break;
  case "repos": out = await repos(); break;
  case "refs": out = refs(rest.join(" ")); break;
  case "log": out = { logged: add("checks", [{ checkedOn: now().slice(0, 10), summary: rest.join(" ").slice(0, 1000) }]) }; break;
  default:
    console.error("usage: wiki.mjs list|add|update|delete|age|log …  (see header)");
    process.exit(2);
}
console.log(JSON.stringify(out, null, 1));
