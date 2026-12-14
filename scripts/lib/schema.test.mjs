import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { CONSOLES, STEAM_DECK_STATES, checkGame, checkPort } from "./schema.mjs";

const game = (console) => ({ id: "example-game", title: "Example", console, titleIds: [] });

test("wiiu and 3ds are allowed source consoles", () => {
  assert.ok(CONSOLES.includes("wiiu"));
  assert.ok(CONSOLES.includes("3ds"));
  assert.deepEqual(checkGame(game("wiiu")), []);
  assert.deepEqual(checkGame(game("3ds")), []);
});

test("snes and gba are allowed source consoles", () => {
  assert.ok(CONSOLES.includes("snes"));
  assert.ok(CONSOLES.includes("gba"));
  assert.deepEqual(checkGame(game("snes")), []);
  assert.deepEqual(checkGame(game("gba")), []);
});

test("gb, nes, uppercase and empty consoles are rejected", () => {
  for (const console of ["gb", "nes", "SNES", ""]) {
    const errors = checkGame(game(console));
    assert.equal(errors.length, 1, console);
    assert.match(errors[0], /console must be one of/);
    assert.match(errors[0], /\bsnes\b/);
    assert.match(errors[0], /\bgba\b/);
  }
  const missing = checkGame({ id: "example-game", title: "Example", titleIds: [] });
  assert.equal(missing.length, 1);
  assert.match(missing[0], /console must be one of/);
});

test("a console outside the list is rejected", () => {
  const errors = checkGame(game("switch2"));
  assert.equal(errors.length, 1);
  assert.match(errors[0], /console must be one of/);
  assert.match(errors[0], /\bwiiu\b/);
  assert.match(errors[0], /\b3ds\b/);
});

test("the catalog type lists the same consoles as the schema", async () => {
  const catalog = await readFile(new URL("../../src/lib/catalog.ts", import.meta.url), "utf8");
  const typeLine = catalog.match(/export type Console = (.+);/)?.[1] ?? "";
  const typeIds = [...typeLine.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual([...typeIds].sort(), [...CONSOLES].sort());
  const arrayLine = catalog.match(/export const CONSOLES: Console\[] = (\[[^\]]+\]);/)?.[1];
  assert.ok(arrayLine);
  const arrayIds = JSON.parse(arrayLine);
  assert.deepEqual([...arrayIds].sort(), [...CONSOLES].sort());
});

const TODAY = new Date("2026-12-13T12:00:00Z");
const deck = (overrides = {}) => ({
  state: "tested",
  quote: "It is tested up to chapter 3 with saving and loading, including the Steam Deck.",
  recordedAt: "2026-12-13",
  version: null,
  performance: null,
  limitations: null,
  stale: false,
  ...overrides,
});
const port = (overrides = {}, gameOverrides = {}) => ({
  slug: "example-recomp",
  name: "Example Recomp",
  repo: "owner/repository",
  upstream: null,
  kind: "port",
  technique: "recomp",
  toolchain: null,
  platforms: ["steamdeck"],
  graphics: ["Vulkan"],
  games: [{ id: "example-game", tier: "ingame", source: "README: tested up to chapter 3", ...gameOverrides }],
  notes: { en: "One sentence.", "pt-br": "Uma frase." },
  ...overrides,
});
const validate = (p) => checkPort(p, new Set(["example-game"]), TODAY);

test("steamDeck: a valid record passes and an absent field passes", () => {
  assert.deepEqual(validate(port({}, { steamDeck: deck() })), []);
  assert.deepEqual(validate(port()), []);
});

test("steamDeck: empty, null, string and array are rejected", () => {
  for (const bad of [{}, null, "tested", []]) {
    const errors = validate(port({}, { steamDeck: bad }));
    assert.ok(errors.length > 0, JSON.stringify(bad));
    assert.match(errors[0], /steamDeck/);
  }
});

