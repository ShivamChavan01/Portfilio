export type Theme = "light" | "dark";

export const THEME_KEY = "theme";
/** The page background in each theme, also used for the browser bar. */
export const PAPER: Record<Theme, string> = { light: "#e9e4da", dark: "#171614" };

export const isTheme = (value: unknown): value is Theme => value === "light" || value === "dark";

/** Runs in <head> before the first paint, so a stored choice never flashes. */
export const THEME_SCRIPT = `try{var t=localStorage.getItem("${THEME_KEY}");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}`;

/** The look on screen: the visitor's choice if there is one, else the system's. */
export function currentTheme(chosen: unknown, systemDark: boolean): Theme {
  return isTheme(chosen) ? chosen : systemDark ? "dark" : "light";
}
