"use client";

// Opens the browser print dialog; "Save as PDF" is built into every modern browser.
export function PrintButton({ label }: { label: string }) {
  return (
    <button type="button" class="printbtn" onClick={() => window.print()}>
      ⎙ {label}
    </button>
  );
}
