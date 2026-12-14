import { Linked, NewBadge } from "./ui";
import type { Ref } from "./ui";

export type Ev = { date: string; title: string; summary: string; kind: string; importance: number; url: string; fresh: number; lab: string };

export function TlTitle({ e }: { e: Ev }) {
  return e.url !== "" ? <a class="tltitle" href={e.url} rel="noopener" target="_blank">{e.title}</a> : <span class="tltitle">{e.title}</span>;
}

// One timeline row: date · dot on the line · body.
export function TlRow({ e, date, refs }: { e: Ev; date: string; refs: Ref[] }) {
  return (
    <li class={"imp" + e.importance}>
      <span class="tldate">{date}</span>
      <span class="tldot"></span>
      <div class="tlbody">
        <span class={"tlkind k-" + e.kind}>{e.kind}</span>
        <TlTitle e={e} />
        <NewBadge on={e.fresh} />
        <p><Linked text={e.summary} refs={refs} self="" /></p>
      </div>
    </li>
  );
}

// The ChatGPT launch: the moment the main timeline starts.
export function TlStar({ e, refs }: { e: Ev; refs: Ref[] }) {
  return (
    <section class="tlstar" id="chatgpt">
      <div class="tlsdate">Nov 30, 2022</div>
      <div class="tlsbody">
        <div class="tlslabel">the day AI reached the masses</div>
        <h2 class="tlstitle"><TlTitle e={e} /></h2>
        <p><Linked text={e.summary} refs={refs} self="" /></p>
      </div>
    </section>
  );
}
