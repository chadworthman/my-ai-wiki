import { db } from "spacepress/server";
import { Shell } from "../../components/ui";
import { NewBadge } from "../../components/ui";
import { FavStar } from "../../components/FavStar";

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

export default async function Links() {
  const all = await db.links.list({ orderBy: { sort: "asc" }, limit: 1000 });
  return (
    <Shell tab="links" q="">
      <main>
        <h2 class="sec">open-source repos</h2>
        <div class="linkgrid">
          {REPOS.map((g) => (
            <section class="box">
              <h2>{g.label}</h2>
              <ul class="linklist">
                {all.filter((l) => l.grp === g.key).map((l) => (
                  <li class={l.star ? "star" : ""}>
                    <span class="tcell">{l.icon && <img class="ico" src={l.icon} alt="" width="18" height="18" loading="lazy" />}<FavStar id={"link:" + l.url} kind="link" title={l.title} href={l.url} /><a href={l.url} rel="noopener" target="_blank">{l.title}</a><NewBadge on={l.fresh} /></span>
                    <span class="host">{l.url.replace("https://github.com/", "")}</span>
                    {l.note && <span class="note">{l.note}</span>}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <h2 class="sec gap">sites & channels</h2>
        <div class="linkgrid">
          {GROUPS.map((g) => (
            <section class="box">
              <h2>{g.label}</h2>
              <ul class="linklist">
                {all.filter((l) => l.grp === g.key).map((l) => (
                  <li class={l.star ? "star" : ""}>
                    <span class="tcell">{l.icon && <img class="ico" src={l.icon} alt="" width="18" height="18" loading="lazy" />}<FavStar id={"link:" + l.url} kind="link" title={l.title} href={l.url} /><a href={l.url} rel="noopener" target="_blank">{l.title}</a><NewBadge on={l.fresh} /></span>
                    <span class="host">{host(l.url)}</span>
                    {l.note && <span class="note">{l.note}</span>}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </main>
    </Shell>
  );
}
