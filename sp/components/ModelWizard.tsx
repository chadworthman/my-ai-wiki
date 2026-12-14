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

// "Help me pick": three questions (what it's for, must-haves, quality or cost) → three models from
// different makers, plus the voice / image / video products to pair them with.
export function ModelWizard({ models, products }: { models: WizModel[]; products: WizProduct[] }) {
  const none: string[] = [];
  const [use, setUse] = useState("code");
  const [reqs, setReqs] = useState(none);
  const [prio, setPrio] = useState("quality");

  // tags: model fit tags the use needs; pair: product roles to suggest alongside
  const USES = [
    { k: "code", label: "Coding assistant", tags: "coding,agents", pair: "" },
    { k: "agents", label: "Agents & automation", tags: "agents,extraction", pair: "" },
    { k: "chat", label: "Chatbot or tutor", tags: "chat,writing", pair: "" },
    { k: "lang", label: "Language learning", tags: "chat,multilingual,voice", pair: "realtime,tts,stt" },
    { k: "voice", label: "Voice assistant", tags: "voice,chat", pair: "realtime,tts,stt" },
    { k: "docs", label: "Q&A over documents", tags: "rag,research", pair: "" },
    { k: "data", label: "Data extraction at scale", tags: "extraction,volume", pair: "" },
    { k: "content", label: "Writing & content", tags: "writing", pair: "imagegen" },
    { k: "media", label: "Images & video", tags: "multimodal", pair: "imagegen,videogen" },
  ];
  const REQS = [
    { k: "open", label: "Free (open weights)" },
    { k: "local", label: "Runs on my hardware" },
    { k: "eu", label: "EU-based" },
  ];
  const TAGNAMES = [
    { k: "coding", label: "coding" },
    { k: "agents", label: "agents" },
    { k: "extraction", label: "structured output" },
    { k: "chat", label: "conversation" },
    { k: "writing", label: "writing" },
    { k: "multilingual", label: "multilingual" },
    { k: "voice", label: "voice" },
    { k: "rag", label: "grounded answers" },
    { k: "research", label: "long documents" },
    { k: "volume", label: "low cost at volume" },
    { k: "multimodal", label: "images & video in" },
  ];

  const u = USES.filter((x) => x.k === use).concat(USES)[0] || { k: "", label: "", tags: "", pair: "" };
  const needs = u.tags.split(",").filter((t) => t !== "");
  const openOnly = reqs.indexOf("open") >= 0;
  const local = reqs.indexOf("local") >= 0;
  const eu = reqs.indexOf("eu") >= 0;

  const pool = models.filter((m) => {
    const tags = "," + m.fit + ",";
    if (tags.indexOf(",restricted,") >= 0) return false;
    if ((openOnly || local) && m.kind !== "open") return false;
    if (local && tags.indexOf(",local,") < 0) return false;
    if (eu && ["France", "Germany", "Netherlands", "Spain", "Italy", "Sweden", "Finland", "Belgium", "Austria", "Ireland", "Poland", "Denmark"].filter((c) => m.country.indexOf(c) >= 0).length === 0) return false;
    return true;
  });

  const scored = pool
    .map((m) => {
      const tags = "," + m.fit + ",";
      const marks = needs.map((t) => ({ label: TAGNAMES.filter((x) => x.k === t).map((x) => x.label).concat([t])[0] || t, full: tags.indexOf("," + t + ",") >= 0 }));
      const got = marks.filter((x) => x.full).length;
      const frac = needs.length > 0 ? got / needs.length : 1;
      const price = Number(m.apiOut || "0");
      const cheapness = m.apiOut ? Math.max(0, 100 - price * 2.2) : m.kind === "open" ? 85 : 50;
      const base = prio === "quality" ? m.qx * 0.95 + m.qy * 0.05 : m.qy * 0.55 + cheapness * 0.3 + m.qx * 0.15;
      return { m: m, marks: marks, frac: frac, score: base + frac * 45 };
    })
    .sort((a, b) => b.score - a.score);
  // best model from each maker, so two versions of one family never crowd out an alternative
  const diverse = scored.filter((x) => scored.filter((y) => y.m.maker === x.m.maker).map((y) => y.m.name)[0] === x.m.name);
  const picks = diverse.slice(0, 3);

  const wantRoles = u.pair.split(",").filter((x) => x !== "");
  const pairs = products
    .map((p) => ({ p: p, n: wantRoles.filter((r) => ("," + p.roles + ",").indexOf("," + r + ",") >= 0).length }))
    .filter((x) => x.n > 0)
    .sort((a, b) => ((openOnly || local) ? b.p.free - a.p.free : 0) || b.n - a.n)
    .map((x) => x.p)
    .slice(0, 6);

  const toggleReq = (k: string) => {
    if (reqs.indexOf(k) >= 0) setReqs(reqs.filter((x) => x !== k));
    else setReqs(reqs.concat([k]));
  };

  return (
    <div class="wiz">
      <div class="wizq">
        <section>
          <h3>What's it for?</h3>
          <div class="wizopts">
            {USES.map((o) => (
              <button type="button" key={o.k} class={use === o.k ? "wo on" : "wo"} aria-pressed={use === o.k ? "true" : "false"} onClick={() => setUse(o.k)}><b>{o.label}</b></button>
            ))}
          </div>
        </section>
        <section>
          <h3>Must-haves</h3>
          <div class="wizopts row">
            {REQS.map((r) => (
              <button type="button" key={r.k} class={reqs.indexOf(r.k) >= 0 ? "wo chk on" : "wo chk"} aria-pressed={reqs.indexOf(r.k) >= 0 ? "true" : "false"} onClick={() => toggleReq(r.k)}><b>{r.label}</b></button>
            ))}
          </div>
        </section>
        <section>
          <h3>Priority</h3>
          <div class="wizopts row">
            <button type="button" class={prio === "quality" ? "wo on" : "wo"} onClick={() => setPrio("quality")}><b>Best quality</b></button>
            <button type="button" class={prio === "cost" ? "wo on" : "wo"} onClick={() => setPrio("cost")}><b>Lowest cost</b></button>
          </div>
        </section>
      </div>

      <div class="wizr" aria-live="polite">
        {picks.length === 0 && <p class="wizempty">Nothing current meets those must-haves. Drop one to see options.</p>}
        {picks.map((p) => (
          <div class={p.frac >= 0.5 ? "pick" : "pick weak"} key={p.m.name}>
            <div class="pickhd">
              {p.m.icon !== "" && <img src={p.m.icon} alt="" width="22" height="22" />}
              <b>{p.m.name}</b>
              <span class="pickmk">{p.m.maker}</span>
            </div>
            <p>{p.m.bestFor}.</p>
            <div class="pickfit">
              {p.marks.map((x) => (
                <span key={x.label} class={x.full ? "y" : "n"}>{x.full ? "✓" : "✗"} {x.label}</span>
              ))}
            </div>
            <div class="pickmeta">
              <span>{p.m.kind === "open" ? (p.m.apiOut ? "free weights · API $" + p.m.apiIn + " / $" + p.m.apiOut : "free weights") : p.m.apiOut ? "$" + p.m.apiIn + " / $" + p.m.apiOut + " per 1M" : "pricing not published"}</span>
              {p.m.context !== "" && <span>{p.m.context} context</span>}
              {(local || openOnly) && p.m.ollama !== "" && <a href={p.m.ollama} rel="noopener" target="_blank">ollama</a>}
            </div>
          </div>
        ))}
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
      </div>
    </div>
  );
}
