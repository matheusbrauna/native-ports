## What this changes

<!-- Adding a port? Link its repository and say which game and console it covers. -->

## Checklist for catalog changes

- [ ] The repository is a native port (static recompilation or native execution), not a tool, list, decompilation or emulator.
- [ ] It has real changes of its own (not an untouched fork).
- [ ] The `tier` repeats what the project's README declares, and `source` quotes it. If the README declares nothing, the tier is `unrated` and `source` is `null`.
- [ ] Notes are filled in both `en` and `pt-br`.
- [ ] Any `steamDeck` record was entered by a person: `tested`/`declared` require a person's confirmation, the automatic triage writes only hidden `pending`, and the quote is literal and names the Steam Deck. `pending`/`stale` stay unpublished.
- [ ] New user-facing text exists in English and Brazilian Portuguese.
- [ ] Nothing here links game files, ROMs, disc images, firmware or keys.
- [ ] `npm run validate` passes locally (the PR check runs it too).
