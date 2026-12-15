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
    <button type="button" class="themetog" aria-label={light ? "Switch to dark theme" : "Switch to light theme"} title={light ? "dark theme (t)" : "light theme (t)"} onClick={() => apply(!light)}>
      {light ? (
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"></path></svg>
      ) : (
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="4.5" fill="none" stroke="currentColor" stroke-width="2"></circle><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"></path></svg>
      )}
    </button>
  );
}
