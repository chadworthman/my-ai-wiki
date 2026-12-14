import { f } from "spacepress";
import { db } from "spacepress/server";
import type { PageProps } from "./$types";
import { Shell } from "../../components/ui";
import { NewBadge } from "../../components/ui";

export const metadata = { title: "my-ai-wiki · links" };

const GROUPS = [
  { key: "youtube", label: "youtube" },
  { key: "news", label: "news & newsletters" },
  { key: "reviews", label: "reviews & benchmarks" },
  { key: "companies", label: "companies & labs" },
  { key: "learn", label: "learn" },
];

const REPOS = [
  { key: "repo-agents", label: "multi-agent & agent frameworks" },
  { key: "repo-claude", label: "claude code ecosystem" },
  { key: "repo-memory", label: "memory, RAG & pipelines" },
  { key: "repo-local", label: "local & self-hosted inference" },
  { key: "repo-build", label: "automation & open coding agents" },
  { key: "repo-media", label: "voice, image & video" },
  { key: "repo-eval", label: "evals" },
];

function host(url: string): string {
  let h = url.replace("https://", "").replace("http://", "").replace("www.", "");
  const slash = h.indexOf("/");
  if (slash > 0) h = h.slice(0, slash);
  return h;
}

export const search = { g: f.text().optional() };

// "Nk stars on GitHub." at the end of a repo note becomes its own column
function stars(note: string): string {
  const i = note.indexOf(" stars on GitHub");
  if (i < 0) return "";
  const before = note.slice(0, i);
  const sp = before.lastIndexOf(" ");
  return before.slice(sp + 1);
}

function noteText(note: string): string {
  const i = note.indexOf(" stars on GitHub");
  if (i < 0) return note;
  const before = note.slice(0, i);
  const sp = before.lastIndexOf(" ");
  return before.slice(0, sp < 0 ? 0 : sp).trim();
}

export default async function Links({ search: params }: PageProps<typeof search>) {
  const all = await db.links.list({ orderBy: { sort: "asc" }, limit: 1000 });
  const keys = REPOS.map((x) => x.key).concat(GROUPS.map((x) => x.key));
  const g = params.g && keys.indexOf(params.g) >= 0 ? params.g : "repo-agents";
  const isRepo = g.indexOf("repo-") === 0;
  const label = REPOS.concat(GROUPS).filter((x) => x.key === g).map((x) => x.label).concat([""])[0] || "";
  const rows = all.filter((l) => l.grp === g);
  return (
    <Shell tab="links" q="">
      <main>
        <nav class="ltabs" aria-label="Link sections">
          <div class="ltrow">
            <span>open-source repos</span>
            {REPOS.map((x) => (
              <a href={"/links?g=" + x.key} class={x.key === g ? "on" : ""}>{x.label} <b>{all.filter((l) => l.grp === x.key).length}</b></a>
            ))}
          </div>
          <div class="ltrow">
            <span>sites & channels</span>
            {GROUPS.map((x) => (
              <a href={"/links?g=" + x.key} class={x.key === g ? "on" : ""}>{x.label} <b>{all.filter((l) => l.grp === x.key).length}</b></a>
            ))}
          </div>
        </nav>
        <section class="box ltable">
          <table class="surf">
            <thead>
              <tr><th>{label}</th><th>what it is</th>{isRepo && <th class="num">GitHub ★</th>}<th>{isRepo ? "repo" : "site"}</th></tr>
            </thead>
            <tbody>
              {rows.map((l) => (
                <tr class={l.star ? "star" : ""}>
                  <td data-k="name"><span class="lname">{l.icon && <img class="ico" src={l.icon} alt="" width="18" height="18" loading="lazy" />}<a class="mname" href={l.url} rel="noopener" target="_blank">{l.title}</a>{l.star === 1 && <span class="starthere">start here</span>}<NewBadge on={l.fresh} /></span></td>
                  <td data-k="what">{noteText(l.note || "")}</td>
                  {isRepo && <td data-k="stars" class="num">{stars(l.note || "")}</td>}
                  <td data-k={isRepo ? "repo" : "site"} class="lhost">{isRepo ? l.url.replace("https://github.com/", "") : host(l.url)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </main>
    </Shell>
  );
}
