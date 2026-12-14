"use client";

import { useEffect, useState } from "react";

// Favourites live in this browser only (localStorage "wiki-favs").
type Fav = { id: string; kind: string; title: string; href: string };

export function FavStar({ id, kind, title, href }: { id: string; kind: string; title: string; href: string }) {
  const [on, setOn] = useState(false);

  useEffect(() => {
    const raw = window.localStorage.getItem("wiki-favs") || "[]";
    const favs = JSON.parse(raw) as Fav[];
    setOn(favs.some((f) => f.id === id));
  }, []);

  const toggle = () => {
    const raw = window.localStorage.getItem("wiki-favs") || "[]";
    const favs = (JSON.parse(raw) as Fav[]).filter((f) => f.id !== id);
    if (!on) favs.unshift({ id: id, kind: kind, title: title, href: href });
    window.localStorage.setItem("wiki-favs", JSON.stringify(favs));
    setOn(!on);
  };

  return (
    <button type="button" class={on ? "fav on" : "fav"} aria-pressed={on ? "true" : "false"} aria-label={on ? "Remove from favourites" : "Add to favourites"} title={on ? "favourite" : "add to favourites"} onClick={toggle}>
      {on ? "★" : "☆"}
    </button>
  );
}
