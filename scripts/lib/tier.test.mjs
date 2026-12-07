import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { guardPlayable, hasCompletionSignal, hasStatusSignal, quoteOf } from "./text.mjs";

const COMPLETION = [
  "The entire game is playable on a real Switch, but the port is not finished",
  "can be beaten",
  "fully completable",
  "from beginning to end",
  "played start to finish",
  "fully playable end to end",
  "100%",
  "played through to the credits",
  "dá para zerar",
  "do início ao fim",
  "do começo ao fim",
  "o jogo inteiro",
  "the whole game is playable",
  "the full game",
  "can be finished",
  "can be completed",
  "has been beaten",
];

const NOT_COMPLETION = [
  "Playable from boot to races, story mode and 4-player Free Race, with sound.",
  "Playable from boot to races, story mode and 4-player Free Race, with sound, on both platforms.",
  "Version 0.1.5 is playable, and it is still a test build. The story mode and fights play on a real console;",
  "Play the Xbox 360 version of LEGO Star Wars: The Complete Saga on your Nintendo Switch, as homebrew: the story, two-player co-op and saves.",
  "It runs at 60 fps.",
  "Full speed docked: 59-60 fps at 98-99.8 % game speed in the measured levels, docked with the CPU at 1785 MHz",
  "A Nintendo Switch homebrew port (.nro) of Bomberman 64: Recompiled.",
  "the whole game is compiled to AArch64 code",
  "The whole game checked 1:1 against PCSX2",
  "you need the full game files",
  "not checked through the whole game",
  "a full play-through has not been verified",
  "v1.0 = the whole game plays like the GameCube original",
  "Whole game playable | 90 %",
  "Credits - Switch 2 poster artwork",
  "messages and credits (accented letters are added to the game's font)",
  "playable",
  "jogável",
];

test("completion signals are the phrases that say the game can be finished", () => {
  for (const quote of COMPLETION) assert.equal(hasCompletionSignal(quote), true, quote);
  for (const quote of NOT_COMPLETION) assert.equal(hasCompletionSignal(quote), false, quote);
});

test("a new playable tier without a completion signal drops to ingame", () => {
  const races = "Playable from boot to races, story mode and 4-player Free Race, with sound.";
  assert.equal(guardPlayable("playable", races), "ingame");
  assert.equal(guardPlayable("playable", "Version 0.1.5 is playable, and it is still a test build"), "ingame");
  assert.equal(guardPlayable("playable", "It runs at 60 fps."), "ingame");
  assert.equal(guardPlayable("playable", null), "ingame");
});

test("a quote that says the game can be finished stays playable", () => {
  const alice = "The entire game is playable on a real Switch, but the port is not finished";
  assert.equal(guardPlayable("playable", alice), "playable");
  assert.equal(guardPlayable("playable", alice, "ingame"), "playable");
  assert.equal(guardPlayable("playable", "do início ao fim", "wip"), "playable");
});

test("review never upgrades a tier to playable without a completion signal", () => {
  const races = "Playable from boot to races, story mode and 4-player Free Race, with sound.";
  assert.equal(guardPlayable("playable", races, "ingame"), "ingame");
  assert.equal(guardPlayable("playable", races, "intro"), "intro");
  assert.equal(guardPlayable("playable", races, "wip"), "wip");
  assert.equal(guardPlayable("playable", races, "unrated"), "unrated");
  // The quote no longer supports the old playable tier, so it drops instead of staying.
  assert.equal(guardPlayable("playable", races, "playable"), "ingame");
});

test("other proposed tiers pass through", () => {
  assert.equal(guardPlayable("ingame", "It runs at 60 fps.", "wip"), "ingame");
  assert.equal(guardPlayable("unrated", "The entire game is playable", "playable"), "unrated");
  assert.equal(guardPlayable("wip", "can be beaten"), "wip");
});

const STATUS = [
  "The front end, story mode and System Link deathmatch have been played.",
  "title, profiles, Story (all 10 levels load and play, Siberia played through), Story co-op, Arcade League, Challenge, MapMaker, options, bonus trailer, memory card, sound",
  "Story (all 10 levels load and play, Siberia played through)",
  "It boots, plays the cinematics and goes through the menus into the levels.",
  "Playable from boot to races, story mode and 4-player Free Race, with sound.",
  "Jogável, em desenvolvimento. O jogo inicia, chega ao gameplay e passa pelos primeiros capítulos.",
  "The screen stays black; not playable",
  "This project is a work-in-progress, and while it is in playable state, you might experience bugs and crashes!",
  "Version 0.6.2, released.",
  "versão 1.0 lançada",
  "Gravity Rush 2 rodando no PC com imagem, som e controle, a 30 FPS estáveis.",
  "Jogo livre logo depois da criação do personagem, andando e correndo pelas ruas.",
  "release 0.7.1",
  "v1.0 stable",
  "Description: experimental",
  "do início ao fim",
  "alpha",
  "in-game",
  "fase 2",
];

const NOT_STATUS = [
  "The PS2 classic, recompiled into a real PC game. No emulator.",
  "README: The PS2 classic, recompiled into a real PC game. No emulator.",
  "Halo 2 for the original Xbox, statically recompiled into a native Mac game. No emulator.",
  "EA's SSX, running natively on Windows and Linux — up to 300 fps, up to 4K, no emulator.",
  "It runs at 60 fps.",
  "O jogo roda a 30 fps.",
  "Locked 60 FPS (deck-576p, zero stutters)",
  "60 FPS native Linux/SteamOS",
  "A Nintendo Switch homebrew port (.nro) of Bomberman 64: Recompiled.",
  "you need the full game files",
  "the whole game is compiled to AArch64 code",
];

test("a status quote says how the game stands", () => {
  for (const quote of STATUS) assert.equal(hasStatusSignal(quote), true, quote);
  for (const quote of NOT_STATUS) assert.equal(hasStatusSignal(quote), false, quote);
  assert.equal(hasStatusSignal(null), false);
  assert.equal(hasStatusSignal(undefined), false);
});

test("every catalog source says how the game stands", async () => {
  const ports = JSON.parse(await readFile(new URL("../../data/ports.json", import.meta.url), "utf8"));
  const failures = [];
  for (const port of ports) {
    for (const game of port.games ?? []) {
      if (game.source == null) continue;
      if (!hasStatusSignal(quoteOf(game.source))) failures.push(`${port.slug} / ${game.id}: ${game.source}`);
    }
  }
  assert.deepEqual(failures, []);
});
