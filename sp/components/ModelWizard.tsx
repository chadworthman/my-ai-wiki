"use client";
import { useState } from "react";

export type WizModel = {
  name: string;
  maker: string;
  kind: string;
  fit: string;
  qx: number;
  qy: number;
  apiIn: string;
  apiOut: string;
  context: string;
  country: string;
  frontier: number;
  bestFor: string;
  icon: string;
  ollama: string;
};

export type WizProduct = { slug: string; name: string; what: string; icon: string; price: string; roles: string; free: number };

// "Which model should I use?": pick what the project needs (or a preset), get ranked models plus the
// voice / image / video products to pair them with.
export function ModelWizard({ models, products }: { models: WizModel[]; products: WizProduct[] }) {
  const start: string[] = ["coding"];
  const none: string[] = [];
  const [tasks, setTasks] = useState(start);
  const [prio, setPrio] = useState("balanced");
  const [reqs, setReqs] = useState(none);
  const [ctx, setCtx] = useState("any");
  const [preset, setPreset] = useState("");

  // k: option id; tag: model fit tag it needs ("" = product-only); alt: weaker tag that half-counts; pair: product slugs
  const GNAMES = ["Build", "Language & content", "Voice & media", "Data"];
  const OPTS = [
    { g: "Build", k: "coding", label: "Coding", hint: "write, refactor, debug", tag: "coding", alt: "", pair: "" },
    { g: "Build", k: "agents", label: "Agents", hint: "long-running, tool-using", tag: "agents", alt: "", pair: "" },
    { g: "Language & content", k: "tutor", label: "Tutor or chat in an app", hint: "conversational, steerable", tag: "chat", alt: "", pair: "" },
    { g: "Language & content", k: "multilingual", label: "Multilingual & translation", hint: "many languages, not just English", tag: "multilingual", alt: "", pair: "" },
    { g: "Language & content", k: "writing", label: "Writing & content", hint: "lessons, exercises, copy", tag: "writing", alt: "chat", pair: "" },
    { g: "Voice & media", k: "voice", label: "Realtime voice conversation", hint: "talk back and forth", tag: "voice", alt: "multimodal", pair: "realtime" },
    { g: "Voice & media", k: "speech", label: "Speech: TTS & transcription", hint: "read aloud, hear the learner", tag: "", alt: "", pair: "tts,stt" },
    { g: "Voice & media", k: "multimodal", label: "Understand images, audio, video", hint: "multimodal input", tag: "multimodal", alt: "", pair: "" },
    { g: "Voice & media", k: "imagegen", label: "Generate images", hint: "illustrations, flashcards", tag: "", alt: "", pair: "imagegen" },
    { g: "Voice & media", k: "videogen", label: "Generate video", hint: "clips, avatars, dubbing", tag: "", alt: "", pair: "videogen" },
    { g: "Data", k: "volume", label: "High volume, low cost", hint: "classify, batch, subagents", tag: "volume", alt: "", pair: "" },
    { g: "Data", k: "research", label: "Research & long docs", hint: "analysis over big inputs", tag: "research", alt: "", pair: "" },
    { g: "Data", k: "rag", label: "Q&A over my documents", hint: "RAG, grounded answers", tag: "rag", alt: "research", pair: "" },
    { g: "Data", k: "extraction", label: "Structured extraction", hint: "JSON out, function calls", tag: "extraction", alt: "volume", pair: "" },
  ];
  const PRESETS = [
    { k: "lang", label: "Language-learning app", tasks: ["tutor", "multilingual", "voice", "speech", "writing"], prio: "balanced" },
    { k: "code", label: "Coding assistant", tasks: ["coding", "agents"], prio: "quality" },
    { k: "support", label: "Support bot", tasks: ["tutor", "rag", "multilingual", "volume"], prio: "balanced" },
    { k: "docs", label: "Document Q&A", tasks: ["rag", "research", "extraction"], prio: "balanced" },
    { k: "content", label: "Content pipeline", tasks: ["writing", "imagegen", "volume"], prio: "cheap" },
  ];
  const PRIOS = [
    { k: "quality", label: "Best possible quality" },
    { k: "balanced", label: "Balance quality and cost" },
    { k: "cheap", label: "Cheapest and fastest" },
  ];
  const REQS = [
    { k: "open", label: "Free: open weights", hint: "no per-token cost; you pay for hardware or a host" },
    { k: "local", label: "Runs on my own hardware", hint: "" },
    { k: "nochina", label: "No China-origin models", hint: "" },
    { k: "eu", label: "EU-based provider", hint: "" },
  ];
  const CTXS = [
    { k: "any", label: "Any" },
    { k: "200k", label: "200K+ tokens" },
    { k: "1m", label: "1M tokens" },
  ];

  const chosen = OPTS.filter((o) => tasks.indexOf(o.k) >= 0);
  const needs = chosen.filter((o) => o.tag !== "");
  const openOnly = reqs.indexOf("open") >= 0;
  const local = reqs.indexOf("local") >= 0;
  const noChina = reqs.indexOf("nochina") >= 0;
  const eu = reqs.indexOf("eu") >= 0;

  const pool = models.filter((m) => {
    const tags = "," + m.fit + ",";
    if (tags.indexOf(",restricted,") >= 0) return false;
    if ((openOnly || local) && m.kind !== "open") return false;
    if (local && tags.indexOf(",local,") < 0) return false;
    if (noChina && m.country.indexOf("China") >= 0) return false;
    if (eu && ["France", "Germany", "Netherlands", "Spain", "Italy", "Sweden", "Finland", "Belgium", "Austria", "Ireland", "Poland", "Denmark"].filter((c) => m.country.indexOf(c) >= 0).length === 0) return false;
    const c = m.context.toUpperCase();
    const big = c.indexOf("M") >= 0;
    if (ctx === "1m" && !big) return false;
    if (ctx === "200k" && !big && c.indexOf("256K") < 0 && c.indexOf("500K") < 0) return false;
    return true;
  });

  const scored = pool
    .map((m) => {
      const tags = "," + m.fit + ",";
      const marks = needs.map((o) => ({ label: o.label, full: tags.indexOf("," + o.tag + ",") >= 0, half: o.alt !== "" && tags.indexOf("," + o.alt + ",") >= 0 }));
      const got = marks.map((x) => (x.full ? 1 : x.half ? 0.5 : 0)).reduce((a, b) => a + b, 0);
      const frac = needs.length > 0 ? got / needs.length : 1;
      const price = Number(m.apiOut || "0");
      const cheapness = m.apiOut ? Math.max(0, 100 - price * 2.2) : m.kind === "open" ? 85 : 50;
      const base = prio === "quality" ? m.qx * 0.95 + m.qy * 0.05 : prio === "cheap" ? m.qy * 0.55 + cheapness * 0.3 + m.qx * 0.15 : m.qx * 0.5 + m.qy * 0.5;
      return { m: m, marks: marks, frac: frac, score: base + frac * 45 };
    })
    .sort((a, b) => b.score - a.score);
  // top picks: the best model from each maker, so two versions of one family never crowd out an alternative
  const diverse = scored.filter((x) => scored.filter((y) => y.m.maker === x.m.maker).map((y) => y.m.name)[0] === x.m.name);
  const picks = diverse.slice(0, 3);
  const pickNames = picks.map((x) => x.m.name);
  const runners = scored.filter((x) => pickNames.indexOf(x.m.name) < 0).slice(0, 4);

  // products whose roles cover what was picked (e.g. realtime, tts, stt), most roles matched first
  const wantRoles = chosen.map((o) => o.pair).join(",").split(",").filter((x) => x !== "");
  const pairs = products
    .map((p) => ({ p: p, n: wantRoles.filter((r) => ("," + p.roles + ",").indexOf("," + r + ",") >= 0).length }))
    .filter((x) => x.n > 0)
    .sort((a, b) => ((openOnly || local) ? b.p.free - a.p.free : 0) || b.n - a.n)
    .map((x) => x.p)
    .slice(0, 8);

  const toggleTask = (k: string) => {
    setPreset("");
    if (tasks.indexOf(k) >= 0) setTasks(tasks.filter((x) => x !== k));
    else setTasks(tasks.concat([k]));
  };
  const toggleReq = (k: string) => {
    if (reqs.indexOf(k) >= 0) setReqs(reqs.filter((x) => x !== k));
    else setReqs(reqs.concat([k]));
  };
  const applyPreset = (k: string) => {
    const p = PRESETS.filter((x) => x.k === k)[0];
    if (!p) return;
    setPreset(k);
    setTasks(p.tasks);
    setPrio(p.prio);
  };

  return (
    <div class="wiz">
      <div class="wizq">
        <div class="wizpre">
          <span>Common projects:</span>
          {PRESETS.map((p) => (
            <button type="button" key={p.k} class={preset === p.k ? "chip on" : "chip"} onClick={() => applyPreset(p.k)}>{p.label}</button>
          ))}
        </div>
        <section>
          <h2><span>1</span> What does the project need? <em>pick all that apply</em></h2>
          {GNAMES.map((g) => (
            <div class="wizgrp" key={g}>
              <h3>{g}</h3>
              <div class="wizopts">
                {OPTS.filter((o) => o.g === g).map((o) => (
                  <button type="button" key={o.k} class={tasks.indexOf(o.k) >= 0 ? "wo chk on" : "wo chk"} aria-pressed={tasks.indexOf(o.k) >= 0 ? "true" : "false"} onClick={() => toggleTask(o.k)}>
                    <b>{o.label}</b>
                    <small>{o.hint}</small>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </section>
        <section>
          <h2><span>2</span> What matters most?</h2>
          <div class="wizopts row">
            {PRIOS.map((p) => (
              <button type="button" key={p.k} class={prio === p.k ? "wo on" : "wo"} onClick={() => setPrio(p.k)}><b>{p.label}</b></button>
            ))}
          </div>
        </section>
        <section>
          <h2><span>3</span> Any hard requirements?</h2>
          <div class="wizopts row">
            {REQS.map((r) => (
              <button type="button" key={r.k} class={reqs.indexOf(r.k) >= 0 ? "wo chk on" : "wo chk"} aria-pressed={reqs.indexOf(r.k) >= 0 ? "true" : "false"} onClick={() => toggleReq(r.k)}><b>{r.label}</b>{r.hint !== "" && <small>{r.hint}</small>}</button>
            ))}
          </div>
        </section>
        <section>
          <h2><span>4</span> How much context do you need?</h2>
          <div class="wizopts row">
            {CTXS.map((c) => (
              <button type="button" key={c.k} class={ctx === c.k ? "wo on" : "wo"} onClick={() => setCtx(c.k)}><b>{c.label}</b></button>
            ))}
          </div>
        </section>
      </div>

      <aside class="wizr" aria-live="polite">
        <h2>Start with</h2>
        {picks.length === 0 && <p class="wizempty">Nothing current matches all of those requirements. Drop one (local or EU is usually the blocker) to see options.</p>}
        {picks.map((p) => (
          <div class={p.frac >= 0.5 ? "pick" : "pick weak"} key={p.m.name}>
            <div class="pickhd">
              {p.m.icon !== "" && <img src={p.m.icon} alt="" width="22" height="22" />}
              <b>{p.m.name}</b>
              {p.m.frontier === 1 && <span class="frontb">frontier</span>}
              <span class="pickmk">{p.m.maker}</span>
            </div>
            <p>{p.m.bestFor}.</p>
            {p.marks.length > 0 && (
              <div class="pickfit">
                {p.marks.map((x) => (
                  <span key={x.label} class={x.full ? "y" : x.half ? "h" : "n"}>{x.full ? "✓" : x.half ? "~" : "✗"} {x.label}</span>
                ))}
              </div>
            )}
            <div class="pickmeta">
              <span>{p.m.kind === "open" ? (p.m.apiOut ? "free weights · hosted API $" + p.m.apiIn + " / $" + p.m.apiOut + " per 1M" : "free weights · self-host or via providers") : p.m.apiOut ? "$" + p.m.apiIn + " in / $" + p.m.apiOut + " out per 1M" : "pricing not published"}</span>
              {p.m.context !== "" && <span>{p.m.context} context</span>}
              <span>{p.m.country}</span>
            </div>
            {local && p.m.ollama !== "" && <p class="pickrun">Run it: <a href={p.m.ollama} rel="noopener" target="_blank">Ollama page</a></p>}
          </div>
        ))}
        {runners.length > 0 && (
          <div class="wizalso">
            <h3>Also consider</h3>
            {runners.map((r) => (
              <span key={r.m.name}>{r.m.name}</span>
            ))}
          </div>
        )}
        {pairs.length > 0 && (
          <div class="wizpair">
            <h3>Pair it with</h3>
            {pairs.map((p) => (
              <a key={p.slug} href={"/p/" + p.slug} class="pairrow">
                {p.icon !== "" && <img src={p.icon} alt="" width="18" height="18" />}
                <span><b>{p.name}</b>{p.free === 1 && <em class="freeb">free · self-host</em>}<small>{p.price !== "" ? p.price : p.what}</small></span>
              </a>
            ))}
          </div>
        )}
        <p class="wiznote">Ranked from this wiki's models table: capability and value from the <a href="/models">quadrant</a>, task fit, and API prices. Opinionated; check the provider before committing.</p>
      </aside>
    </div>
  );
}
