import { isSafeSourceHref, pageHref, type AskResponse } from "./ask-shared";

// The page a visitor gets when the Ask form is posted without JavaScript.

function escapeHtml(text: string) {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

const style = `
@font-face { font-family: "Hanken Grotesk"; src: url("/fonts/hanken-grotesk.woff2") format("woff2"); font-weight: 100 900; font-display: swap; }
:root { color-scheme: light dark; --paper: #e9e4da; --raised: #f2eee5; --ink: #2c2a25; --muted: #5f5a50; --line: #cdc5b6; --accent: #8a3f26; }
@media (prefers-color-scheme: dark) { :root { --paper: #171614; --raised: #22201d; --ink: #e7e3d9; --muted: #aaa497; --line: #37342e; --accent: #e3a888; } }
* { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; text-size-adjust: 100%; }
body { margin: 0; background: var(--paper); color: var(--ink); font: 400 1.0625rem/1.6 "Hanken Grotesk", system-ui, sans-serif; overflow-wrap: break-word; }
main { max-width: 42.5rem; margin: 0 auto; padding: .75rem 1.25rem 4rem; }
a { color: var(--accent); text-decoration-thickness: 1px; text-decoration-color: color-mix(in srgb, currentColor 40%, transparent); text-underline-offset: .24em; }
a:hover { text-decoration-color: currentColor; }
:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
.home { display: inline-flex; align-items: center; min-height: 2.5rem; color: var(--muted); font-size: .9rem; font-weight: 500; text-decoration: none; }
h1 { margin: 3.5rem 0 1.25rem; font-size: 1.3rem; line-height: 1.35; font-weight: 620; letter-spacing: -.012em; text-wrap: balance; }
h2 { display: flex; align-items: center; gap: .9rem; margin: 2.5rem 0 .5rem; color: var(--muted); font-size: .95rem; font-weight: 600; }
h2::after { content: ""; flex: 1; border-top: 1px solid var(--line); }
.answer { white-space: pre-line; text-wrap: pretty; }
ul { margin: 0; padding: 0; list-style: none; font-size: .9375rem; }
li a { display: inline-block; padding: .4rem 0; }
form { margin-top: 3rem; }
label { display: block; margin-bottom: .5rem; font-weight: 560; }
.row { display: flex; gap: .5rem; }
input, button { min-height: 2.75rem; border: 1px solid var(--line); border-radius: .6rem; font: inherit; font-size: 1rem; }
input { flex: 1; min-width: 0; padding: 0 .75rem; background: var(--raised); color: var(--ink); }
button { padding: 0 1.1rem; border-color: var(--ink); background: var(--ink); color: var(--paper); font-weight: 560; cursor: pointer; }
.more { margin-top: 1.5rem; }
.more a { display: inline-flex; align-items: center; min-height: 2.5rem; }
`;

export function renderPlainAnswer(question: string | null, result: AskResponse): string {
  const sources = result.sources.filter(({ href }) => isSafeSourceHref(href)).map(({ title, href }) => {
    const url = href.startsWith("#") ? "/" + pageHref(href) : href;
    return `<li><a href="${escapeHtml(url)}">${escapeHtml(title)}</a></li>`;
  });
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ask about my work · Shivam Chavan</title>
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<style>${style}</style></head><body><main>
<a class="home" href="/">Shivam Chavan</a>
<h1>${escapeHtml(question || "Ask about my work")}</h1>
<p class="answer">${escapeHtml(result.ok ? result.answer : result.message)}</p>
${sources.length ? `<h2>Sources</h2><ul>${sources.join("")}</ul>` : ""}
<form action="/api/ask" method="post">
<label for="ask-question">Ask another question</label>
<div class="row"><input id="ask-question" name="question" type="text" maxlength="500" required placeholder="Ask me anything. Go on…"><button type="submit">Ask</button></div>
</form>
<p class="more"><a href="/#projects">Browse projects</a></p>
</main></body></html>`;
}
