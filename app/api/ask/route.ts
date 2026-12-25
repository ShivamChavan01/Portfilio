import {
  answerLine,
  answerSuggestion,
  askGroq,
  createAskLimiter,
  findProfileFacts,
  isUnsafeQuestion,
  validateQuestion,
} from "@/lib/ask";
import { renderPlainAnswer } from "@/lib/plain-answer";
import { readBoundedJson, readBoundedText } from "@/lib/bounded-json";
import type { AskResponse } from "@/lib/ask-shared";
export const runtime = "nodejs";
export const maxDuration = 20;
const allowRequest = createAskLimiter();
export async function POST(request: Request) {
  const type = request.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase();
  const form = type === "application/x-www-form-urlencoded";
  let question: string | null = null;
  function respond(body: AskResponse, status = 200) {
    const headers = {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...(status === 429 ? { "Retry-After": "60" } : {}),
    };
    if (form) {
      return new Response(renderPlainAnswer(question, body), {
        status,
        headers: { ...headers, "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex" },
      });
    }
    return Response.json(body, { status, headers });
  }
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      const publicHost =
        request.headers.get("host") ?? new URL(request.url).host;
      const parsed = new URL(origin);
      if (
        !["http:", "https:"].includes(parsed.protocol) ||
        parsed.host !== publicHost ||
        parsed.origin !== origin
      ) {
        return respond(
          {
            ok: false,
            message: "I only flirt on home turf. Ask me from Shivam’s portfolio page.",
            sources: [],
          },
          403,
        );
      }
    } catch {
      return respond(
        {
          ok: false,
          message: "I only flirt on home turf. Ask me from Shivam’s portfolio page.",
          sources: [],
        },
        403,
      );
    }
  }
  if (request.headers.get("sec-fetch-site") === "cross-site")
    return respond({ ok: false, message: "I only flirt on home turf. Ask me from Shivam’s portfolio page.", sources: [] }, 403);
  if (!form && type !== "application/json")
    return respond({ ok: false, message: "I didn’t catch that. Send your question as JSON and we’ll talk.", sources: [] }, 415);
  try {
    const signal = AbortSignal.any([request.signal, AbortSignal.timeout(3000)]);
    if (form) {
      const data = new URLSearchParams(await readBoundedText({ body: request.body, maxBytes: 8192, signal }));
      if (data.size === 1) question = validateQuestion({ question: data.get("question") });
    } else {
      question = validateQuestion(await readBoundedJson({ body: request.body, maxBytes: 2048, signal }));
    }
  } catch {
    return respond(
      {
        ok: false,
        message:
          "That one was a lot to take in. Keep it under 500 characters and try me again.",
        sources: [],
      },
      400,
    );
  }
  if (!question)
    return respond(
      {
        ok: false,
        message: "Don’t be shy. Ask me something, between 1 and 500 characters.",
        sources: [],
      },
      400,
    );
  if (isUnsafeQuestion(question))
    return respond({ ok: false, message: "Nice try. My secrets stay mine, but I’ll happily spill everything about Shivam’s work.", sources: [] }, 403);
  // The offered and the common questions are answered by hand, without Groq or the limiter.
  const suggested = answerSuggestion(question) ?? answerLine(question);
  if (suggested) return respond({ ok: true, ...suggested });
  const key = process.env.GROQ_API_KEY?.trim() ?? "";
  const client =
    request.headers
      .get("x-forwarded-for")
      ?.split(",")[0]
      .trim()
      .slice(0, 100) || "local";
  if (key && !allowRequest(client))
    return respond(
      { ok: false, message: "Easy, I’m flattered. Give me a minute to catch my breath, then ask me again.", sources: [] },
      429,
    );
  const { answer, sources } = await askGroq({
    question,
    candidates: findProfileFacts(question),
    key,
    signal: AbortSignal.any([request.signal, AbortSignal.timeout(15000)]),
  });
  return respond({ ok: true, answer, sources });
}
