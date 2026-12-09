# Her Mark, stage 1: the client (S2, K9, K10)

Run: 2026-12-08. Worktree `yard-story`. Units S2, K9 and K10 of `docs/yard/noir/story-v3/BUILD.md` section 3.
Paths: `yard/packages/client/**`, its tests and specs, and the play page (`yard/tools/play-server/serve.ts` and its
test, S2's W25). Another builder holds S1 (content), K11 (wiki) and A8's integration in this worktree: no commit, no
`yard/package.json`, no loop step list, no `catalog.gen.ts` rebuild.

## Plan
1. Read BUILD 0 and 3, changes-from-v2 1, 6, 7, 9, STORY 7.1, 7.4, 7.5, 10.4, art-topup-6's notes. [done]
2. S2: title token, index.html, epigraph, office prop (`blotter`, `BlotterProp`, Acts 1 and 2, tooltip by act), city.ts,
   Room 9 (`strands-pen`, From the Top), Over's button, CaseCard's Act 1 call, stand-ins (draw/hub.ts), objects.ts's bills
   row, play page, comments. Tests and specs that quote them.
3. K9: `introSeen` a number; black every run; Esc to black from the freeze; seen only after the last panel; tests.
4. K10: a hand face self-hosted; a box table beside `LedgerType`; the panel player sets words on desk and stove; spec
   `gfx/input/set-words.spec.ts` at 1440x900, 1280x720, 1024x768.
5. Checks: client vitest (own files), typecheck of the client, the named e2e/gfx specs; report each.

## Decisions
- K9: the intro counts as seen the moment its last panel shows (store.ts `advancePrologue`), so Esc on panel 4 keeps it
  seen and Esc on panels 1 to 3 leaves it unseen. Esc on the freeze goes to black, Esc on black or a panel to the card.
  The test hook `load({newRun})` now presses Esc until the card (twice), as a player would.
- K10's hand face: Kalam (Indian Type Foundry, OFL 1.1), latin 400 only, vendored as one woff2 with its licence, no
  npm dependency (no lockfile change while another builder works here). Chosen from six OFL/Apache hands rendered at the
  sizes the panels play (Caveat, Kalam, Nothing You Could Do, Cedarville Cursive, Homemade Apple, Reenie Beanie): Kalam
  reads best at 14 to 20 px in violet on lilac and in grey pencil.
- The stove's X is black ink (the fountain pen's), as BUILD K10 and art-list say. STORY.md 7.1's table says "the pencil
  X"; STORY's own section 14 (critique row 7) answers with BUILD K10, so the table's word is a leftover. Not a string a
  player reads.

- K10's shape: `run/set-words.ts` holds the table (each block's blank in the painting's pixels, its lines as runs of
  print or hand, with the hand's ink), beside Over.tsx; `run/SetWords.tsx` draws one SVG the painting's size over the
  picture (slice for a cover fit, none for fill), so the words scale with it; a line wider than its blank in the face
  the browser drew shrinks to fit once the faces load. Prologue and the ending's panel player both mount it. The words
  carry `data-words="picture"`: a new word kind no screen's count holds, as STORY counts a cutscene without set words.
  LedgerType is left as built (K10 must not touch it).
- Desk band in two lines; names and the X in the hand (carbon violet), HER, MARK, WITNESS and FOURTH PCT. in print (the
  Ragman's forms printed for the Fourth's witnesses). Stove: the X in the pen's ink over "WITNESS ________" in print.
- The pages' column is in the table now (25 rows from art top-up 6's measures); no screen shows `panel/a1.pages` until
  K1 plays Act 1's close, and this branch's catalog has no such key, so the browser check covers desk and stove only.
- `panel.a3.clerk` sets no words: STORY 7.3 says "No band: the line says her name", over the kickoff's "the complaint's
  caption on the clerk panel"; and no screen shows it yet.
