"use client";

import { useEffect } from "react";

// Keeps the 10,000 ft view's company filter in the address (?co=Google), so a filtered view can be shared or bookmarked.
// The filter itself is pure CSS (radio inputs); this only reads and writes the URL.
export function MapFilterUrl() {
  useEffect(() => {
    const form = document.querySelector("form.mapf");
    if (!form) return;
    const want = (new URLSearchParams(window.location.search).get("co") || "").toLowerCase();
    if (want !== "") {
      form.querySelectorAll("label").forEach((l) => {
        if ((l.textContent || "").trim().toLowerCase() === want) {
          const input = document.getElementById(l.getAttribute("for") || "");
          if (input) (input as HTMLInputElement).checked = true;
        }
      });
    }
    form.addEventListener("change", (e) => {
      const input = e.target as HTMLInputElement;
      const label = form.querySelector('label[for="' + input.id + '"]');
      const url = new URL(window.location.href);
      if (input.id === "mf-0") url.searchParams.delete("co");
      else url.searchParams.set("co", label ? (label.textContent || "").trim() : "");
      window.history.replaceState(null, "", url.toString());
    });
  }, []);
  return <span hidden></span>;
}
