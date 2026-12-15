# Contributing

Thanks for helping keep the catalog accurate. Most contributions are a single entry in `data/ports.json`.

## What gets listed

- A **game port** built by static recompilation or native execution, or a fork that adds a platform, a game or a meaningful feature.
- With **commits of its own**; untouched forks are left out.
- **Source code only.** Repositories that ship game files, ROMs, disc images, firmware or keys are never listed.

Tools on their own (recompilers, SDKs), curated lists, decompilations, emulators and ports whose only target is a console other than Nintendo Switch, or the browser, are out of scope. A recompilation that runs on Nintendo Switch is in scope even when Switch is its only target; record that with `"switch"` in `platforms`. Nintendo Switch 2 stays out of scope.

## Suggesting a port

The quickest way is the [submission form](../../issues/new?template=new-port.yml): paste the GitHub link. Within a day, the discover job checks whether the repo is already listed, has a model read its README, adds the drafted entry to its daily pull request and replies on the issue. The issue closes when a maintainer merges that pull request.

## Adding a port yourself

1. If the game is new, add it to `data/games.json` with its `console` (`xbox360`, `xbox`, `ps4`, `snes`, `n64`, `gamecube`, `wii`, `wiiu`, `gba`, `3ds`, `switch`, `ps1`, `ps2`, `ps3`, `psp`, `32x`, `dreamcast`, `naomi2`, `pc`). `snes` is Super Nintendo and `gba` is Game Boy Advance; NES is not `snes`, and Game Boy or Game Boy Color is neither `gba` nor `snes`. `wiiu` is Wii U and `3ds` is Nintendo 3DS. `switch` is the original Nintendo Switch, even when the game also runs on Switch 2; Switch 2 games, including Nintendo Switch 2 Editions, are not in the catalog yet. `pc` is a Windows PC original, added by a maintainer; the daily triage still leaves those out.
2. Add the port to `data/ports.json`:

```json
{
  "slug": "example-recomp",
  "name": "Example Recompiled",
  "repo": "owner/repository",
  "upstream": null,
  "kind": "port",
  "technique": "recomp",
  "toolchain": "ReXGlue",
  "platforms": ["windows", "linux", "steamdeck"],
  "graphics": ["Vulkan"],
  "games": [{
    "id": "example-game",
    "tier": "playable",
    "source": "README: playable start to finish",
    "steamDeck": {
      "state": "pending",
      "quote": "An experimental Linux x64 / Steam Deck build is available.",
      "recordedAt": "2026-12-13",
      "version": null,
      "performance": null,
      "limitations": null,
      "stale": false
    }
  }],
  "notes": { "en": "One or two sentences.", "pt-br": "Uma ou duas frases." }
}
```

The `steamDeck` example uses `pending`: agents and scripts that prepare data write only `pending`, and a person promotes the record to `declared` or `tested` after checking the quote and the game.

- `tier` repeats what the project's README declares: `playable`, `ingame`, `intro`, `wip`, or `unrated` when it states nothing. `playable` needs the README to say the game can be finished end to end. A README that only calls itself playable, reaches an early part, is a test build, or lists features and performance is not `playable`. Any tier other than `unrated` needs a `source` quoting the README.
- `kind` is `port` for standalone projects, `fork` for forks, `upstream` for a project others fork.
- Stars, last push, releases and archived state come from the GitHub API at build time; don't add them.
- `steamDeck` is optional and lives per game, not per port. Without it the site shows "No recorded Steam Deck test evidence". All text in it is a literal excerpt from the project's README; nothing is summarised or translated.

### Steam Deck evidence

The catalog distinguishes three states, and only a person publishes evidence:

| `state` | Meaning | Who may set it |
|---|---|---|
| `tested` | The README reports a run on a Steam Deck (good, partial or bad). | **A person only.** The automation never writes it. |
| `declared` | The README names a Deck build or support, without a documented run. | **A person only.** The automation never writes it. |
| `pending` | The README mentions the Steam Deck for that game; a person decides. | The daily triage. Hidden from the site. |