test("steamDeck: quote and recordedAt are required", () => {
  assert.match(validate(port({}, { steamDeck: deck({ quote: "" }) })).join(), /quote/);
  assert.match(validate(port({}, { steamDeck: deck({ quote: undefined }) })).join(), /quote/);
  assert.match(validate(port({}, { steamDeck: deck({ recordedAt: undefined }) })).join(), /recordedAt/);
});

test("steamDeck: malformed and future dates are rejected", () => {
  for (const recordedAt of ["13-12-2026", "2026/12/13", "2026-02-30", "2026-13-01"]) {
    assert.match(validate(port({}, { steamDeck: deck({ recordedAt }) })).join(), /recordedAt/, recordedAt);
  }
  assert.match(validate(port({}, { steamDeck: deck({ recordedAt: "2030-01-01" }) })).join(), /future/);
});

test("steamDeck: unknown states and wrong helper types are rejected", () => {
  for (const state of ["verified", "ok", "", undefined]) {
    assert.match(validate(port({}, { steamDeck: deck({ state }) })).join(), /state/, String(state));
  }
  assert.match(validate(port({}, { steamDeck: deck({ version: 3 }) })).join(), /version/);
  assert.match(validate(port({}, { steamDeck: deck({ stale: "false" }) })).join(), /stale/);
  assert.match(validate(port({}, { steamDeck: deck({ performance: "" }) })).join(), /performance/);
});

test("steamDeck: every state must name the Steam Deck in the quote", () => {
  const unrelated = "It works well on this handheld.";
  assert.match(validate(port({}, { steamDeck: deck({ quote: unrelated }) })).join(), /Steam Deck/);
  assert.match(validate(port({}, { steamDeck: deck({ quote: unrelated, state: "declared" }) })).join(), /Steam Deck/);
  assert.match(validate(port({}, { steamDeck: deck({ quote: unrelated, state: "pending" }) })).join(), /Steam Deck/);
});

test("steamDeck: published evidence needs the steamdeck platform; pending and stale do not", () => {
  const noDeck = ["windows", "linux"];
  assert.match(validate(port({ platforms: noDeck }, { steamDeck: deck() })).join(), /steamdeck/);
  assert.match(validate(port({ platforms: noDeck }, { steamDeck: deck({ state: "declared" }) })).join(), /steamdeck/);
  assert.deepEqual(validate(port({ platforms: noDeck }, { steamDeck: deck({ state: "pending" }) })), []);
  assert.deepEqual(validate(port({ platforms: noDeck }, { steamDeck: deck({ stale: true }) })), []);
});

test("the catalog type lists the same Steam Deck states as the schema", async () => {
  const catalog = await readFile(new URL("../../src/lib/catalog.ts", import.meta.url), "utf8");
  const typeLine = catalog.match(/export type DeckState = (.+);/)?.[1] ?? "";
  const typeIds = [...typeLine.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual([...typeIds].sort(), [...STEAM_DECK_STATES].sort());
  assert.match(catalog, /steamDeck\?: DeckEvidence;/);
});

test("English and Portuguese labels name Wii U and Nintendo 3DS", async () => {
  const i18n = await readFile(new URL("../../src/lib/i18n.ts", import.meta.url), "utf8");
  assert.equal([...i18n.matchAll(/wiiu: "Wii U"/g)].length, 2);
  assert.equal([...i18n.matchAll(/"3ds": "Nintendo 3DS"/g)].length, 2);
});

test("English and Portuguese labels name Super Nintendo and Game Boy Advance", async () => {
  const i18n = await readFile(new URL("../../src/lib/i18n.ts", import.meta.url), "utf8");
  assert.equal([...i18n.matchAll(/snes: "Super Nintendo \(SNES\)"/g)].length, 2);
  assert.equal([...i18n.matchAll(/gba: "Game Boy Advance \(GBA\)"/g)].length, 2);
});
