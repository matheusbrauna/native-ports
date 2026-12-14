// Steam Deck evidence shared by triage.mjs and review.mjs.
//
// The automation may record only "pending": a literal README fragment that names the Steam Deck
// is kept hidden for a person, whatever it says (test, support, denial, plan, bad result). Only a
// person promotes it to "declared" or "tested". Nothing here creates, promotes or hides evidence
// on its own, and a stale record never returns to the site by itself.
import { plain, quoteIn, unmark } from "./text.mjs";

const STEAM_DECK = /\bsteam\s*deck\b/;

export function namesSteamDeck(text) {
  return STEAM_DECK.test(plain(String(text ?? "")));
}

// A version, performance note or limitation is stored only when the README says it literally.
// quoteIn demands 12 characters for a full citation; a version such as "v0.2.3" needs its own check.
export function excerptIn(value, readme) {
  const text = plain(String(value ?? ""));
  return text.length >= 3 && plain(String(readme ?? "")).includes(text);
}

// The automation's only possible record: a literal mention of the Deck, hidden until a person
// reads it. It does not interpret the sentence, so a good, bad, partial, negative or planned
// result takes the same path. Missing, too short, not in the README or not naming the Deck: null.
export function automationDeckEvidence(suggestion, { readme, recordedAt = null } = {}) {
  const quote = typeof suggestion?.quote === "string" ? suggestion.quote.trim() : "";
  if (!quoteIn(quote, readme) || !namesSteamDeck(quote)) return null;
  const literal = (value) => (typeof value === "string" && excerptIn(value, readme) ? unmark(value) : null);
  return {
    state: "pending",
    quote: unmark(quote),
    recordedAt: recordedAt ?? new Date().toISOString().slice(0, 10),
    version: literal(suggestion.version),
    performance: literal(suggestion.performance),
    limitations: literal(suggestion.limitations),
    stale: false,
  };
}

// A record is current while its citation and literal excerpts are in the README. Its meaning is
// a person's call: a bad result is still a documented result, not a reason to hide it.
export function deckEvidenceInReadme(evidence, readme) {
  if (!evidence) return false;
  if (!namesSteamDeck(evidence.quote) || !quoteIn(evidence.quote, readme)) return false;
  return ["version", "performance", "limitations"].every((field) => evidence[field] == null || excerptIn(evidence[field], readme));
}

/** The site shows only a person-backed test or a declared build; pending and stale stay hidden. */
export function isDeckPublished(evidence) {
  return Boolean(evidence && !evidence.stale && (evidence.state === "tested" || evidence.state === "declared"));
}

// What a review run may do with one record. It never creates, promotes or reactivates. It marks
// stale only when the evidence can no longer be checked (repository or README missing) or its
// literal quote or excerpt left the README. A bad result is never a reason to mark it stale.
export function reviewDeckEvidence(evidence, { readme = null, repoAvailable = true, archived = false } = {}) {
  if (!evidence) return { action: "none" };
  if (evidence.stale) {
    return {
      action: "keep-stale",
      reason: readme && deckEvidenceInReadme(evidence, readme) ? "quote is back; only a person reactivates it" : "already stale; only a person reactivates it",
    };
  }
  if (!repoAvailable) return { action: "mark-stale", reason: "repository unavailable" };
  if (readme == null) return { action: "mark-stale", reason: "README unavailable" };
  if (!deckEvidenceInReadme(evidence, readme)) return { action: "mark-stale", reason: "quote or excerpt is no longer in the README" };
  if (evidence.state === "pending") return { action: "keep-pending", reason: "mentions the Steam Deck; a person decides" };
  if (archived) return { action: "keep-archived", reason: "repository archived" };
  return { action: "keep" };
}
