// demo.js — Chat widget driven by the REAL agent core (knowledge.js + agent.js).
// No scripted responses. Knowledge base built once at init; every user message
// calls answer() with the deterministic fallback (no LLM cost, $0 demo).
// All dynamic content rendered via textContent — no innerHTML on any data path.

import { buildKnowledge } from "./knowledge.js";
import { answer } from "./agent.js";
import { spaKnowledge, SPA_NAME, BOOKING_URL } from "./spa-knowledge.js";

// ── Knowledge base (built once, reused per message) ──────────────────────────
const KB = buildKnowledge(spaKnowledge);

// ── Starter chips shown on load ───────────────────────────────────────────────
const STARTER_CHIPS = [
  "How much is Botox?",
  "Does it hurt?",
  "Any openings this weekend?",
  "What's the downtime?",
  "Do you have first-time specials?",
];

// ── Mount ─────────────────────────────────────────────────────────────────────
const root = document.getElementById("demo-chat");
if (root) init(root);

// ── Helpers ───────────────────────────────────────────────────────────────────

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

// ── Widget ────────────────────────────────────────────────────────────────────

function init(container) {
  // Header — developer-controlled strings only, no user data.
  const head = el("div", "dc-head");
  head.append(
    el("span", "dc-dot"),
    document.createTextNode(` ${SPA_NAME} · `),
    el("span", "dc-live", "AI assistant"),
    el("span", "dc-tag", "live demo"),
  );

  const log = el("div", "dc-log");
  const chips = el("div", "dc-chips");

  const form = el("form", "dc-input");
  const input = el("input");
  input.placeholder = "Type like a real patient…";
  input.setAttribute("aria-label", "message");
  const sendBtn = el("button", null, "Send");
  sendBtn.type = "submit";
  form.append(input, sendBtn);

  container.append(head, log, chips, form);

  // ── Bubble renderer ─────────────────────────────────────────────────────────
  function bubble(role, text) {
    const b = el("div", `dc-b dc-${role}`, text); // textContent — safe
    log.appendChild(b);
    log.scrollTop = log.scrollHeight;
    return b;
  }

  // ── Chip renderer ───────────────────────────────────────────────────────────
  function renderChips(list) {
    chips.replaceChildren();
    for (const label of list) {
      const c = el("button", "dc-chip", label); // textContent — safe
      c.type = "button";
      c.addEventListener("click", () => send(label));
      chips.appendChild(c);
    }
  }

  // ── Send a user message and stream the agent reply ──────────────────────────
  let busy = false; // prevent overlapping async calls

  async function send(userText) {
    const t = (userText ?? "").trim();
    if (!t || busy) return;
    busy = true;

    bubble("u", t);
    chips.replaceChildren();
    input.value = "";
    input.disabled = true;
    sendBtn.disabled = true;

    // Typing indicator
    const typing = bubble("a", "• • •");

    try {
      const result = await answer({
        question: t,
        kb: KB,
        bookingUrl: BOOKING_URL,
        spaName: SPA_NAME,
      });

      typing.textContent = result.reply; // textContent — safe
      log.scrollTop = log.scrollHeight;

      // If the agent flagged booking intent, surface the booking chip prominently.
      const followUp = result.booking
        ? ["Reserve a consult →", ...STARTER_CHIPS.slice(0, 2)]
        : STARTER_CHIPS.slice(0, 3);
      renderChips(followUp);
    } catch {
      typing.textContent = "Sorry, something went wrong — please try again.";
    } finally {
      busy = false;
      input.disabled = false;
      sendBtn.disabled = false;
      input.focus();
    }
  }

  // ── Form submit ─────────────────────────────────────────────────────────────
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    send(input.value);
  });

  // ── Greeting ────────────────────────────────────────────────────────────────
  bubble(
    "a",
    `Hi! Thanks for messaging ${SPA_NAME}. I can help with pricing, booking, or any treatment questions — what are you curious about?`,
  );
  renderChips(STARTER_CHIPS);
}
