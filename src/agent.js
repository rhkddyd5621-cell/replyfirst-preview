// agent.js — LLM-pluggable answer engine grounded in spa knowledge.
// Pure async function, immutable inputs, zero external deps, ES modules.
//
// llm injection contract:
//   async (prompt: string) => string
//   — pass any model wrapper; omit to use the deterministic fallback.
//
// Return shape:
//   { reply: string, used: number[], booking: boolean }

import { findRelevant } from "./knowledge.js";

const BOOKING_SIGNALS = [
  "book", "appointment", "reserve", "schedule", "available",
  "opening", "slot", "consult", "sign up", "sign me up",
  "when can", "weekend", "today", "tomorrow",
];

const INTEREST_SIGNALS = [
  "price", "cost", "how much", "interested", "want", "like to",
  "tell me", "more info", "information", "deal", "discount",
  "special", "offer", "treat", "service", "botox", "filler",
  "laser", "facial", "what do you", "do you do", "hurt", "pain",
  "downtime", "results", "how long", "last",
];

/**
 * Detect whether a question signals booking intent or general interest.
 * Returns { booking: boolean, interest: boolean }.
 * @param {string} q
 * @returns {{ booking: boolean, interest: boolean }}
 */
function detectIntent(q) {
  const lower = (q ?? "").toLowerCase();
  const booking = BOOKING_SIGNALS.some((s) => lower.includes(s));
  const interest = booking || INTEREST_SIGNALS.some((s) => lower.includes(s));
  return { booking, interest };
}

/**
 * Build the grounded LLM prompt from retrieved knowledge entries and the question.
 * @param {string} question
 * @param {Array<object>} entries
 * @param {string} spaName
 * @param {string} bookingUrl
 * @returns {string}
 */
function buildPrompt(question, entries, spaName, bookingUrl) {
  const context = entries
    .map((e) => {
      if (e.q && e.a) return `Q: ${e.q}\nA: ${e.a}`;
      if (e.a) return `Info: ${e.a}`;
      return `Info: ${e.text}`;
    })
    .join("\n\n");

  return [
    `You are a friendly AI assistant for ${spaName}, a medical spa.`,
    `Answer the customer's question using ONLY the information below.`,
    `Be warm, concise (2-3 sentences), and always end with an invitation to book a consult at: ${bookingUrl}`,
    ``,
    `--- SPA KNOWLEDGE ---`,
    context,
    `--- END KNOWLEDGE ---`,
    ``,
    `Customer question: ${question}`,
    `Your reply:`,
  ].join("\n");
}

/**
 * Compose a deterministic reply from retrieved entries (no LLM required).
 * @param {string} question
 * @param {Array<object>} entries
 * @param {{ booking: boolean, interest: boolean }} intent
 * @param {string} bookingUrl
 * @param {string} spaName
 * @returns {string}
 */
function deterministicReply(question, entries, intent, bookingUrl, spaName) {
  if (entries.length === 0) {
    const nudge = intent.interest
      ? ` Book a free consult and our team will walk you through everything: ${bookingUrl}`
      : "";
    return `Thanks for reaching out to ${spaName}! I don't have specific details on that yet.${nudge}`;
  }

  // Use the top entry's answer / text as the core reply.
  const top = entries[0];
  const core = top.a ?? top.text ?? "";

  // Append secondary details if a second entry adds unique content.
  let extra = "";
  if (entries.length > 1) {
    const second = entries[1];
    const secondText = second.a ?? second.text ?? "";
    if (secondText && secondText !== core) {
      extra = " " + secondText;
    }
  }

  const nudge =
    intent.interest && bookingUrl
      ? ` Ready to take the next step? Book your consult here: ${bookingUrl}`
      : "";

  return (core + extra + nudge).trim();
}

/**
 * Answer a customer question grounded in the spa's knowledge base.
 *
 * @param {{
 *   question: string,
 *   kb: object,                        — from buildKnowledge()
 *   llm?: (prompt: string) => Promise<string>,
 *   bookingUrl?: string,
 *   spaName?: string,
 *   limit?: number,
 * }} params
 * @returns {Promise<{ reply: string, used: number[], booking: boolean }>}
 */
export async function answer({
  question,
  kb,
  llm,
  bookingUrl = "",
  spaName = "our spa",
  limit = 3,
}) {
  // Input validation
  if (typeof question !== "string" || question.trim().length === 0) {
    throw new TypeError("answer: question must be a non-empty string");
  }
  if (!kb || !Array.isArray(kb.entries)) {
    throw new TypeError("answer: kb must be a knowledge base built with buildKnowledge()");
  }
  if (llm !== undefined && typeof llm !== "function") {
    throw new TypeError("answer: llm must be an async function or undefined");
  }

  const relevant = findRelevant(kb, question, { limit });
  const used = relevant.map((e) => e.id);
  const intent = detectIntent(question);

  let reply;

  if (typeof llm === "function") {
    const prompt = buildPrompt(question, relevant, spaName, bookingUrl);
    const raw = await llm(prompt);
    if (typeof raw !== "string" || raw.trim().length === 0) {
      throw new TypeError("answer: llm must return a non-empty string");
    }
    reply = raw.trim();
  } else {
    reply = deterministicReply(question, relevant, intent, bookingUrl, spaName);
  }

  return Object.freeze({ reply, used, booking: intent.booking });
}
