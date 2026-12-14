import { f } from "spacepress";
import { db } from "spacepress/server";
import type { PageProps } from "./$types";
import { Linked, Shell, asOf, live, SHELF } from "../../components/ui";
import { Quadrant } from "../../components/Quadrant";
import { NewBadge } from "../../components/ui";
import { FavStar } from "../../components/FavStar";
import type { Ref } from "../../components/ui";

export const metadata = { title: "my-ai-wiki · models" };

export const search = { kind: f.text().optional() };

export default async function Models({ search: params }: PageProps<typeof search>) {
  const kind = params.kind === "open" || params.kind === "closed" || params.kind === "frontier" ? params.kind : "";
  const allRaw = await db.models.list({ orderBy: { maker: "asc" }, limit: 500 });
  // never show volatile data past its shelf life
  const all = allRaw.filter((m) => m.status === "legacy" || live(m.verifiedOn || "", m.createdAt || "", SHELF.models));
  const nHidden = allRaw.length - all.length;
  const terms = await db.terms.list({ orderBy: { term: "asc" }, limit: 2000 });
  const refs: Ref[] = [];
  for (const t of terms) refs.push({ term: t.term, slug: t.slug });
  const last = await db.checks.list({ orderBy: { id: "desc" }, limit: 1 });
  const lastCheck = last[0];
  const quad = all
    .filter((m) => m.status !== "legacy" && m.qx !== null && m.qx !== undefined && m.qy !== null && m.qy !== undefined)
    .map((m) => ({ name: m.name, x: m.qx || 0, y: m.qy || 0, kind: m.kind, note: m.bestFor, icon: m.icon || "", frontier: m.frontier }));
  const quadAsOf = lastCheck ? lastCheck.checkedOn : "";

  const current = all.filter((m) => m.status !== "legacy");
  const nOpen = current.filter((m) => m.kind === "open").length;
  const nClosed = current.length - nOpen;
  const nFrontier = current.filter((m) => m.frontier === 1).length;
  const rows = current
    .filter((m) => kind === "" || m.kind === kind || (kind === "frontier" && m.frontier === 1))
    .sort((a, b) => b.frontier - a.frontier);

  return (
    <Shell tab="models" q="">
      <main>
        {quad.length > 0 && <Quadrant rows={quad} asOf={quadAsOf} />}
        <div class="bar" id="mtable">
          <div class="seg" role="group" aria-label="Kind">
            <a href="/models#mtable" class={kind === "" ? "on" : ""}>all <b>{nOpen + nClosed}</b></a>
            <a href="/models?kind=closed#mtable" class={kind === "closed" ? "on" : ""}>closed <b>{nClosed}</b></a>
            <a href="/models?kind=open#mtable" class={kind === "open" ? "on" : ""}>open weights <b>{nOpen}</b></a>
            <a href="/models?kind=frontier#mtable" class={kind === "frontier" ? "on" : ""}>frontier <b>{nFrontier}</b></a>
          </div>
          {lastCheck && (
            <p class="checked" title={lastCheck.summary}>checked <b>{lastCheck.checkedOn}</b> · {lastCheck.summary}</p>
          )}
        </div>
        {nHidden > 0 && <p class="hint stalenote">{nHidden} model{nHidden === 1 ? " is" : "s are"} hidden pending re-verification (not checked in the last {SHELF.models} days).</p>}
        <p class="wizcta"><a href="/which-model">Which model should I use? Answer four questions →</a></p>
        <p class="hint"><span class="frontb">frontier</span> = the most capable models available right now, from the labs setting the pace. See <a href="/t/frontier-model">frontier model</a>.</p>
        <section class="box">
          <table class="models">
            <thead>
              <tr><th>model</th><th>company</th><th>country</th><th>kind</th><th>ctx</th><th class="num">API $/1M in · out<span class="asof-h">as of {asOf(all.map((m) => m.updatedOn || "").concat([lastCheck ? lastCheck.checkedOn : ""]))}</span></th><th>strengths</th><th>weaknesses</th><th>best for</th></tr>
            </thead>
            <tbody>
              {rows.map((m) => (
                <tr>
                  <td data-k="model">
                    <FavStar id={"model:" + m.name} kind="model" title={m.name} href={m.url || "/models"} />
                    {m.url ? <a class="mname" href={m.url} rel="noopener" target="_blank">{m.name}</a> : <span class="mname">{m.name}</span>}
                    {m.frontier === 1 && <span class="frontb" title="one of the most capable models available right now">frontier</span>}
                    <NewBadge on={m.fresh} />
                    <span class="maker">{m.released}</span>
                    {m.kind === "open" && (m.url || m.ollama) && (
                      <span class="dl">
                        {m.url && <a href={m.url} rel="noopener" target="_blank">↓ weights</a>}
                        {m.ollama && <a href={m.ollama} rel="noopener" target="_blank">ollama</a>}
                      </span>
                    )}
                  </td>
                  <td data-k="company">{m.icon && <img class="ico" src={m.icon} alt="" width="18" height="18" loading="lazy" />}{m.maker}</td>
                  <td data-k="country" class="ctry">{m.country || ""}</td>
                  <td data-k="kind"><span class={"kind k-" + m.kind}>{m.kind}</span></td>
                  <td data-k="ctx" class="num">{m.context}</td>
                  <td data-k="API $/1M" class="num api">{m.apiIn && m.apiOut ? "$" + m.apiIn + " · $" + m.apiOut : ""}</td>
                  <td data-k="strengths" class="pro"><Linked text={m.strengths} refs={refs} self="" /></td>
                  <td data-k="weaknesses" class="con"><Linked text={m.weaknesses} refs={refs} self="" /></td>
                  <td data-k="best for">{m.bestFor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </main>
    </Shell>
  );
}