- The blotter's Act 2 line uses STORY 10.4's double quotes ("Keep it, ...") where BUILD S2 has single quotes.
- Ida is a new content person (S1, for the doorstep's line): the client knows her as a voice (assets/cast.ts VOICES).

## Assumed of S1 (not yet in the tree when this run started)
- Seen in the tree at 08:00: `INTRO_VERSION` exported from `@yard/content-noir` (story/index.ts), `EndingPanel.lines`
  (core events.ts), the doorstep's two lines. Coded against those.

## Log
- 08:20 S2 in: title token, index.html, epigraph, Credits via the token, office prop and BlotterProp (Acts 1, 2), city
  layout, Room 9, Over's button and the ending's two speakers, CaseCard's Act 1 call, stand-ins, the Float's glyph, the
  play page and its test, comments. Unit: test/run/her-mark.test.ts (8), set-words.test.ts (5), intro-version (7).
- 08:25 client build with YARD_ART_OUT at big-fluffy's final/B (the ten paintings). The build's sync-art rewrites
  catalog.gen.ts (4 rows: relic/float, office/prop/blotter, panel/intro/desk, panel/intro/stove); restored to HEAD at
  the end, the integrator regenerates it.
- 08:30 gfx/input: her-mark.spec (title, credits, new run, the opening's beats on two runs, the card's call),
  set-words.spec (desk, stove at 1440x900, 1280x720, 1024x768; the opening's six beats shot) and variants.spec pass on
  port 4871, one worker. Defect the spec found in my own first cut: the stove's X at 84 overflowed its line (Kalam's em
  box is 1.6 of its size); 64 now.
- 08:02 K9 in: profile, session, store, hooks' load, Prologue's comment; telling.test.ts and intro-version.test.ts pass (10).

- 09:20 frames recorded here (`pnpm game:frames --workers 2`, 2312 s, the machine's worker slots full). Client unit
  suite 593/593 with the build's catalog; gfx/input's whole input project on one worker 218/220 (the wiki's 404: no
  wiki built in this worktree; Study's scroll after an upgrade off by 10 px, deterministic, Study untouched here);
  `pnpm gfx --tag` screen:prologue, office, card, lost, won all green with their facts; e2e screens, S15 to S19, S20
  pass; run-screens fails at the base too. The set-words check now measures each word's ink (canvas measureText at the
  word's baseline, through its own matrix), so the pages' rows (pitch 36) can hold a 30 px hand.
- 09:40 catalog.gen.ts, public/audio/CREDITS.md and src/audio/manifest.gen.ts (the build's re-dated "checked") put
  back to HEAD. With the trunk's catalog the client suite is 592/593: the catalog test waits on the regenerate.

## For the integrator
- `loops/frames.ts:279`: the opening's derived frames, `["freeze", "black", "panel0", "panel3"]` to
  `["freeze", "black", "panel0", "panel1", "panel3"]` (K9's frames at panels 2 and 4; gfx/resize.ts opens panel0).
- `pnpm client:art` with `YARD_ART_OUT` at a finals folder holding top-up 6 regenerates `catalog.gen.ts`: four rows
  change (relic/float, office/prop/blotter, panel/intro/desk, panel/intro/stove for the old four).
- `games/four-dollars/art/art.test.ts:1228-1232` and `games/four-dollars/art/hub.ts` still list the old hub keys: A8's
  port of top-up 6's tool changes (the trunk keeps the game's art tables there, not in `yard/tools/art`).
- No dependency added: the hand face is a vendored woff2 with its OFL (`client/src/shared/theme/hand/`).
- The trace: the client's changes move no recorded item (no content, number or seed); S1's content hash moves it.

## Found on the way, not this story's
- `e2e/run-screens.spec.ts:24` expects a lost Over view with no `ending` field; core's OverView has `ending: []`, so it
  fails at the base too.
- `shared/ui/Tip.tsx` `checkWords` throws in development on the case card of a cold open with a key step: the symbol's
  tooltip reads "key A symbol this step takes.", which its no-key-in-words rule matches.
