import { Linked, NewBadge } from "./ui";
import type { Ref } from "./ui";

export type GTerm = { slug: string; term: string; category: string; short: string; fresh: number };

// One glossary row. `tag` shows the category (flat search results only; sections already say it).
export function GlossRow({ t, refs, tag }: { t: GTerm; refs: Ref[]; tag: boolean }) {
  return (
    <li class={tag ? "" : "notag"}>
      <span class="tcell"><a class="term" href={"/t/" + t.slug}>{t.term}</a><NewBadge on={t.fresh} /></span>
      {tag && <span class={"tag c-" + t.category}>{t.category}</span>}
      <span class="def"><Linked text={t.short} refs={refs} self={t.slug} /></span>
    </li>
  );
}
