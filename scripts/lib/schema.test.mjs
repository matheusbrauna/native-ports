import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { CONSOLES, checkGame } from "./schema.mjs";

const game = (console) => ({ id: "example-game", title: "Example", console, titleIds: [] });

test("wiiu and 3ds are allowed source consoles", () => {
  assert.ok(CONSOLES.includes("wiiu"));
  assert.ok(CONSOLES.includes("3ds"));
  assert.deepEqual(checkGame(game("wiiu")), []);
  assert.deepEqual(checkGame(game("3ds")), []);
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

test("English and Portuguese labels name Wii U and Nintendo 3DS", async () => {
  const i18n = await readFile(new URL("../../src/lib/i18n.ts", import.meta.url), "utf8");
  assert.equal([...i18n.matchAll(/wiiu: "Wii U"/g)].length, 2);
  assert.equal([...i18n.matchAll(/"3ds": "Nintendo 3DS"/g)].length, 2);
});
