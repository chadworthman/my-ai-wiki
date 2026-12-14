#!/usr/bin/env node
// Seed the my-ai-wiki database. Usage: node tools/seed/load.mjs [table ...]
// Inserts only rows whose unique key isn't already present, so it's safe to rerun.
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { SEED_TERMS, SEED_MODELS } from "./seed.ts";
import { CONCEPTS, LINKS } from "./content.mjs";
import { EXTRA_TERMS, ALTERNATIVES, COMPARES, PRODUCTS } from "./extra.mjs";

const SPACE = "spc_48f38dda5fbb4cbc8a96c8c89b274c91";
const now = new Date().toISOString();
const today = now.slice(0, 10);
const dir = mkdtempSync(join(tmpdir(), "wiki-seed-"));

function sf(args) {
  return JSON.parse(execFileSync("sf", [...args, "--space", SPACE, "--json"], { encoding: "utf8", maxBuffer: 64 << 20 }));
}

function existing(table, key) {
  const seen = new Set();
  let cursor;
  do {
    const args = ["db", "rows", "list", table, "--limit", "100"];
    if (cursor) args.push("--cursor", cursor);
    const res = sf(args);
    const rows = res.data?.rows ?? res.data ?? [];
    for (const r of rows) if (!r.deletedAt) seen.add(r[key]);
    cursor = res.data?.nextCursor ?? res.pagination?.nextCursor ?? null;
  } while (cursor);
  return seen;
}

function add(table, key, rows) {
  const seen = existing(table, key);
  const fresh = rows.filter((r) => !seen.has(r[key])).map((r) => ({ ...r, createdAt: now, updatedAt: now }));
  for (let i = 0; i < fresh.length; i += 50) {
    const file = join(dir, `${table}-${i}.json`);
    writeFileSync(file, JSON.stringify(fresh.slice(i, i + 50)));
    sf(["db", "rows", "add", table, "--data", "@" + file]);
  }
  console.log(`${table}: +${fresh.length} (had ${seen.size})`);
}

// `level` was dropped from the schema; strip it from the seed rows
const terms = [...SEED_TERMS, ...EXTRA_TERMS].map(({ level, ...t }) => ({ ...t, alternatives: ALTERNATIVES[t.slug] ?? null }));
const models = SEED_MODELS.map((m) => ({ ...m, updatedOn: "2026-06-01" }));

const plan = {
  wp_sp_terms: () => add("wp_sp_terms", "slug", terms),
  wp_sp_concepts: () => add("wp_sp_concepts", "slug", CONCEPTS),
  wp_sp_links: () => add("wp_sp_links", "url", LINKS),
  wp_sp_compares: () => add("wp_sp_compares", "slug", COMPARES),
  wp_sp_products: () => add("wp_sp_products", "slug", PRODUCTS),
  wp_sp_models: () => add("wp_sp_models", "name", models),
};

const only = process.argv.slice(2);
for (const [table, run] of Object.entries(plan)) if (!only.length || only.includes(table)) run();
console.log("done", today);
