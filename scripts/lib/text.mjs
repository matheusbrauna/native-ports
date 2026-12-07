// README text helpers shared by triage.mjs and review.mjs.

// The stored citation is plain text: links keep their label, emphasis and quote marks go.
export const unmark = (s) => s.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/^\s*>\s*/gm, "").replace(/[*_`]/g, "").replace(/\s+/g, " ").trim();

// Markdown, typography and spacing differ between a README and a model's copy of it.
export const plain = (s) =>
  unmark(s).toLowerCase().replace(/[#|\\[\]]/g, "").replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-").replace(/\s+/g, " ").trim();

// A quote counts only if it is long enough to mean something and appears in the README.
export const quoteIn = (quote, readme) => typeof quote === "string" && plain(quote).length >= 12 && plain(readme).includes(plain(quote));

// The citation stored in ports.json, minus its "README: " prefix.
export const quoteOf = (source) => (source ?? "").replace(/^README:\s*/, "");

// A playable quote has to say the game can be finished. "playable" on its own does not.
// Accents are folded first, so "início" and "inicio" take the same path as slugify.
const COMPLETION_SIGNAL = new RegExp(
  [
    // "the whole game plays like ..." is a goal, and "whole game playable 90 %" is unfinished.
    String.raw`\b(?:entire|whole|full) games?\b(?!\s+(?:files|data|dump|rom|iso|image|disc|checked|is not|is compiled|was compiled|plays like|playable\s*\|?\s*\d))`,
    String.raw`\bbeginning to end\b`,
    String.raw`\bstart to finish\b`,
    String.raw`\bend to end\b`,
    String.raw`\bcompletable\b`,
    String.raw`\bcompletavel\b`,
    String.raw`\b(?:can be|has been) (?:fully |completely )?(?:beaten|finished|completed)\b`,
    String.raw`\bfully playable\b`,
    String.raw`(?<!\d)100\s*%`,
    // End-of-game credits, not a Credits heading or a translated credits screen.
    String.raw`\b(?:the credits|end(?:ing)? credits|credits roll|to the credits|reach(?:es|ed)? the credits|creditos finais|ate os creditos)\b`,
    String.raw`\bzer(?:ar|a|ado|ada|ados|adas|avel|aveis)\b`,
    String.raw`\bdo inicio ao fim\b`,
    String.raw`\bdo comeco ao fim\b`,
    String.raw`\bjogo inteiro\b`,
  ].join("|"),
  "i",
);

const fold = (s) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function hasCompletionSignal(quote) {
  if (typeof quote !== "string") return false;
  // A denial in the same sentence ("not ... the whole game", "has not been finished") is not a signal.
  const text = fold(quote).replace(/\bnot\b[^.]{0,80}/g, " ");
  return COMPLETION_SIGNAL.test(text);
}

// A tier quote has to say how the game stands: how far it gets, or what shape the port is in.
// A tagline that is only true ("recompiled into a real PC game. No emulator.") is not a status,
// and neither is performance on its own ("runs at 60 fps"). A denial still counts ("not playable").
// Accents are folded first, so "jogável" and "capítulo" take the same path as hasCompletionSignal.
const STATUS_SIGNAL = new RegExp(
  [
    // Play, boot, menu, intro, crash — the words a status line is built from.
    String.raw`\bplay(?:s|ed|ing|able|ability)?\b`,
    String.raw`\bplay[- ]?throughs?\b`,
    String.raw`\bgameplay\b`,
    String.raw`\bjogave(?:l|is)\b`,
    String.raw`\bjogabilidade\b`,
    String.raw`\bjog(?:a|am|ar|ou|ado|ada|ados|adas)\b`,
    String.raw`\bjogo livre\b`,
    // "rodando" by itself is performance ("roda a 30 fps"). Picture, sound, or a menu makes it status.
    String.raw`\brod(?:ando|ar|am|ou|a)\b(?=[^.]{0,80}\b(?:imagem|som|controle|menu|gameplay)\b)`,
    String.raw`\bboots?\b`,
    String.raw`\bboot(?:ing|ed)\b`,
    String.raw`\binici(?:ando|ados|adas|ado|ada|am|ar|ou|a)\b`,
    String.raw`\bmenus?\b`,
    String.raw`\bintros?\b`,
    String.raw`\bintroduction\b`,
    String.raw`\bcrash(?:es|ed|ing)?\b`,
    String.raw`\bin[- ]?games?\b`,
    String.raw`\bblack screens?\b`,
    String.raw`\btela preta\b`,
    // How far a session gets. Same family as level / stage / chapter.
    String.raw`\blevels?\b`,
    String.raw`\bstages?\b`,
    String.raw`\bchapters?\b`,
    String.raw`\bfases?\b`,
    String.raw`\bcapitulos?\b`,
    String.raw`\bmissions?\b`,
    String.raw`\bmiss(?:ao|oes)\b`,
    String.raw`\bcampaigns?\b`,
    String.raw`\bcampanhas?\b`,
    String.raw`\braces?\b`,
    String.raw`\bcorridas?\b`,
    String.raw`\bmatch(?:es)?\b`,
    String.raw`\bpartidas?\b`,
    String.raw`\bbattles?\b`,
    String.raw`\bfights?\b`,
    String.raw`\bcombates?\b`,
    String.raw`\bboss(?:es)?\b`,
    String.raw`\btutorials?\b`,
    String.raw`\bareas?\b`,
    String.raw`\bepisod(?:e|es|io|ios)\b`,
    String.raw`\bopenings?\b`,
    String.raw`\btitles?\b`,
    String.raw`\bendings?\b`,
    String.raw`\breach(?:es|ed)?\b`,
    String.raw`\bstart to end\b`,
    // Maturity and testing: alpha, beta, a release, saved progress.
    String.raw`\balpha\b`,
    String.raw`\bbeta\b`,
    String.raw`\bwip\b`,
    String.raw`\bwork[- ]in[- ]progress\b`,
    String.raw`\bexperimental\b`,
    String.raw`\bearly\b`,
    String.raw`\bdemos?\b`,
    String.raw`\bplaytests?\b`,
    String.raw`\b(?:un)?finished\b`,
    String.raw`\bcomplete(?:d|ly)?\b`,
    String.raw`\bcomplet[oa]s?\b`,
    String.raw`\bstatus\b`,
    String.raw`\binvestigat(?:e|ed|ing)\b`,
    String.raw`\bdevelopment\b`,
    String.raw`\bdesenvolvimento\b`,
    String.raw`\bcomec(?:ar|a|ou|ando|ado|ada|ados|adas)\b`,
    String.raw`\btest(?:s|ed|ing)?\b`,
    String.raw`\btestad[oa]s?\b`,
    String.raw`\btestes?\b`,
    String.raw`\bverified\b`,
    String.raw`\buntested\b`,
    String.raw`\bunverified\b`,
    String.raw`\bsav(?:e|es|ed|ing)\b`,
    String.raw`\bsalv(?:amentos|amento|ando|ar|as|os|a|o)\b`,
    // "version" and "released" together, or a numbered release. A version word alone is not status.
    String.raw`\bv\d+(?:\.\d+)+\s+stable\b`,
    String.raw`\bstable\s+v?\d+(?:\.\d+)+\b`,
    String.raw`\brelease\s+v?\d+(?:\.\d+)+\b`,
    String.raw`\bpre-release\b`,
    String.raw`\bversions?\b.{0,80}?\breleased\b`,
    String.raw`\breleased\b.{0,80}?\bversions?\b`,
    String.raw`\bvers(?:ao|oes)\b.{0,80}?\blancad[oa]s?\b`,
    String.raw`\blancad[oa]s?\b.{0,80}?\bvers(?:ao|oes)\b`,
  ].join("|"),
  "i",
);

export function hasStatusSignal(quote) {
  if (typeof quote !== "string") return false;
  // Dashes and line breaks vary between a README and a model's copy of it; the words do not.
  const text = fold(quote).replace(/[–—]/g, "-").replace(/\s+/g, " ");
  return STATUS_SIGNAL.test(text) || COMPLETION_SIGNAL.test(text);
}

// The model may call a port playable because the README uses that word. Without a completion
// signal the quote cannot support playable: a new entry drops to ingame, and a review never
// raises the tier it already has. An entry that was already playable drops to ingame too,
// because this quote no longer says the game can be finished.
const TIER_RANK = { unrated: 0, wip: 1, intro: 2, ingame: 3, playable: 4 };

export function guardPlayable(proposed, quote, previous = null) {
  if (proposed !== "playable" || hasCompletionSignal(quote)) return proposed;
  if (previous == null) return "ingame";
  return (TIER_RANK[previous] ?? 0) >= TIER_RANK.ingame ? "ingame" : previous;
}
