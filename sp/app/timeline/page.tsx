import { f } from "spacepress";
import { db } from "spacepress/server";
import type { PageProps } from "./$types";
import { Shell, SubNav, SUB_NEWS } from "../../components/ui";
import { TlRow, TlStar } from "../../components/Timeline";
import type { Ev } from "../../components/Timeline";
import type { Ref } from "../../components/ui";

export const metadata = { title: "my-ai-wiki · AI timeline", description: "Major AI events from ChatGPT's launch to today, plus the 2012–2022 prelude." };

export const search = { k: f.text().optional(), major: f.text().optional(), order: f.text().optional(), lab: f.text().optional() };

const KINDS = ["model", "product", "research", "open-source", "company", "policy"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const START = "2022-11-30";
const LABS = [
  { name: "Claude", lab: "Anthropic", logo: "/logos/anthropic.com.png" },
  { name: "GPT", lab: "OpenAI", logo: "/logos/openai.com.png" },
  { name: "Gemini", lab: "Google", logo: "/logos/deepmind.google.png" },
  { name: "Grok", lab: "xAI", logo: "/logos/x.ai.png" },
  { name: "Llama", lab: "Meta", logo: "/logos/meta.com.png" },
  { name: "DeepSeek", lab: "DeepSeek", logo: "/logos/deepseek.com.png" },
  { name: "Qwen", lab: "Alibaba", logo: "/logos/qwen.ai.png" },
  { name: "Mistral", lab: "Mistral", logo: "/logos/mistral.ai.png" },
];

function when(d: string): string {
  const m = Number(d.slice(5, 7));
  const day = d.length >= 10 ? " " + String(Number(d.slice(8, 10))) : "";
  return (MONTHS[m - 1] || "") + day;
}

function monthYear(d: string): string {
  const m = Number(d.slice(5, 7));
  return (MONTHS[m - 1] ? MONTHS[m - 1] + " " : "") + d.slice(0, 4);
}

export default async function Timeline({ search: params }: PageProps<typeof search>) {
  const k = params.k && KINDS.indexOf(params.k) >= 0 ? params.k : "";
  const major = params.major === "1";
  const asc = params.order === "asc";
  const lab = LABS.find((x) => x.lab === params.lab) ? params.lab || "" : "";
  const raw = await db.events.list({ orderBy: { date: "desc" }, limit: 2000 });
  if (asc) raw.reverse();
  const terms = await db.terms.list({ orderBy: { term: "asc" }, limit: 2000 });
  const refs: Ref[] = [];
  for (const t of terms) refs.push({ term: t.term, slug: t.slug });
  const all: Ev[] = raw.map((e) => ({ date: e.date, title: e.title, summary: e.summary, kind: e.kind, importance: e.importance, url: e.url || "", fresh: e.fresh, lab: e.lab || "other" }));
  const star = lab === "" || lab === "OpenAI" ? all.find((e) => e.date === START) : undefined;
  const rows = all.filter((e) => e.date !== START && (k === "" || e.kind === k) && (!major || e.importance >= 2) && (lab === "" || e.lab === lab));
  const main = rows.filter((e) => e.date > START);
  const prelude = rows.filter((e) => e.date < START);
  const years: string[] = [];
  for (const e of main) {
    const y = e.date.slice(0, 4);
    if (years.indexOf(y) < 0) years.push(y);
  }
  const py = prelude.map((e) => e.date.slice(0, 4)).sort();
  const span = py.length > 0 ? py[0] + "–" + py[py.length - 1] : "";
  const qs = (kk: string, mj: boolean, up: boolean, lb: string) => {
    const parts: string[] = [];
    if (kk !== "") parts.push("k=" + kk);
    if (lb !== "") parts.push("lab=" + lb);
    if (mj) parts.push("major=1");
    if (up) parts.push("order=asc");
    return parts.length > 0 ? "/timeline?" + parts.join("&") : "/timeline";
  };

  return (
    <Shell tab="news" q="">
      <main>
        <SubNav items={SUB_NEWS} on="timeline" />
        <div class="bar" id="tltop">
          <input type="checkbox" id="tlf" class="tlf-toggle" />
          <label for="tlf" class="tlf-label">filters{k !== "" || lab !== "" ? " · " + [k, lab].filter((x) => x !== "").join(", ") : ""}</label>
          <div class="tlf-body">
          <div class="chips" role="group" aria-label="Type">
            <a href={qs("", major, asc, lab)} class={k === "" ? "chip on" : "chip"}>all</a>
            {KINDS.map((x) => (
              <a href={qs(x, major, asc, lab)} class={k === x ? "chip on k-" + x : "chip k-" + x}>{x}</a>
            ))}
          </div>
          <div class="chips labs" role="group" aria-label="Model family">
            <a href={qs(k, major, asc, "")} class={lab === "" ? "chip on" : "chip"}>any lab</a>
            {LABS.map((x) => (
              <a href={qs(k, major, asc, x.lab)} class={lab === x.lab ? "chip on" : "chip"} title={x.lab}><img class="ico sm" src={x.logo} alt="" width="14" height="14" />{x.name}</a>
            ))}
          </div>
          </div>
          <div class="seg" role="group" aria-label="Importance">
            <a href={qs(k, false, asc, lab)} class={!major ? "on" : ""}>everything <b>{all.length}</b></a>
            <a href={qs(k, true, asc, lab)} class={major ? "on" : ""}>major only</a>
          </div>
          <div class="seg" role="group" aria-label="Order">
            <a href={qs(k, major, false, lab)} class={!asc ? "on" : ""}>newest first</a>
            <a href={qs(k, major, true, lab)} class={asc ? "on" : ""}>oldest first</a>
          </div>
          {asc ? <a class="tljump" href="#tlend">↓ go to latest</a> : <a class="tljump" href="#start">↓ go to the beginning</a>}
        </div>
        <div class={asc ? "tl tlasc" : "tl"}>
          {asc && prelude.length > 0 && (
            <details class="tlpre" id="start">
              <summary>prelude · how we got here <span>({span}, {prelude.length} events)</span></summary>
              <ol class="tlev">
                {prelude.map((e) => <TlRow e={e} date={monthYear(e.date)} refs={refs} />)}
              </ol>
            </details>
          )}
          {asc && star && <TlStar e={star} refs={refs} />}
          {years.map((y) => (
            <section class="tly">
              <h2 class="tlyear">{y}</h2>
              <ol class="tlev">
                {main.filter((e) => e.date.slice(0, 4) === y).map((e) => <TlRow e={e} date={when(e.date)} refs={refs} />)}
              </ol>
            </section>
          ))}
          {!asc && star && <TlStar e={star} refs={refs} />}
          {!asc && prelude.length > 0 && (
            <details class="tlpre" id="start">
              <summary>prelude · how we got here <span>({span}, {prelude.length} events)</span></summary>
              <ol class="tlev">
                {prelude.map((e) => <TlRow e={e} date={monthYear(e.date)} refs={refs} />)}
              </ol>
            </details>
          )}
        </div>
        {rows.length === 0 && !star && <p class="empty">nothing matches.</p>}
        <p class="tljump end" id="tlend"><a href="#tltop">{asc ? "↑ back to start" : "↑ latest"}</a></p>
      </main>
    </Shell>
  );
}