- The automation has exactly one outcome: a literal README fragment that names the Steam Deck becomes `pending`, whatever it says. A test, a build, a denial, a plan, a crash or a bad result all wait for a person; the automation never decides the state and never publishes.
- Only a person promotes a record in a human-reviewed pull request. Reopen the README at the `repo` link: if the run report is explicit and not contradicted elsewhere, change `state` to `tested`, set `recordedAt` to today and keep the literal quote; if it only names a build or support, use `declared`; if the record is wrong or irrelevant, remove the field.
- `quote` must appear literally in the README and name the Steam Deck. Linux, SteamOS, Bazzite, a ROG Ally or Proton alone is not a Deck mention. The code does not check which game a passage belongs to: in a multi-game port, the person who promotes the record must read the README, confirm that the passage names the correct game and use the full sentence (or table row) as the quote.
- `version`, `performance` and `limitations` are literal README excerpts or `null` ("not stated"). Do not move Windows performance numbers onto the Deck.
- `recordedAt` is the date the evidence was recorded (`YYYY-MM-DD`, not in the future). `stale: false` is the normal value; the review job sets `stale: true` only when the quote or an excerpt leaves the README, and only a person clears it after checking again. A bad result does not make a record stale.
- `tested` and `declared` need `steamdeck` in the port's `platforms`. `pending` and `stale` do not, because the site hides them.

**Resolving a record.** For `pending`, a person reads the quote and decides. For `stale`, compare the new README with the stored quote and excerpts: update them to the new literal text and set `stale: false`, or remove the field when the evidence is gone. Never clear `stale` by guessing.

3. Run `npm run validate`. The same check runs on every pull request and must pass before merging.

## Discovering new ports

A daily workflow searches the scene's GitHub topics for repositories that are not catalogued yet:

1. `scripts/discover.mjs --apply` adds the obvious misses (tools, lists, emulators, rewrites, judged from the description) to `data/discover-ignore.json` with a reason.
   Open issues labelled `submission` are read too: each names one repository, skips the star minimum and the description filters, and is answered on the issue by `scripts/answer-submissions.mjs`.
2. `scripts/triage.mjs` has a language model read each remaining README (submissions first, outside the limit), up to `TRIAGE_LIMIT` a day (20 by default). It adds accepted ports to `data/ports.json`, rejected repos to `discover-ignore.json`, and holds anything it cannot settle in `data/discover-pending.json`. The code checks every draft entry and drops a tier whose quote is not in the README. A draft `playable` whose quote does not say the game can be finished is stored as `ingame`. For Steam Deck evidence, the code ignores any state from the model: any literal README mention of the Deck becomes `pending` and is listed as hidden in the triage report, for a person to promote in a human-reviewed pull request. The automation never records `tested` or `declared`, and it does not interpret the sentence. The catalog checkbox for documented tests appears only after a person confirms the first `tested` record.
3. `scripts/review.mjs` re-checks the ports already listed. Every port, every day, without a model: the repo must still exist and not be archived, and its status quote must still be in the README. When a README changed and lost the quote, the model re-reads it and drafts the tier, quote, platforms, graphics and notes again (up to `REVIEW_LIMIT` a day, 10 by default); the pull request shows each field before and after. It also re-checks every Steam Deck quote and literal excerpt on its own, even for a port with no status quote: a quote or excerpt that left the README sets `stale: true` and is listed, and each `pending` is listed again for a person. Review never creates, promotes or hides Deck evidence because of how a result reads, and a stale record never reactivates itself. Unavailable and archived repos are only reported, never removed. `data/review-state.json` remembers which entries were verified and, for older entries that cite the README in summary, which README they describe; it does not decide Deck evidence.
4. The changes arrive as one pull request, `discover/daily`, which a person reviews before merging. The remaining candidates and the pending repos are listed in the tracking issue labelled `discover`.

Both decision files hold `{ "repo": "owner/name", "reason": "..." }`. To settle a pending repo, move it to `ports.json` or `discover-ignore.json`. Running `npm run discover` locally prints the same list without changing anything.

The model step needs an OpenAI-compatible endpoint: the repository secrets `LLM_BASE_URL` (for example `https://host/v1`) and `LLM_API_KEY`, and the variable `LLM_MODEL`. Without them the step is skipped and submissions wait unanswered. Publishing the daily pull request uses the repository secret `DISCOVER_PAT` (a fine-grained personal access token). Without that secret the job stops before it does any work.

## Code changes

Run `npm run build:offline` and check the pages you touched in both languages (`/` and `/pt-br/`). The site follows the design system in `DESIGN.md`.

By contributing you agree that code is licensed under MIT and catalog data under CC BY 4.0.
