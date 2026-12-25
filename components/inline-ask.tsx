"use client";

import { useEffect } from "react";
import { isAskResponse, isSafeSourceHref, MAX_QUESTION_LENGTH, pageHref } from "@/lib/ask-shared";

export const ASK_FAILED = "I fumbled that one. Give me another go, or write to shivamrc189@gmail.com.";
const TIMEOUT = 20_000;
export type AnswerView = { text: string; sources: { title: string; href: string; external: boolean }[] };

export function usableQuestion(value: string) {
  const question = value.trim();
  return question && question.length <= MAX_QUESTION_LENGTH ? question : null;
}

export function answerView(reply: unknown): AnswerView {
  if (!isAskResponse(reply)) return { text: ASK_FAILED, sources: [] };
  return {
    text: reply.ok ? reply.answer : reply.message,
    sources: reply.sources
      .filter(({ href }) => isSafeSourceHref(href))
      .map(({ title, href }) => ({ title, href: pageHref(href), external: href.startsWith("https:") })),
  };
}

export async function requestAnswer(question: string, signal: AbortSignal, send: typeof fetch = fetch) {
  try {
    // Refusals arrive with an error status and a readable message, so the status is not checked.
    const response = await send("/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
      signal,
    });
    return answerView(await response.json());
  } catch {
    return answerView(null);
  }
}

function paragraph(className: string, text = "") {
  const element = document.createElement("p");
  element.className = className;
  element.textContent = text;
  return element;
}

function sourceList(sources: AnswerView["sources"]) {
  const list = paragraph("ask-sources");
  for (const { title, href, external } of sources) {
    const link = document.createElement("a");
    link.textContent = title;
    link.href = href;
    if (external) {
      link.target = "_blank";
      link.rel = "noopener";
    }
    list.append(link);
  }
  return list;
}

/** Answers inside the dock. Without JavaScript the same forms post to /api/ask. */
export function InlineAsk() {
  useEffect(() => {
    let inFlight: AbortController | undefined;
    const dock = () => document.querySelector<HTMLDetailsElement>("details.ask-dock");

    async function onSubmit(event: SubmitEvent) {
      const form = event.target;
      if (!(form instanceof HTMLFormElement) || (form.id !== "ask" && form.id !== "ask-suggestions")) return;
      const region = dock()?.querySelector<HTMLElement>(".ask-answer");
      const input = document.querySelector<HTMLInputElement>("#ask-question");
      if (!region || !input) return;
      event.preventDefault();
      const suggestion = event.submitter instanceof HTMLButtonElement ? event.submitter.value : "";
      const question = usableQuestion(form.id === "ask-suggestions" ? suggestion : input.value);
      if (!question || inFlight) return;
      input.value = question;

      const request = new AbortController();
      inFlight = request;
      const timeout = setTimeout(() => request.abort(), TIMEOUT);
      const buttons = [...(dock()?.querySelectorAll("button") ?? [])];
      // A disabled button drops focus to the page, which would also strand the Escape key.
      if (buttons.some((button) => button === document.activeElement)) {
        region.tabIndex = -1;
        region.focus({ preventScroll: true });
      }
      for (const button of buttons) button.disabled = true;
      region.setAttribute("aria-busy", "true");
      const status = paragraph("ask-status", "Thinking of something charming…");
      region.replaceChildren(paragraph("ask-asked", question), status);

      const view = await requestAnswer(question, request.signal);
      clearTimeout(timeout);
      inFlight = undefined;
      for (const button of buttons) button.disabled = false;
      region.removeAttribute("aria-busy");
      status.replaceWith(paragraph("ask-text", view.text), ...(view.sources.length ? [sourceList(view.sources)] : []));
      if (dock()?.open) region.scrollIntoView({ block: "nearest" });
    }

    function onClick(event: MouseEvent) {
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      const ask = dock();
      if (!link || !ask || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
      const href = link.getAttribute("href") ?? "";
      if (href === "#ask") {
        event.preventDefault();
        ask.open = true;
        document.querySelector<HTMLInputElement>("#ask-question")?.focus({ preventScroll: true });
      } else if (href.startsWith("#") && ask.contains(link) && innerWidth < 760) {
        // The open dock would cover the section the reader asked to see.
        ask.open = false;
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      const ask = dock();
      if (event.key !== "Escape" || !ask?.open || !(event.target instanceof Node) || !ask.contains(event.target)) return;
      ask.open = false;
      ask.querySelector("summary")?.focus();
    }

    document.addEventListener("submit", onSubmit);
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      inFlight?.abort();
      document.removeEventListener("submit", onSubmit);
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);
  return null;
}
