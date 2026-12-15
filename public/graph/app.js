// The relationship diagram on /connections: a radial network graph with bundled lines.
// Data: /graph-data.json (rows) -> buildGraph() in build.js -> window.GRAPH.
function startGraph() {
  // follow the site's light/dark theme (the page that frames this one sets data-theme="light")
  const THEMES = {
    dark: { text: "#e8e8e6", strong: "#ffffff", inner: "#dfe3e6", concept: "#cdbff5", halo: "rgba(37,40,45,.85)", hole: "rgba(37,40,45,.75)", rim: "rgba(255,255,255,.6)", logoBg: "#f4f4f2", ring: "#e8e8e6" },
    light: { text: "#1f2328", strong: "#000000", inner: "#2b3036", concept: "#5e3596", halo: "rgba(255,255,255,.92)", hole: "rgba(255,255,255,.85)", rim: "rgba(0,0,0,.3)", logoBg: "#ffffff", ring: "#1f2328" },
  };
  let P = THEMES.dark, LIGHT = false;
  const ink = c => { if (!LIGHT || !/^#[0-9a-f]{6}$/i.test(c)) return c; const v = parseInt(c.slice(1), 16), d = x => Math.round(x * .62); return "rgb(" + d(v >> 16 & 255) + "," + d(v >> 8 & 255) + "," + d(v & 255) + ")"; };  // coloured text, darkened on white
  const readTheme = () => { try { return window.parent.document.documentElement.getAttribute("data-theme") === "light"; } catch (e) { return localStorage.getItem("wiki-theme") === "light"; } };
  const applyTheme = () => { LIGHT = readTheme(); P = LIGHT ? THEMES.light : THEMES.dark; if (LIGHT) document.documentElement.setAttribute("data-theme", "light"); else document.documentElement.removeAttribute("data-theme"); };
  applyTheme();
  try { new MutationObserver(applyTheme).observe(window.parent.document.documentElement, { attributes: true, attributeFilter: ["data-theme"] }); } catch (e) {}
  const TYPES = [
    { k: "term", label: "terms", color: "#58c4c6" },
    { k: "concept", label: "concepts", color: "#b9a3f0" },
    { k: "product", label: "products", color: "#f2a65a" },
    { k: "model", label: "models", color: "#8fd694" },
    { k: "company", label: "companies", color: "#f19bc0" },
  ];
  const REL = { rival: "does the same job as", about: "topics", names: "names / named by", news: "in the same news or timeline entry", "see also": "see also", compared: "compared with", explains: "explained by / explains", makes: "made by / makes", is: "is a", mentions: "mentions / mentioned by" };
  const col = Object.fromEntries(TYPES.map(t => [t.k, t.color]));
  const SITE = "";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const { nodes, edges } = window.GRAPH;
  const byId = Object.fromEntries(nodes.map(n => [n.id, n]));
  const nbrs = Object.fromEntries(nodes.map(n => [n.id, []]));
  for (const e of edges) { e.a = byId[e.s]; e.b = byId[e.t]; nbrs[e.s].push({ n: e.b, k: e.k }); nbrs[e.t].push({ n: e.a, k: e.k }); }
  const on = new Set(TYPES.map(t => t.k));

  // layout: terms and concepts fill the middle; companies, their products and models sit around
  // the outside, each company in its own wedge and colour ("Others" = makers with one item here)
  const INNER = new Set(["term", "concept"]);
  const RIN = 470, ROUT = 660;
  const cnt = {}; for (const n of nodes) if (n.co) cnt[n.co] = (cnt[n.co] || 0) + 1;
  const isO = k => k.startsWith("Others");
  const big = Object.keys(cnt).filter(k => !isO(k)).sort((a, b) => cnt[b] - cnt[a]);
  const order = []; big.forEach((k, i) => i % 2 ? order.push(k) : order.unshift(k)); const OGS = Object.keys(cnt).filter(isO).sort(); order.push(...OGS);
  const total = order.reduce((t, k) => t + cnt[k] + 2, 0);
  const PAL = ["#f07f5a", "#5b9cf5", "#7ed67a", "#f2c14e", "#e86fa8", "#4fd1c5", "#c792ea", "#ff9f43", "#9ccc65", "#7f8cff", "#f78fb3", "#e0d36a", "#56c7f0", "#d98c5f"];
  const SECT = {}; let acc = -Math.PI / 2;
  order.forEach((k, i) => { const w = (cnt[k] + 2) / total * Math.PI * 2; SECT[k] = { a0: acc, a1: acc + w, mid: acc + w / 2, color: isO(k) ? ["#8e959e", "#a9b0b8", "#7d848d", "#b8bec5", "#939aa3", "#c4c9cf"][OGS.indexOf(k) % 6] : PAL[(i * 5) % PAL.length] }; acc += w; });
  const LOGO = { Anthropic: "anthropic.com", OpenAI: "openai.com", Google: "gh-google", xAI: "x.ai", Meta: "meta.com", Perplexity: "perplexity.ai", ByteDance: "gh-bytedance", MiniMax: "minimax.io", Alibaba: "qwen.ai", Microsoft: "microsoft.com", Mistral: "mistral.ai", DeepSeek: "deepseek.com", Amazon: "aboutamazon.com", Cohere: "cohere.com" };
  const IMG = {};
  for (const [k, f] of Object.entries(LOGO)) { const im = new Image(); im.src = "/logos/" + f + ".png"; IMG[k] = im; }
  const colOf = n => n.co ? SECT[n.co].color : col[n.type];
  nodes.forEach((n, i) => {
    let ang, r;
    if (n.co) { const S = SECT[n.co]; ang = n.type === "company" ? S.mid : S.a0 + (.15 + Math.random() * .7) * (S.a1 - S.a0); r = n.type === "company" ? ROUT + 120 : ROUT - 40 + Math.random() * 80; }
    else { ang = Math.random() * Math.PI * 2; r = Math.sqrt(Math.random()) * RIN; }
    n.x = Math.cos(ang) * r; n.y = Math.sin(ang) * r; n.vx = 0; n.vy = 0;
    // size by kind first (companies > products > models > concepts and terms), then a little by connections
    const tier = { company: [19, 4], product: [8.5, 1.5], model: [6.5, 1], concept: [4.5, 1], term: [3.5, 1.5] }[n.type];
    n.r = tier[0] + Math.min(1, Math.sqrt(n.deg) / 8) * tier[1];
  });
  // products and models get fixed places: rows of an arc grid inside their company's wedge (models first, then products)
  for (const key of order) {
    const S = SECT[key], list = nodes.filter(n => n.co === key && n.type !== "company").sort((a, b) => (a.type === b.type ? 0 : a.type === "model" ? -1 : 1) || b.deg - a.deg);
    const pad = Math.min(.05, (S.a1 - S.a0) * .12), span = S.a1 - S.a0 - pad * 2;
    let rows = 1; while (Math.ceil(list.length / rows) * 30 > span * (ROUT - 40) && rows < 6) rows++;
    const per = Math.ceil(list.length / rows);
    list.forEach((n, i) => {
      const row = Math.floor(i / per), col = i % per, inRow = Math.min(per, list.length - row * per);
      const a = S.a0 + pad + (inRow === 1 ? span / 2 : col / (inRow - 1) * span);
      const r = ROUT - 60 + (rows === 1 ? 60 : row / (rows - 1) * 120);
      n.x = Math.cos(a) * r; n.y = Math.sin(a) * r; n.fixed = true;
    });
    for (const n of nodes) if (n.type === "company" && n.co === key) { n.x = Math.cos(S.mid) * (ROUT + 120); n.y = Math.sin(S.mid) * (ROUT + 120); n.fixed = true; }
  }

  // terms and concepts: an inner ring, one arc per glossary category (concepts first in each arc)
  const ICATS = ["agents", "prompting", "retrieval", "eval", "models", "training", "infra"];
  const ICOL = { agents: "#f2a65a", prompting: "#e9cf6d", retrieval: "#8fd694", eval: "#f08a8a", models: "#58c4c6", training: "#b9a3f0", infra: "#7fa8f5" };
  const inner = nodes.filter(n => !n.co);
  for (const n of inner) if (ICATS.indexOf(n.cat) < 0) n.cat = "models";
  const ISEC = {}; { const GAP = 3, tot = inner.length + GAP * ICATS.length; let a = -Math.PI / 2 + GAP / 2 / tot * Math.PI * 2;
    for (const c of ICATS) {
      const list = inner.filter(n => n.cat === c).sort((x, y) => (x.type === y.type ? 0 : x.type === "concept" ? -1 : 1) || x.label.localeCompare(y.label));
      const step = Math.PI * 2 / tot, a0 = a;
      list.forEach((n, i) => { const an = a + (i + .5) * step; n.x = Math.cos(an) * RIN; n.y = Math.sin(an) * RIN; n.ang = an; n.fixed = true; });
      a += list.length * step; ISEC[c] = { a0, a1: a, mid: (a0 + a) / 2 }; a += GAP * step;
    } }

  const cv = document.getElementById("c"), ctx = cv.getContext("2d");
  let W = 0, H = 0, dpr = 1, HOMEK = .5;
  const cam = { x: 0, y: 0, k: .5 }, camTo = { x: 0, y: 0, k: .5 };
  // fit on load and whenever the frame changes size, unless the visitor has already zoomed or panned
  function size() {
    const atHome = Math.abs(camTo.k - HOMEK) < 1e-6 && camTo.x === 0 && camTo.y === 0;
    dpr = devicePixelRatio || 1; W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr;
    HOMEK = Math.max(.12, (Math.min(W, H) / 2 - (W < 600 ? 40 : 75)) / (ROUT + 150));
    if (atHome) cam.k = camTo.k = HOMEK;
    if (auto && sel) select(sel, false);
  }
  let auto = false;  // true from the opening focus until the visitor interacts: that view may re-fit itself
  new ResizeObserver(size).observe(cv); size(); cam.k = camTo.k = HOMEK;

  let homeSet = false, ring = new Set(), bundled = true;
  let alpha = 1, sel = null, hover = null, drag = null, pan = null, moved = false, match = null;
  function tick() {
    const vis = nodes.filter(n => on.has(n.type) && !n.fixed);
    for (let i = 0; i < vis.length; i++) {
      const a = vis[i];
      for (let j = i + 1; j < vis.length; j++) {
        const b = vis[j]; let dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy + .01;
        if (d2 > 90000) continue;
        const min = a.r + b.r + 6;
        if (d2 < min * min) { const d = Math.sqrt(d2), push = (min - d) / d * .5; a.x -= dx * push; a.y -= dy * push; b.x += dx * push; b.y += dy * push; }
        const f = 900 * alpha / d2; dx *= f; dy *= f;
        a.vx -= dx; a.vy -= dy; b.vx += dx; b.vy += dy;
      }
    }
    for (const e of edges) {
      if (!on.has(e.a.type) || !on.has(e.b.type)) continue;
      const dx = e.b.x - e.a.x, dy = e.b.y - e.a.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
      const want = e.k === "mentions" ? 90 : 55, s = e.k === "mentions" ? .012 : .03;
      const f = (d - want) / d * s * alpha;
      if (e.a.fixed || e.b.fixed) continue;  // ring items don't pull the middle around
      e.a.vx += dx * f; e.a.vy += dy * f; e.b.vx -= dx * f; e.b.vy -= dy * f;
    }
    for (const n of vis) {
      if (!n.co) { n.vx -= n.x * .0025 * alpha; n.vy -= n.y * .0025 * alpha; }
      if (n === drag) { n.vx = n.vy = 0; continue; }
      n.vx *= .82; n.vy *= .82; n.x += n.vx; n.y += n.vy;
      // keep each node in its region: middle disc, or its company's wedge of the outer ring
      const r = Math.hypot(n.x, n.y) || 1;
      if (!n.co) { if (r > RIN) { const k = 1 - (r - RIN) * .25 / r; n.x *= k; n.y *= k; } continue; }
      const S = SECT[n.co];
      let a = Math.atan2(n.y, n.x); while (a < S.a0 - Math.PI) a += Math.PI * 2; while (a > S.a0 + Math.PI) a -= Math.PI * 2;
      const pad = Math.min(.06, (S.a1 - S.a0) * .15);
      const want = n.type === "company" ? S.mid : Math.min(S.a1 - pad, Math.max(S.a0 + pad, a));
      const rr = n.type === "company" ? ROUT + 120 : Math.min(ROUT + 60, Math.max(ROUT - 60, r));
      const na = a + (want - a), nr = r + (rr - r);
      n.x = Math.cos(na) * nr; n.y = Math.sin(na) * nr;
    }
    alpha = Math.max(alpha * .992, .02);
  }

  const toScreen = (x, y) => [(x - cam.x) * cam.k + W / 2, (y - cam.y) * cam.k + H / 2];
  const toWorld = (sx, sy) => [(sx - W / 2) / cam.k + cam.x, (sy - H / 2) / cam.k + cam.y];

  function draw() {
    const ease = reduce ? 1 : .08;
    cam.x += (camTo.x - cam.x) * ease; cam.y += (camTo.y - cam.y) * ease; cam.k += (camTo.k - cam.k) * ease;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const focus = sel || hover;
    const near = new Set(focus ? [focus.id].concat(nbrs[focus.id].map(x => x.n.id)) : []);
    if (!sel) {
      const [ox, oy] = toScreen(0, 0), k = cam.k;
      ctx.globalAlpha = focus ? .5 : 1;
      for (const key of order) {
        const S = SECT[key];
        const g = .014;
        ctx.fillStyle = S.color + "30"; ctx.strokeStyle = S.color + "b0"; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(ox, oy, (ROUT - 85) * k, S.a0 + g, S.a1 - g); ctx.arc(ox, oy, (ROUT + 150) * k, S.a1 - g, S.a0 + g, true); ctx.closePath(); ctx.fill(); ctx.stroke();
        // a solid band on the rim, with the company's name outside it
        ctx.strokeStyle = S.color; ctx.lineWidth = Math.max(4, 9 * k);
        ctx.beginPath(); ctx.arc(ox, oy, (ROUT + 150) * k, S.a0 + g, S.a1 - g); ctx.stroke();
        const la = S.mid, lr = (ROUT + 150) * k + 16, lx = ox + Math.cos(la) * lr, ly = oy + Math.sin(la) * lr;
        ctx.font = "700 13px -apple-system, sans-serif"; ctx.fillStyle = ink(S.color);
        ctx.textAlign = Math.cos(la) > .3 ? "left" : Math.cos(la) < -.3 ? "right" : "center"; ctx.textBaseline = "middle";
        ctx.fillText(isO(key) ? key.slice(8) : key, lx, ly);
      }
      for (const c of ICATS) {
        const S = ISEC[c]; ctx.strokeStyle = ICOL[c]; ctx.lineWidth = 3; ctx.globalAlpha = focus ? .4 : .8;
        ctx.beginPath(); ctx.arc(ox, oy, (RIN + 14) * k, S.a0 - .01, S.a1 + .01); ctx.stroke();
        const lr = (RIN + 14) * k + 12, lx = ox + Math.cos(S.mid) * lr, ly = oy + Math.sin(S.mid) * lr;
        ctx.font = "600 11.5px -apple-system, sans-serif"; ctx.fillStyle = ink(ICOL[c]); ctx.textBaseline = "middle";
        ctx.textAlign = Math.cos(S.mid) > .3 ? "left" : Math.cos(S.mid) < -.3 ? "right" : "center"; ctx.fillText(c, lx, ly);
      }
      ctx.globalAlpha = 1;
    }
    ctx.lineCap = "round";
    for (const e of edges) {
      if (!on.has(e.a.type) || !on.has(e.b.type)) continue;
      const lit = focus && (e.a === focus || e.b === focus);
      if (focus && !lit) continue;
      const grp = n => n.co || "i:" + n.cat;
      const cross = grp(e.a) !== grp(e.b);
      const innerOnly = !e.a.co && !e.b.co;
      // unbundled: lines between regions stay hidden at rest (hover or pick a dot to see them)
      if (!focus && (cross || innerOnly) && !bundled) continue;
      const [x1, y1] = toScreen(e.a.x, e.a.y), [x2, y2] = toScreen(e.b.x, e.b.y);
      const src = e.a.co ? e.a : e.b.co ? e.b : null;
      ctx.strokeStyle = lit ? colOf(e.a === focus ? e.b : e.a) : src ? colOf(src) : ICOL[e.a.cat];
      ctx.globalAlpha = lit ? .85 : focus ? .5 : !cross && e.a.co ? .4 : innerOnly ? .13 : .1;
      ctx.lineWidth = lit ? 1.6 : 1;
      ctx.beginPath(); ctx.moveTo(x1, y1);
      if (bundled && !sel && (cross || innerOnly)) {
        // hierarchical edge bundling: each end climbs to its group's hub; the path is pulled toward the straight line by BETA
        const at = (ang, r) => [Math.cos(ang) * r, Math.sin(ang) * r];
        const OH = ROUT - 105, IO = RIN + 40, II = RIN - 190;
        const mid = (m1, m2, r, squeeze) => { let d = m2 - m1; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return at(m1 + d / 2, r * (1 - Math.abs(d) / Math.PI * squeeze)); };
        const pts = [[e.a.x, e.a.y]], A = e.a, B = e.b;
        if (A.co && B.co) pts.push(at(SECT[A.co].mid, OH), mid(SECT[A.co].mid, SECT[B.co].mid, OH, .3), at(SECT[B.co].mid, OH));
        else if (A.co || B.co) { const o = A.co ? A : B, i = A.co ? B : A; const p = [at(SECT[o.co].mid, OH), at(ISEC[i.cat].mid, IO)]; pts.push(...(A.co ? p : p.reverse())); }
        else if (A.cat === B.cat) pts.push(at(ISEC[A.cat].mid, II));
        else pts.push(at(ISEC[A.cat].mid, II), mid(ISEC[A.cat].mid, ISEC[B.cat].mid, II, .9), at(ISEC[B.cat].mid, II));
        pts.push([e.b.x, e.b.y]);
        const BETA = .88, P0 = pts[0], PN = pts[pts.length - 1];
        const ctl = pts.map((p, i) => { const t = i / (pts.length - 1); return [BETA * p[0] + (1 - BETA) * (P0[0] + t * (PN[0] - P0[0])), BETA * p[1] + (1 - BETA) * (P0[1] + t * (PN[1] - P0[1]))]; }).map(p => toScreen(p[0], p[1]));
        for (let i = 1; i < ctl.length - 1; i++) {
          const last = i === ctl.length - 2;
          ctx.quadraticCurveTo(ctl[i][0], ctl[i][1], last ? ctl[i + 1][0] : (ctl[i][0] + ctl[i + 1][0]) / 2, last ? ctl[i + 1][1] : (ctl[i][1] + ctl[i + 1][1]) / 2);
        }
      } else ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    ctx.setLineDash([]); ctx.globalAlpha = 1;
    const drawn = [];
    for (const n of nodes) {
      if (!on.has(n.type)) continue;
      const [x, y] = toScreen(n.x, n.y);
      if (x < -40 || y < -40 || x > W + 40 || y > H + 40) continue;
      const dim = focus && !near.has(n.id);
      const r = n.r * Math.min(1.6, Math.max(.7, cam.k));
      ctx.globalAlpha = dim ? (sel ? .12 : .3) : 1;
      ctx.fillStyle = colOf(n);
      ctx.beginPath();
      if (n.type === "product") { const q = r * .88; ctx.roundRect(x - q, y - q, q * 2, q * 2, 3); } else ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      if (n.type === "company") {
        const im = IMG[n.label];
        if (im && im.complete && im.naturalWidth) {
          ctx.fillStyle = P.logoBg; ctx.beginPath(); ctx.arc(x, y, r - 3, 0, Math.PI * 2); ctx.fill();
          ctx.save(); ctx.beginPath(); ctx.arc(x, y, r - 4, 0, Math.PI * 2); ctx.clip();
          const q = (r - 4) * 1.3; ctx.drawImage(im, x - q / 2, y - q / 2, q, q); ctx.restore();
        }
        ctx.lineWidth = 2; ctx.strokeStyle = P.rim; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
      }
      if (n.type === "model") { ctx.fillStyle = P.hole; ctx.beginPath(); ctx.arc(x, y, r * .38, 0, Math.PI * 2); ctx.fill(); }
      if (n === sel || n === hover) { ctx.lineWidth = 2; ctx.strokeStyle = P.ring; ctx.stroke(); }
      if (match && match.has(n.id)) { ctx.lineWidth = 2; ctx.strokeStyle = "#e9cf6d"; ctx.beginPath(); ctx.arc(x, y, r + 4, 0, Math.PI * 2); ctx.stroke(); }
      drawn.push({ n, x, y, r, dim });
    }
    // labels: hubs always, neighbours of the focus, everything once zoomed in
    ctx.textBaseline = "middle";
    const boxes = [];
    if (!sel) {
      ctx.font = "10.5px -apple-system, BlinkMacSystemFont, sans-serif"; ctx.textBaseline = "middle";
      const gapA = 12 / (RIN * cam.k), taken = [];
      const ring2 = drawn.filter(d => !d.n.co && d.n.ang !== undefined).sort((a, b) => (b.n === focus) - (a.n === focus) || near.has(b.n.id) - near.has(a.n.id) || b.n.deg - a.n.deg);
      for (const d of ring2) {
        if (taken.some(t => { let x = Math.abs(t - d.n.ang) % (Math.PI * 2); return Math.min(x, Math.PI * 2 - x) < gapA; })) continue;
        taken.push(d.n.ang);
        const flip = Math.cos(d.n.ang) > 0;
        ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(flip ? d.n.ang : d.n.ang + Math.PI);
        ctx.textAlign = flip ? "right" : "left";
        ctx.globalAlpha = focus && !near.has(d.n.id) ? .25 : 1;
        ctx.fillStyle = d.n === focus ? P.strong : d.n.type === "concept" ? P.concept : P.inner;
        if (d.n === focus) ctx.font = "600 11.5px -apple-system, BlinkMacSystemFont, sans-serif";
        ctx.fillText(d.n.label, flip ? -d.r - 4 : d.r + 4, 0);
        ctx.font = "10.5px -apple-system, BlinkMacSystemFont, sans-serif";
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }
    drawn.sort((a, b) => (near.has(b.n.id) - near.has(a.n.id)) || b.n.deg - a.n.deg);
    for (const d of drawn) {
      if (!sel && !d.n.co) continue;  // inner ring has its own radial labels
      const show = near.has(d.n.id) || (!focus && d.n.type !== "company" && (d.n.deg >= 12 || cam.k > 1.5 || (cam.k > 1.05 && d.n.deg >= 5) ));
      if (!show || d.dim) continue;
      const big = d.n === focus;
      ctx.font = (big ? "600 14px " : d.n.deg >= 12 ? "600 12.5px " : "12px ") + "-apple-system, BlinkMacSystemFont, sans-serif";
      const w = ctx.measureText(d.n.label).width;
      const [cx] = sel ? toScreen(sel.x, sel.y) : [0];
      const left = sel ? ring.has(d.n.id) && d.x < cx - 2 : !!d.n.co && d.n.x < 0;  // ring labels point outward
      const bx = left ? d.x - d.r - 4 - w : d.x + d.r + 4, by = d.y - 8;
      if (boxes.some(b => bx < b[0] + b[2] && bx + w > b[0] && by < b[1] + 16 && by + 16 > b[1])) continue;
      boxes.push([bx, by, w]);
      ctx.globalAlpha = 1;
      ctx.textAlign = "left";
      ctx.lineWidth = 3; ctx.strokeStyle = P.halo; ctx.strokeText(d.n.label, bx, d.y);
      ctx.fillStyle = big ? P.strong : P.text; ctx.fillText(d.n.label, bx, d.y);
    }
    ctx.globalAlpha = 1;
  }
  function glide() {
    const e = reduce ? 1 : .07;
    let busy = false;
    for (const n of nodes) {
      if (n.tx === undefined) continue;
      n.x += (n.tx - n.x) * e; n.y += (n.ty - n.y) * e;
      if (Math.abs(n.tx - n.x) + Math.abs(n.ty - n.y) > .5) busy = true;
      else if (!sel) { n.x = n.tx; n.y = n.ty; delete n.tx; delete n.ty; }
    }
    if (!busy && !sel && homeSet) homeSet = false;
  }
  (function loop() { if (!sel && !homeSet && (alpha > .021 || drag)) tick(); glide(); draw(); requestAnimationFrame(loop); })();

  // interaction
  const pick = (sx, sy) => { const [wx, wy] = toWorld(sx, sy); let best = null, bd = 1e9; for (const n of nodes) { if (!on.has(n.type)) continue; if (sel && n !== sel && !ring.has(n.id)) continue; const d = Math.hypot(n.x - wx, n.y - wy); const hit = (n.r + 6) / Math.min(1.6, Math.max(.7, cam.k)) * 1.2; if (d < hit + 4 / cam.k && d < bd) { bd = d; best = n; } } return best; };
  const pos = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const zoomAt = (x, y, k) => { k = Math.min(4, Math.max(.1, k)); const [wx, wy] = toWorld(x, y); camTo.k = cam.k = k; camTo.x = cam.x = wx - (x - W / 2) / k; camTo.y = cam.y = wy - (y - H / 2) / k; };
  document.getElementById("zin").addEventListener("click", () => zoomAt(W / 2, H / 2, camTo.k * 1.4));
  document.getElementById("zout").addEventListener("click", () => zoomAt(W / 2, H / 2, camTo.k / 1.4));
  // two-finger pinch on touch screens
  const touches = new Map(); let pinch = null;
  cv.addEventListener("pointerdown", e => { if (e.pointerType !== "touch") return; touches.set(e.pointerId, pos(e)); if (touches.size === 2) { const [a, b] = [...touches.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), k: cam.k }; pan = null; drag = null; moved = true; } });
  cv.addEventListener("pointermove", e => { if (!touches.has(e.pointerId)) return; touches.set(e.pointerId, pos(e)); if (pinch && touches.size === 2) { const [a, b] = [...touches.values()]; zoomAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, pinch.k * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.d); } });
  const lift = e => { touches.delete(e.pointerId); if (touches.size < 2) pinch = null; };
  cv.addEventListener("pointerup", lift); cv.addEventListener("pointercancel", lift);
  cv.addEventListener("pointerdown", e => { if (pinch) return; const [x, y] = pos(e); moved = false; const n = pick(x, y); cv.setPointerCapture(e.pointerId); if (n && !sel) { drag = n; drag.sx = x; drag.sy = y; } else if (n) { drag = null; } else pan = { x, y, cx: camTo.x, cy: camTo.y }; cv.classList.add("drag"); });
  cv.addEventListener("pointermove", e => {
    if (pinch) return;
    const [x, y] = pos(e);
    if (drag) { if (!moved && Math.hypot(x - drag.sx, y - drag.sy) < 5) return; const [wx, wy] = toWorld(x, y); drag.x = wx; drag.y = wy; moved = true; alpha = Math.max(alpha, .15); return; }
    if (pan) { if (!moved && Math.hypot(x - pan.x, y - pan.y) < 5) return; camTo.x = cam.x = pan.cx - (x - pan.x) / cam.k; camTo.y = cam.y = pan.cy - (y - pan.y) / cam.k; moved = true; return; }
    const n = pick(x, y); if (n !== hover) { hover = n; cv.style.cursor = n ? "pointer" : "grab"; }
  });
  cv.addEventListener("pointerup", e => { const [x, y] = pos(e); if (!moved) { const n = pick(x, y); select(n === sel ? null : n, false); } drag = null; pan = null; cv.classList.remove("drag"); });
  cv.addEventListener("dblclick", e => { const [x, y] = pos(e); const n = pick(x, y); if (n && n.href) window.top.location.href = n.href; });
  cv.addEventListener("wheel", e => { e.preventDefault(); const [x, y] = pos(e); const [wx, wy] = toWorld(x, y); const k = Math.min(4, Math.max(.25, camTo.k * Math.exp(-e.deltaY * .0015))); camTo.k = k; camTo.x = wx - (x - W / 2) / k; camTo.y = wy - (y - H / 2) / k; cam.x = camTo.x; cam.y = camTo.y; cam.k = k; }, { passive: false });
  cv.addEventListener("pointerleave", () => { hover = null; });
  addEventListener("keydown", e => { if (e.key === "Escape") select(null, false); });

  // side panel
  const side = document.getElementById("side");
  const esc = s => String(s || "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function select(n, fly) {
    sel = n;
    if (!n) { ring = new Set(); for (const m of nodes) if (m.hx !== undefined) { m.tx = m.hx; m.ty = m.hy; } intro(); return; }
    if (!homeSet) { for (const m of nodes) { m.hx = m.x; m.hy = m.y; } homeSet = true; }
    const order0 = ["makes", "rival", "about", "names", "is", "explains", "compared", "see also", "news", "mentions"];
    const nb = nbrs[n.id].filter(x => on.has(x.n.type)).sort((a, b) => order0.indexOf(a.k) - order0.indexOf(b.k) || a.n.type.localeCompare(b.n.type) || b.n.deg - a.n.deg);
    ring = new Set(nb.map(x => x.n.id));
    const two = nb.length > 22, R = Math.max(150, Math.min(260, nb.length * 9));
    for (const m of nodes) { m.tx = m.hx; m.ty = m.hy; }
    n.tx = n.hx; n.ty = n.hy;
    nb.forEach((x, i) => { const a = -Math.PI / 2 + i / nb.length * Math.PI * 2, r = two && i % 2 ? R + 80 : R; x.n.tx = n.hx + Math.cos(a) * r; x.n.ty = n.hy + Math.sin(a) * r; });
    camTo.x = n.hx; camTo.y = n.hy;
    const narrow = W < 600;  // phones: leave room for label text on both sides
    camTo.k = Math.min(2, Math.max(narrow ? .2 : .5, (Math.min(W, H) / 2 - (narrow ? 105 : 40)) / ((two ? R + 80 : R) + (narrow ? 10 : 110))));
    const groups = {};
    for (const x of nbrs[n.id]) if (on.has(x.n.type)) (groups[x.k] = groups[x.k] || []).push(x.n);
    const order = ["makes", "rival", "about", "names", "is", "explains", "compared", "see also", "news", "mentions"];
    const typeName = { term: "glossary term", concept: "concept", product: "product", model: "model", company: "company" }[n.type];
    side.innerHTML = `<h2>${n.type === "company" && LOGO[n.label] ? `<img src="/logos/${LOGO[n.label]}.png" alt="">` : n.icon ? `<img src="${SITE + esc(n.icon)}" alt="">` : ""}${esc(n.label)}</h2>
      <div class="type">${typeName}${n.maker ? " · " + esc(n.maker) : ""} · ${nbrs[n.id].length} connections</div>
      ${n.sum ? `<p class="sum">${esc(n.sum)}</p>` : ""}
      ${n.href ? `<a class="open" href="${SITE + esc(n.href)}" target="_top">open the page →</a>` : ""}${n.article ? `<br><a class="open" href="${SITE + esc(n.article)}" target="_top">read the concept article: ${esc(n.articleTitle)} →</a>` : ""}
      ${n.tl ? `<h3>on the timeline · ${n.tl.length}</h3><ul class="tl">${n.tl.map(x => `<li><span>${esc(x.d.slice(0, 7))}</span>${esc(x.t)}</li>`).join("")}</ul>` : ""}
      ${order.filter(k => groups[k]).map(k => `<h3>${REL[k]} · ${groups[k].length}</h3><div class="nb">${groups[k].sort((a, b) => b.deg - a.deg).map(x => `<button data-id="${esc(x.id)}"><i style="background:${colOf(x)}"></i>${esc(x.label)}</button>`).join("")}</div>`).join("")}`;
  }
  side.addEventListener("click", e => { const b = e.target.closest("button[data-id]"); if (b) select(byId[b.dataset.id], true); });
  function intro() {
    const hubs = nodes.slice().sort((a, b) => b.deg - a.deg).slice(0, 10);
    side.innerHTML = `<div class="empty"><p>${nodes.length} things on the wiki and ${edges.length} links between them. Pick a dot, or start from the most connected:</p></div>
      <div class="nb">${hubs.map(x => `<button data-id="${esc(x.id)}"><i style="background:${colOf(x)}"></i>${esc(x.label)}</button>`).join("")}</div>
      <h3>what the lines mean</h3><p class="empty" style="font-size:13px">Each model and product's main topics, see-also links, concept articles, comparisons, who makes what, rivals that do the same job (from the across-companies chart), items that name each other, and items in the same news story or timeline entry. Lines that nearly everything would share are left out.</p>`;
  }
  intro();
  // touch screens: there is no hover, double-click or scroll wheel
  if (matchMedia("(pointer: coarse)").matches) document.querySelector(".hint").textContent = "tap a dot to focus, tap it again to let go · use the panel's links to open a page · pinch or + / − to zoom · drag to pan";

  // filters + search
  const fl = document.getElementById("filters");
  const merged = nodes.filter(n => n.article).length;
  fl.innerHTML = TYPES.map(t => `<button class="on" data-k="${t.k}" aria-pressed="true"${t.k === "concept" && merged ? ` title="${merged} more concept articles are part of their glossary term's dot"` : ""}><i style="background:${t.k === "term" || t.k === "concept" ? t.color : "#c9ccd1"};border-radius:${t.k === "product" ? "2px" : "50%"}${t.k === "model" ? ";box-shadow:inset 0 0 0 3px #c9ccd1;background:#25282d" : ""}"></i>${t.label} ${nodes.filter(n => n.type === t.k).length}</button>`).join("");
  fl.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; const k = b.dataset.k; if (on.has(k)) on.delete(k); else on.add(k); b.classList.toggle("on"); b.setAttribute("aria-pressed", on.has(k)); alpha = .5; if (sel && !on.has(sel.type)) select(null); });
  document.getElementById("names").innerHTML = nodes.map(n => `<option value="${esc(n.label)}">`).join("");
  const q = document.getElementById("q");
  q.addEventListener("input", () => { const v = q.value.trim().toLowerCase(); match = v.length < 2 ? null : new Set(nodes.filter(n => n.label.toLowerCase().includes(v)).map(n => n.id)); const exact = nodes.find(n => n.label.toLowerCase() === v); if (exact) select(exact, true); });
  const bb = document.getElementById("bundle");
  const flip = () => { bundled = !bundled; bb.textContent = bundled ? "lines: bundled" : "lines: on hover"; bb.setAttribute("aria-pressed", bundled); };
  bb.addEventListener("click", flip);
  addEventListener("keydown", e => { if (e.key === "b" && document.activeElement.tagName !== "INPUT") flip(); });
  const rb = document.getElementById("reset");
  // reset: every type back on, search cleared, focus released, camera back to the whole graph
  rb.addEventListener("click", () => {
    for (const t of TYPES) on.add(t.k);
    fl.querySelectorAll("button").forEach(b => { b.classList.add("on"); b.setAttribute("aria-pressed", "true"); });
    q.value = ""; match = null;
    select(null, false);
    camTo.x = 0; camTo.y = 0; camTo.k = HOMEK;
    alpha = Math.max(alpha, .2);
  });
  setInterval(() => { rb.hidden = !(sel || match || on.size < TYPES.length || Math.abs(camTo.k - HOMEK) > .02 || Math.hypot(camTo.x, camTo.y) > 40); }, 200);
  q.addEventListener("keydown", e => { if (e.key === "Enter" && match && match.size) select(byId[[...match][0]], true); });
  for (const ev of ["pointerdown", "wheel", "keydown"]) addEventListener(ev, () => { auto = false; }, { capture: true, passive: true });
  // opens on the whole ring; #<slug> in the address (from a term, product or model page's "see how it connects") opens on that item
  let hash = location.hash; try { hash = hash || window.parent.location.hash; } catch (e) {}  // the #slug is on the /connections page that frames this one
  const want = decodeURIComponent(hash.slice(1));
  const first = want && nodes.find(n => n.id.slice(2) === want || (n.href || "").endsWith("/" + want) || n.label.toLowerCase() === want.toLowerCase());
  if (first) { auto = true; select(first, true); }
}

fetch("/graph-data.json").then(r => r.json()).then(D => { window.GRAPH = buildGraph(D); startGraph(); })
  .catch(() => { document.getElementById("side").textContent = "The graph could not load. Reload the page to try again."; });
