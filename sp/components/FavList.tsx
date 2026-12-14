"use client";

import { useEffect, useState } from "react";

type Fav = { id: string; kind: string; title: string; href: string };

export function FavList() {
  const none: Fav[] = [];
  const [favs, setFavs] = useState(none);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const raw = window.localStorage.getItem("wiki-favs") || "[]";
    const list = JSON.parse(raw) as Fav[];
    list.sort((a, b) => (a.kind === b.kind ? a.title.localeCompare(b.title) : a.kind.localeCompare(b.kind)));
    setFavs(list);
    setReady(true);
  }, []);

  const remove = (id: string) => {
    const next = favs.filter((f) => f.id !== id);
    window.localStorage.setItem("wiki-favs", JSON.stringify(next));
    setFavs(next);
  };

  return (
    <section class="box favbox">
      <h2>favourites · saved in this browser</h2>
      {ready && favs.length === 0 && <p class="empty">Nothing starred yet. Tap ☆ on any term, concept, comparison, product, model or link.</p>}
      <ul class="favrows">
        {favs.map((f) => (
          <li key={f.id}>
            <span class="fkind">{f.kind}</span>
            <a href={f.href}>{f.title}</a>
            <button type="button" class="favx" aria-label={"Remove " + f.title} onClick={() => remove(f.id)}>×</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
