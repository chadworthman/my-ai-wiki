// Builds the connections graph from the wiki's rows (/graph-data.json): nodes, and the links between them.
// Links are kept few and specific: anything nearly every item would share is dropped.
function buildGraph(D) {
  const T = D.terms, C = D.concepts, CMP = D.compares, M = D.models, P = D.products;
  const nodes = [], edges = [], idx = {};
  const add = (id, type, label, extra) => { if (idx[id]) return idx[id]; const n = { id, type, label, ...extra }; nodes.push(n); idx[id] = n; return n; };
  const seen = new Set();
  const link = (a, b, kind) => { if (!idx[a] || !idx[b]) return; a = idx[a].id; b = idx[b].id; if (a === b) return; const k = [a, b].sort().join("|"); if (seen.has(k)) return; seen.add(k); edges.push({ s: a, t: b, k: kind }); };
  const co = (m) => { let x = m.split(" (")[0].split(";")[0].trim(); const al = { "Mistral AI": "Mistral", "Microsoft AI": "Microsoft", "GitHub": "Microsoft", "AWS": "Amazon", "Moonshot AI": "Moonshot", "SpaceX": "xAI", "Manus AI": "Manus", "CrewAI Inc.": "CrewAI", "Cline Bot Inc.": "Cline" }; if (/^(xAI|SpaceX)/.test(m)) x = "xAI"; if (/^OpenAI/.test(m)) x = "OpenAI"; return al[x] || x; };
  for (const t of T) add("t:" + t.slug, "term", t.term, { cat: t.category, sum: t.short, href: "/t/" + t.slug });
  // a concept that is the long-form article for a glossary term (Mixture of experts for MoE) joins that term's dot
  const tslugs = new Set(T.map(t => t.slug)), PAIR = { "diffusion-explained": "diffusion-model", "tokenization-explained": "tokenizer" };
  const pairOf = c => {
    if (PAIR[c.slug] && tslugs.has(PAIR[c.slug])) return PAIR[c.slug];
    const k = c.slug.replace(/^(the-|how-)/, "").replace(/-(explained|pipeline|architecture|adapters|alignment|systems|budget|serving|search)$/, "");
    for (const v of [k, k.replace(/s$/, ""), k + "s"]) if (tslugs.has(v)) return v;
    const t = T.find(t => (t.short || "").toLowerCase().startsWith(c.title.toLowerCase().replace(/^the /, "")));
    return t ? t.slug : null;
  };
  for (const c of C) {
    const t = pairOf(c);
    if (t) { const n = idx["t:" + t]; n.article = "/c/" + c.slug; n.articleTitle = c.title; idx["c:" + c.slug] = n; }
    else add("c:" + c.slug, "concept", c.title, { sum: c.summary, href: "/c/" + c.slug });
  }
  for (const p of P) add("p:" + p.slug, "product", p.name.split(" (")[0], { sum: p.what, href: "/p/" + p.slug, maker: p.maker, icon: p.icon });
  for (const m of M) add("m:" + m.name, "model", m.name, { sum: m.bestFor + ". " + (m.strengths || ""), href: "/models#" + m.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), maker: m.maker, icon: m.icon });
  // companies: hubs only when they own 2+ things here
  const own = {}; for (const n of nodes) if (n.maker) (own[co(n.maker)] = own[co(n.maker)] || []).push(n);
  for (const [k, list] of Object.entries(own)) { for (const n of list) n.co = list.length >= 2 ? k : "Others"; } for (const n of nodes) if ((n.type === "product" || n.type === "model") && !n.co) n.co = "Others";
  for (const [k, list] of Object.entries(own)) if (list.length >= 2) { add("o:" + k, "company", k, { co: k, sum: list.length + " products and models on the wiki", icon: (list.find(x => x.icon) || {}).icon }); for (const n of list) link("o:" + k, n.id, "makes"); }
  // explicit relations
  for (const t of T) for (const s of (t.seeAlso || "").split(",").map(x => x.trim()).filter(Boolean)) link("t:" + t.slug, "t:" + s, "see also");
  for (const c of CMP) link("t:" + c.aSlug, "t:" + c.bSlug, "compared");
  for (const c of C) for (const s of (c.terms || "").split(",").map(x => x.trim()).filter(Boolean)) link("c:" + c.slug, "t:" + s, "explains");
  for (const m of M) { if (m.kind === "open") link("m:" + m.name, "t:open-weights", "is"); if (m.kind === "closed") link("m:" + m.name, "t:closed-model", "is"); if (m.frontier === 1) link("m:" + m.name, "t:frontier-model", "is"); }
  // items naming each other: full name, or a distinctive short name ("Claude Mythos 5.2" -> "Mythos")
  const GENERIC = new Set(["pro", "flash", "max", "mini", "large", "medium", "small", "lite", "nano", "ultra", "turbo", "plus", "code", "chat", "app", "studio", "cli", "agent", "open", "deep", "research", "voice", "image", "video", "search", "labs", "cloud", "desktop", "web", "assistant", "copilot"]);
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const items = [];
  for (const m of M) items.push({ id: "m:" + m.name, name: m.name });
  for (const p of P) items.push({ id: "p:" + p.slug, name: p.name.split(" (")[0] });
  for (const it of items) {
    const names = [it.name];
    const w = it.name.split(/\s+/).filter(x => !/\d/.test(x));
    if (w.length >= 2) { const k = w[w.length - 1]; if (k.length >= 4 && !GENERIC.has(k.toLowerCase()) && /^[A-Z]/.test(k)) names.push(k); }
    // a one-word brand ("Claude", "Grok") must not match the start of a longer name ("Claude Mythos", "Grok 4.7")
    const brand = it.name.indexOf(" ") < 0 && items.some(o => o !== it && o.name.startsWith(it.name + " "));
    it.re = new RegExp("(^|[^A-Za-z0-9])(" + names.map(esc).join("|") + ")(?![A-Za-z0-9])" + (brand ? "(?!\\s+[A-Z0-9])" : ""));
  }
  const named = text => items.filter(it => it.re.test(text || "")).map(it => it.id);
  // items naming each other; a name dropped by more than 6 items (Claude Code, ChatGPT) is a passing reference, not a relation
  const nm = [];
  for (const m of M) for (const x of named([m.strengths, m.bestFor, m.weaknesses].join(" "))) nm.push(["m:" + m.name, x]);
  for (const p of P) for (const x of named([p.what, p.why, p.workflows].join(" "))) nm.push(["p:" + p.slug, x]);
  const nby = {}; for (const [, x] of nm) nby[x] = (nby[x] || 0) + 1;
  for (const [a, x] of nm) if (nby[x] <= 6) link(a, x, "names");
  // topics: every model and product gets the terms and concepts for what it is, so similar things link alike
  const KIND = {
    "coding agent": "t:agentic-loop t:agent-harness c:agentic-loop",
    "always-on agent": "t:always-on-agent t:memory",
    "assistant": "t:llm t:multimodal",
    "app builder": "t:vibe-coding",
    "agent framework": "t:multi-agent c:multi-agent-systems",
    "automation": "t:workflow",
    "local models": "c:running-models-locally t:quantization",
    "research": "t:agentic-search",
    "search": "t:agentic-search",
    "model gateway": "c:inference-serving",
    "hosting": "t:vibe-coding",
    "audio & voice": "c:voice-agents",
    "image": "t:diffusion-model",
    "video": "t:diffusion-model",
  };
  const topic = (id, list) => { for (const x of list.split(" ").filter(Boolean)) link(id, x, "about"); };
  for (const p of P) {
    const id = "p:" + p.slug, txt = [p.maker, p.what, p.why, p.workflows].join(" ");
    topic(id, KIND[p.kind] || "");
    const cue = [[/self-host|local model|offline/i, "c:running-models-locally"], [/memory|remembers/i, "t:memory"], [/\bskills?\b/i, "t:skill"],
      [/computer use|clicks/i, "t:computer-use"], [/multi-agent|team of agents|parallel agents|subagent/i, "t:multi-agent"], [/prompt injection/i, "t:prompt-injection"]];
    for (const [re, list] of cue) if (re.test(txt)) topic(id, list);
  }
  for (const m of M) {
    const id = "m:" + m.name, txt = [m.strengths, m.weaknesses, m.bestFor, m.fit].join(" ").toLowerCase();
    if (/reason|thinking|math/.test(txt)) topic(id, "t:reasoning-model");
    if (/\bmoe\b|mixture/.test(txt)) topic(id, "t:moe c:mixture-of-experts");
    if (/vision|image|video|audio|multimodal/.test(txt)) topic(id, "t:multimodal");
    if (/small|on-device|edge/.test(txt)) topic(id, "t:slm");
    if (/safety|safeguard|cyber|guardrail/.test(txt)) topic(id, "t:guardrails");
  }
  // rivals: the across-companies chart puts each company's answer to the same job in one row
  {
    const EQ = D.equivalents;
    const rows = {};
    for (const e of EQ) {
      let id = (e.href || "").startsWith("/p/") ? "p:" + e.href.slice(3) : null;
      if (!id || !idx[id]) id = named(e.name)[0] || null;
      if (id) (rows[e.category] = rows[e.category] || new Set()).add(id);
    }
    for (const set of Object.values(rows)) { const ids = [...set]; for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) link(ids[i], ids[j], "rival"); }
  }
  // together on the timeline or in the news: items named in the same event or story
  const EV = D.events, ST = D.stories;
  const onTl = {};
  for (const e of EV) for (const id of new Set(named(e.title + " " + (e.summary || "")))) (onTl[id] = onTl[id] || []).push({ d: e.date, t: e.title });
  for (const n of nodes) if (onTl[n.id]) n.tl = onTl[n.id].sort((a, b) => b.d.localeCompare(a.d)).slice(0, 8);
  for (const e of EV.concat(ST)) { const ids = [...new Set(named(e.title + " " + (e.summary || "")))]; for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) link(ids[i], ids[j], "news"); }
  // a link everything shares says nothing: drop topic links to anything tied to more than 1 in 6 models and products
  {
    const ring = new Set(nodes.filter(n => n.type === "model" || n.type === "product").map(n => n.id));
    const fan = {}; for (const e of edges) if (e.k === "about" || e.k === "is") { const t = ring.has(e.s) ? e.t : e.s; fan[t] = (fan[t] || 0) + 1; }
    const crowd = new Set(Object.keys(fan).filter(k => fan[k] > ring.size / 6).concat(["t:closed-model", "t:open-weights"]));  // every model is one or the other
    for (let i = edges.length - 1; i >= 0; i--) { const e = edges[i]; if ((e.k === "about" || e.k === "is") && (crowd.has(e.s) || crowd.has(e.t))) edges.splice(i, 1); }
  }
  // split the single-item makers ("Others") by what they do
  const OG = { "coding agent": "coding & app building", "app builder": "coding & app building", "hosting": "coding & app building", image: "image & video", video: "image & video",
    "audio & voice": "voice, music & language", assistant: "voice, music & language", "always-on agent": "agents & automation", automation: "agents & automation", "agent framework": "agents & automation",
    "local models": "open models & local", "model gateway": "open models & local" };
  const pk = {}; for (const p of P) pk["p:" + p.slug] = p.kind;
  for (const n of nodes) if (n.co === "Others") n.co = "Others: " + (n.type === "model" ? "open models & local" : OG[pk[n.id]] || "agents & automation");
  // concepts sit on the inner ring in the category most of their terms share
  const tcat = {}; for (const t of T) tcat["t:" + t.slug] = t.category;
  for (const c of C) { const k = {}; for (const s of (c.terms || "").split(",").map(x => x.trim()).filter(Boolean)) { const g = tcat["t:" + s]; if (g) k[g] = (k[g] || 0) + 1; } if (idx["c:" + c.slug].type === "concept") idx["c:" + c.slug].cat = Object.keys(k).sort((a, b) => k[b] - k[a])[0] || "models"; }
  const deg = {}; for (const e of edges) { deg[e.s] = (deg[e.s] || 0) + 1; deg[e.t] = (deg[e.t] || 0) + 1; }
  return { nodes: nodes.filter(n => deg[n.id]).map(n => ({ ...n, deg: deg[n.id] })), edges };
}
