"use client";
import { useState } from "react";

// Copies a command to the clipboard and confirms for a moment.
export function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      class={done ? "copybtn done" : "copybtn"}
      aria-label="Copy command"
      title="Copy"
      onClick={() => {
        navigator.clipboard.writeText(text).then(() => {
          setDone(true);
          setTimeout(() => setDone(false), 1400);
        });
      }}
    >
      {done ? "copied" : "copy"}
    </button>
  );
}
