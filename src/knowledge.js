// knowledge.js — spa content turned into a searchable knowledge base.
// Pure functions, immutable, zero external deps, ES modules.
//
// Entry shapes accepted:
//   { q?, a, tags? }   — structured Q&A pair; q is optional
//   { text }           — unstructured prose block
//
// Each entry gets a stable numeric `id` assigned at build time.

const STOP_WORDS = new Set([
  "a", "an", "the", "is", "it", "its", "in", "on", "at", "to", "do", "i",
  "of", "and", "or", "for", "my", "me", "we", "you", "be", "if", "so",
  "no", "not", "any", "are", "was", "can", "how", "what", "when", "where",
  "which", "who", "will", "with", "that", "this", "have", "has", "had",
]);

/**
 * Tokenize a string into lowercase, stop-word-filtered terms.
 * Returns a Set<string> for O(1) lookup.
 * @param {string} s
 * @returns {Set<string>}
 */
function tokenize(s) {
  if (typeof s !== "string") return new Set();
  const terms = s
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
  return new Set(terms);
}

/**
 * Derive the searchable terms for a single raw entry.
 * Combines q + a (or text) and any tags.
 * @param {object} entry
 * @returns {Set<string>}
 */
function entryTerms(entry) {
  const parts = [];
  if (typeof entry.q === "string") parts.push(entry.q);
  if (typeof entry.a === "string") parts.push(entry.a);
  if (typeof entry.text === "string") parts.push(entry.text);
  if (Array.isArray(entry.tags)) parts.push(entry.tags.join(" "));
  return tokenize(parts.join(" "));
}

/**
 * Build a knowledge base from an array of raw entries.
 * Each entry must have `a` (string) OR `text` (string).
 * Returns an immutable-style object with a frozen `entries` array.
 *
 * @param {Array<{q?: string, a?: string, tags?: string[], text?: string}>} rawEntries
 * @returns {{ entries: Array<{id: number, q?: string, a?: string, text?: string, tags?: string[], _terms: Set<string>}> }}
 */
export function buildKnowledge(rawEntries) {
  if (!Array.isArray(rawEntries)) {
    throw new TypeError("buildKnowledge: entries must be an array");
  }

  const entries = rawEntries.map((raw, idx) => {
    if (raw === null || typeof raw !== "object") {
      throw new TypeError(`buildKnowledge: entry[${idx}] must be an object`);
    }
    const hasA = typeof raw.a === "string" && raw.a.trim().length > 0;
    const hasText = typeof raw.text === "string" && raw.text.trim().length > 0;
    if (!hasA && !hasText) {
      throw new TypeError(
        `buildKnowledge: entry[${idx}] must have a non-empty 'a' or 'text' field`
      );
    }
    return Object.freeze({
      id: idx,
      ...(raw.q !== undefined ? { q: raw.q } : {}),
      ...(raw.a !== undefined ? { a: raw.a } : {}),
      ...(raw.text !== undefined ? { text: raw.text } : {}),
      ...(Array.isArray(raw.tags) ? { tags: raw.tags } : {}),
      _terms: entryTerms(raw),
    });
  });

  return Object.freeze({ entries: Object.freeze(entries) });
}

/**
 * Score a single knowledge entry against a query term set.
 * Score = number of query terms that appear in the entry's terms.
 * Bonus +0.5 per query term that also appears in `q` (title match).
 *
 * @param {{ _terms: Set<string>, q?: string }} entry
 * @param {Set<string>} queryTerms
 * @returns {number}
 */
function scoreEntry(entry, queryTerms) {
  let score = 0;
  const qTerms = entry.q ? tokenize(entry.q) : new Set();
  for (const t of queryTerms) {
    if (entry._terms.has(t)) {
      score += 1;
      if (qTerms.has(t)) score += 0.5; // title-match bonus
    }
  }
  return score;
}

/**
 * Find the most relevant entries in `kb` for a plain-text `question`.
 * Returns entries in descending score order; ties broken by insertion order.
 * Entries with score 0 are excluded (no keyword overlap found).
 *
 * @param {{ entries: Array<object> }} kb   — result of buildKnowledge()
 * @param {string} question
 * @param {{ limit?: number }} [opts]
 * @returns {Array<object>}                 — shallow-copy slice; safe to iterate
 */
export function findRelevant(kb, question, { limit = 3 } = {}) {
  if (!kb || !Array.isArray(kb.entries)) {
    throw new TypeError("findRelevant: kb must be a knowledge base built with buildKnowledge()");
  }
  if (typeof question !== "string") {
    throw new TypeError("findRelevant: question must be a string");
  }
  if (!Number.isInteger(limit) || limit < 1) {
    throw new RangeError("findRelevant: limit must be a positive integer");
  }

  const queryTerms = tokenize(question);
  if (queryTerms.size === 0) return [];

  const scored = kb.entries
    .map((entry) => ({ entry, score: scoreEntry(entry, queryTerms) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map(({ entry }) => entry);
}
