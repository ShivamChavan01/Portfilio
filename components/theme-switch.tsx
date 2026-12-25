"use client";

import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { currentTheme, PAPER, THEME_KEY, type Theme } from "@/lib/theme";

// The button sits at the right end of the nav row, on the text column's edge. Its room is kept from the
// first paint wherever scripts run; without them there is no button and the nav stays as it was.
const STYLE = `
.theme-slot { position: absolute; top: .75rem; left: 0; right: 0; display: flex; justify-content: flex-end; max-width: 42.5rem; height: 2.5rem; margin-inline: auto; padding-inline: 1.25rem; pointer-events: none; }
.theme-switch { display: grid; place-items: center; flex: none; width: 2.5rem; height: 2.5rem; margin: 0 -.6875rem 0 0; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--muted); cursor: pointer; pointer-events: auto; }
.theme-switch:hover { color: var(--ink); }
.theme-switch:focus-visible { outline-offset: 0; border-radius: 50%; }
@media (scripting: enabled) { header nav { padding-right: 2rem; } }
@media (scripting: enabled) and (max-width: 479.98px) { header nav a[href="#ask"] { display: none; } }
@media (prefers-reduced-motion: no-preference) { ::view-transition-old(root), ::view-transition-new(root) { animation-duration: 250ms; animation-timing-function: ease-in-out; } }
@media print { .theme-slot { display: none; } }
`;

const systemDark = () => matchMedia("(prefers-color-scheme: dark)");
const onScreen = () => currentTheme(document.documentElement.dataset.theme, systemDark().matches);
// A chosen theme overrides both browser-bar colours, whichever one the system picks.
const paintBrowserBar = (theme: Theme) =>
  document.querySelectorAll('meta[name="theme-color"]').forEach(meta => meta.setAttribute("content", PAPER[theme]));

export function ThemeSwitch() {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    const system = systemDark();
    const sync = () => setTheme(onScreen());
    sync();
    if (document.documentElement.dataset.theme) paintBrowserBar(onScreen());
    system.addEventListener("change", sync);
    return () => system.removeEventListener("change", sync);
  }, []);

  function toggle() {
    const next: Theme = onScreen() === "dark" ? "light" : "dark";
    const apply = () => {
      document.documentElement.dataset.theme = next;
      paintBrowserBar(next);
      flushSync(() => setTheme(next));
    };
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Storage is off: the choice lasts for this visit.
    }
    // A short cross-fade, so dark never snaps to light. Older browsers and reduced motion switch at once.
    if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      document.startViewTransition(apply);
    else apply();
  }

  const label = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";
  return (
    <>
      <style>{STYLE}</style>
      {theme && (
        <div className="theme-slot">
          <button type="button" className="theme-switch" aria-label={label} title={label} onClick={toggle}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {theme === "dark" ? (
                <>
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4" />
                </>
              ) : (
                <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
              )}
            </svg>
          </button>
        </div>
      )}
    </>
  );
}
