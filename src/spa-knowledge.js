// spa-knowledge.js — Sample knowledge base for the fictional "Lumière Med Spa" demo.
// Real spas supply their own entries; this file is illustrative only.
// Entries conform to buildKnowledge({ q?, a, tags? } | { text }) shape.
// Content is descriptive, not medical advice.

export const SPA_NAME = "Lumière Med Spa";
export const BOOKING_URL = "#reserve";

/** @type {Array<{q?: string, a: string, tags?: string[]} | {text: string}>} */
export const spaKnowledge = [
  // ── Botox pricing ────────────────────────────────────────────────────────────
  {
    q: "How much does Botox cost?",
    a: "Botox at Lumière is $12 per unit. Most clients use 20–40 units per session, so a typical visit runs $240–$480. First-time clients receive $50 off their first Botox appointment.",
    tags: ["botox", "price", "cost", "units", "pricing"],
  },

  // ── Filler / lips ────────────────────────────────────────────────────────────
  {
    q: "How much does filler cost, and what areas do you treat?",
    a: "Dermal filler starts at $650 per syringe. We treat lips, cheeks, jawline, and under-eye hollows. Most lip corrections use 0.5–1 syringe; cheeks or jawline may need 1–2. An injector consult helps determine the right amount for your goals.",
    tags: ["filler", "lip", "lips", "cheeks", "jawline", "dermal", "price", "cost"],
  },

  // ── Downtime / recovery ──────────────────────────────────────────────────────
  {
    q: "Is there any downtime after treatment?",
    a: "Botox has virtually zero downtime — you can return to your day immediately, just avoid lying flat or intense exercise for about four hours. Filler may cause mild swelling or light bruising for one to two days, which is easily covered with makeup.",
    tags: ["downtime", "recovery", "bruising", "swelling", "back to work", "heal"],
  },

  // ── Does it hurt ─────────────────────────────────────────────────────────────
  {
    q: "Does it hurt?",
    a: "Most clients describe Botox as a tiny, brief pinch — the needle is very fine and sessions take about ten minutes. For filler we use a topical numbing cream, so discomfort is minimal. First-timers are often surprised at how comfortable it is.",
    tags: ["hurt", "pain", "painful", "needle", "scared", "afraid", "numbing", "comfort"],
  },

  // ── Results / longevity ──────────────────────────────────────────────────────
  {
    q: "How long do results last?",
    a: "Botox typically takes three to seven days to show and lasts three to four months. Dermal filler is visible immediately and lasts six to eighteen months depending on the area and product used. Results are natural-looking — no frozen or overdone appearance.",
    tags: ["results", "last", "how long", "longevity", "before", "after", "natural"],
  },

  // ── Treatments offered ───────────────────────────────────────────────────────
  {
    q: "What treatments do you offer?",
    a: "Lumière offers Botox, dermal filler (lips, cheeks, jawline), laser skin resurfacing, microneedling with PRP, and medical-grade facials including hydrafacials. If you tell us what you'd like to improve, we can point you to the right treatment.",
    tags: ["treatments", "services", "laser", "microneedling", "facial", "hydrafacial", "offer"],
  },

  // ── Specials / first-time offer ──────────────────────────────────────────────
  {
    q: "Do you have any specials or first-time discounts?",
    a: "Yes! First-time clients get $50 off their first Botox session. We also run monthly seasonal specials and offer simple payment plans on treatments over $500. The best way to catch current offers is to book a free consult.",
    tags: ["special", "discount", "deal", "promo", "first time", "new client", "offer", "financing"],
  },

  // ── Hours ────────────────────────────────────────────────────────────────────
  {
    q: "What are your hours?",
    a: "Lumière is open Tuesday through Friday 10am–7pm and Saturday 9am–5pm. We are closed Sundays and Mondays. Evening appointments on Thursdays are sometimes available — ask when you book.",
    tags: ["hours", "open", "when", "weekend", "saturday", "sunday", "schedule", "time"],
  },

  // ── Location ─────────────────────────────────────────────────────────────────
  {
    q: "Where are you located?",
    a: "Lumière Med Spa is located in the downtown arts district, with complimentary parking in the lot directly behind the building. The full address and a map link are included in your booking confirmation text.",
    tags: ["location", "where", "address", "parking", "directions", "located"],
  },

  // ── Booking ──────────────────────────────────────────────────────────────────
  {
    q: "How do I book an appointment or consultation?",
    a: "You can reserve your spot using our online booking link — consultations are free and there is no obligation. We typically have same-week availability. You will receive a text confirmation and a reminder the day before.",
    tags: ["book", "booking", "appointment", "reserve", "consult", "schedule", "sign up"],
  },
];
