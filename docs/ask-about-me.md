# Ask about my work

Ask is Shivam's wingman: it talks to a visitor about him, warmly and with some charm. It answers every question, and its claims about Shivam come from `lib/profile-facts.ts`.

## How a question is answered

In `app/api/ask/route.ts`, in this order:

1. **Request checks.** Same origin, a body holding only `question` (at most 2 KB as JSON), 1 to 500 characters, no hidden control characters, and a three-second input deadline.
2. **Unsafe questions** (role override, secret extraction) get a refusal.
3. **Offered questions.** The three buttons on the page have fixed answers in `lib/ask.ts`.
4. **Written lines.** Common questions (greetings, salary, notice period, weakness and so on, with some Hinglish and Hindi) have hand-written answers in `lib/ask-lines.ts`. A pattern must match the whole question, so work questions go on to the model.
5. **Limiter.** Only questions that would reach Groq count: four a minute per client, five in total, per server instance.
6. **The model writes the answer.** It receives up to eight facts matched to the question, or a default set when nothing matches, and returns `{"answer", "factIds"}` under a strict JSON schema, with no tools.
7. **Server checks.** Dashes used as punctuation become commas. Then: at most 700 characters; no control characters, HTML, links (other than lingo.dev) or other email addresses; every digit number must appear in the supplied facts or the question; fact ids must be ones that were sent. Source links are built by the server from those ids.
8. **Fallback.** If both models fail, the visitor gets one of five openers and the best matched fact.

Steps 3 and 4 need no key and no quota. Without JavaScript the form posts to the same route and gets a plain HTML page.

## Models and configuration

```dotenv
GROQ_API_KEY=your-server-key
```

The models are fixed in code and no setting changes them. `openai/gpt-oss-120b` is tried first; on a rate limit, error or failed check `openai/gpt-oss-20b` is tried once, inside the same 15-second deadline (the first try gets at most 9 seconds of it).

The key is server-only and is sent only in the authorization header to Groq. Groq's account quotas apply, can be low, and are counted per model.

## What the checks cannot do

The server can reject links, markup, foreign addresses and unknown numbers. It cannot tell whether an ordinary sentence is true, so the model can still say something wrong. The prompt forbids inventing, and the written lines exist so that the likely questions never depend on it. Question screening is pattern-based and can be bypassed. Facts need re-review when code or profile details change.

## Adding a written line

Add it to `lib/ask-lines.ts`, keep the pattern narrow, check every claim against the facts, and add questions that should and should not hit it to `tests/ask.test.mjs`.

## Verification

```sh
npm test
npm run typecheck
```

Provider replies in the tests are fixtures.
