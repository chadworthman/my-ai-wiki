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

// "Which model should I use?": four questions, live-ranked picks from the models table.
export function ModelWizard({ models }: { models: WizModel[] }) {
  const none: string[] = [];
  const [task, setTask] = useState("coding");
  const [prio, setPrio] = useState("balanced");
  const [reqs, setReqs] = useState(none);
  const [ctx, setCtx] = useState("any");

  const TASKS = [
    { k: "coding", label: "Coding", hint: "write, refactor, debug code" },
    { k: "agents", label: "Agents", hint: "long-running, tool-using, autonomous" },
    { k: "chat", label: "Assistant & writing", hint: "everyday questions, drafting" },
    { k: "volume", label: "High volume", hint: "classify, extract, subagents, batch" },
    { k: "research", label: "Research & long docs", hint: "analysis over big inputs" },
    { k: "multimodal", label: "Images, audio, video in", hint: "multimodal input" },
  ];
  const PRIOS = [
    { k: "quality", label: "Best possible quality" },
    { k: "balanced", label: "Balance quality and cost" },
    { k: "cheap", label: "Cheapest and fastest" },
  ];
  const REQS = [
    { k: "open", label: "Open weights" },
    { k: "local", label: "Runs on my own hardware" },
    { k: "nochina", label: "No China-origin models" },
    { k: "eu", label: "EU-based provider" },
  ];
  const CTXS = [
    { k: "any", label: "Any" },
    { k: "200k", label: "200K+ tokens" },
    { k: "1m", label: "1M tokens" },
  ];

  const has = reqs.indexOf("open") >= 0;
  const local = reqs.indexOf("local") >= 0;
  const noChina = reqs.indexOf("nochina") >= 0;
  const eu = reqs.indexOf("eu") >= 0;

  const pool = models.filter((m) => {
    const tags = "," + m.fit + ",";
    if (tags.indexOf(",restricted,") >= 0) return false;
    if ((has || local) && m.kind !== "open") return false;
    if (local && tags.indexOf(",local,") < 0) return false;
    if (noChina && m.country.indexOf("China") >= 0) return false;
    if (eu && m.country.indexOf("France") < 0) return false;
    const c = m.context.toUpperCase();
    const big = c.indexOf("M") >= 0;
    if (ctx === "1m" && !big) return false;
    if (ctx === "200k" && !big && c.indexOf("256K") < 0 && c.indexOf("500K") < 0) return false;
    return true;
  });

  const scored = pool
    .map((m) => {
      const fits = ("," + m.fit + ",").indexOf("," + task + ",") >= 0;
      const price = Number(m.apiOut || "0");
      const cheapness = m.apiOut ? Math.max(0, 100 - price * 2.2) : m.kind === "open" ? 85 : 50;
      const base = prio === "quality" ? m.qx * 0.95 + m.qy * 0.05 : prio === "cheap" ? m.qy * 0.55 + cheapness * 0.3 + m.qx * 0.15 : m.qx * 0.5 + m.qy * 0.5;
      return { m: m, fits: fits, score: base + (fits ? 40 : 0) };
    })
    .sort((a, b) => b.score - a.score);
  const picks = scored.slice(0, 3);
  const runners = scored.slice(3, 7);

  const toggleReq = (k: string) => {
    if (reqs.indexOf(k) >= 0) setReqs(reqs.filter((x) => x !== k));
    else setReqs(reqs.concat([k]));
  };
  const taskLabel = TASKS.filter((t) => t.k === task).map((t) => t.label.toLowerCase())[0] || task;

  return (
    <div class="wiz">
      <div class="wizq">
        <section>
          <h2><span>1</span> What's the project mostly about?</h2>
          <div class="wizopts">
            {TASKS.map((t) => (
              <button type="button" key={t.k} class={task === t.k ? "wo on" : "wo"} onClick={() => setTask(t.k)}>
                <b>{t.label}</b>
                <small>{t.hint}</small>
              </button>
            ))}
          </div>
        </section>
        <section>
          <h2><span>2</span> What matters most?</h2>
          <div class="wizopts row">
            {PRIOS.map((p) => (
              <button type="button" key={p.k} class={prio === p.k ? "wo on" : "wo"} onClick={() => setPrio(p.k)}>
                <b>{p.label}</b>
              </button>
            ))}
          </div>
        </section>
        <section>
          <h2><span>3</span> Any hard requirements?</h2>
          <div class="wizopts row">
            {REQS.map((r) => (
              <button type="button" key={r.k} class={reqs.indexOf(r.k) >= 0 ? "wo chk on" : "wo chk"} aria-pressed={reqs.indexOf(r.k) >= 0 ? "true" : "false"} onClick={() => toggleReq(r.k)}>
                <b>{r.label}</b>
              </button>
            ))}
          </div>
        </section>
        <section>
          <h2><span>4</span> How much context do you need?</h2>
          <div class="wizopts row">
            {CTXS.map((c) => (
              <button type="button" key={c.k} class={ctx === c.k ? "wo on" : "wo"} onClick={() => setCtx(c.k)}>
                <b>{c.label}</b>
              </button>
            ))}
          </div>
        </section>
      </div>

      <aside class="wizr" aria-live="polite">
        <h2>Start with</h2>
        {picks.length === 0 && <p class="wizempty">Nothing current matches all of those requirements. Drop one (local or EU is usually the blocker) to see options.</p>}
        {picks.map((p) => (
          <div class={p.fits ? "pick" : "pick weak"} key={p.m.name}>
            <div class="pickhd">
              {p.m.icon !== "" && <img src={p.m.icon} alt="" width="22" height="22" />}
              <b>{p.m.name}</b>
              {p.m.frontier === 1 && <span class="frontb">frontier</span>}
              <span class="pickmk">{p.m.maker}</span>
            </div>
            <p>{p.m.bestFor}.</p>
            <div class="pickmeta">
              <span>{p.m.apiOut ? "$" + p.m.apiIn + " in / $" + p.m.apiOut + " out per 1M" : p.m.kind === "open" ? "open weights, self-host or via providers" : "pricing not published"}</span>
              {p.m.context !== "" && <span>{p.m.context} context</span>}
              <span>{p.m.country}</span>
            </div>
            {!p.fits && <p class="pickwarn">Not a specialist in {taskLabel}; it's here because of your requirements.</p>}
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
        <p class="wiznote">Ranked from this wiki's models table: capability and value scores from the <a href="/models">quadrant</a>, task fit, and API prices. Opinionated; check the provider before committing.</p>
      </aside>
    </div>
  );
}
