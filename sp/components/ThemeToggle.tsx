"use client";

import { useEffect, useState } from "react";

// Dark is the default. Light is opt-in, remembered per browser; "t" toggles.
export function ThemeToggle() {
  const [light, setLight] = useState(false);

  const apply = (on: boolean) => {
    setLight(on);
    if (on) document.documentElement.setAttribute("data-theme", "light");
    else document.documentElement.removeAttribute("data-theme");
    window.localStorage.setItem("wiki-theme", on ? "light" : "dark");
  };

  useEffect(() => {
    if (window.localStorage.getItem("wiki-theme") === "light") apply(true);
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (e.key === "t" && !e.metaKey && !e.ctrlKey && !e.altKey && tag !== "INPUT" && tag !== "TEXTAREA") {
        apply(document.documentElement.getAttribute("data-theme") !== "light");
      }
    };
    window.addEventListener("keydown", onKey);
  }, []);

  return (
    <button type="button" class="themetog" aria-label="Toggle light theme" title="theme (t)" onClick={() => apply(!light)}>
      {light ? "◐ light" : "◑ dark"}
    </button>
  );
}
