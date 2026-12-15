"use client";

// Back / forward for the installed (home screen) app, which has no browser chrome.
// Hidden by CSS unless display-mode is standalone.
export function HistoryNav() {
  return (
    <span class="hnav">
      <button type="button" class="hbtn" aria-label="Back" title="back" onClick={() => window.history.back()}>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"></path></svg>
      </button>
      <button type="button" class="hbtn" aria-label="Forward" title="forward" onClick={() => window.history.forward()}>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"></path></svg>
      </button>
    </span>
  );
}
