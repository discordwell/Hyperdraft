# Trunk, first half (BUILD.md 2, U0 steps 2 to 5 without yard-core2)

Branch `yard-trunk` from `yard-hub` at 1ed105aa. Merges in order: yard-meta (edda6a69), yard-screen (a1f1edee), yard-wiki (fee5fb78). All runs at 4 workers or fewer (a tuning run measures in yard-core2).

## Progress

- 2026-12-07: started. No owner-late-notes.md.

## Step 1: the starting point (yard-hub 1ed105aa)

`pnpm game --workers 4` green: 150 test files, 3,118 tests; wiki:check 403 pages, rule coverage 167 of 185;
play-server 5 tests. Trace gate identical (101 items). wiki:build clean; the manual 11,992 words.

## Merge 1: yard-meta (edda6a69)

17 files conflicted. How each was read and resolved:

- Bible and rules.json: rule 101 heals 50% (gameplay) and rule 102 keeps the hub's last-act wording; rule 110 is
  "free to view" (hub) with Study upgrading 1 card (gameplay); rule 145 is the hub's, rule 146 the gameplay's; the
  change log keeps 11.23 (arrivals) and 11.24 (scry), in that order.
- SCHEMA 11: the hub's 10 was the one-panel scry, the gameplay's 10 the just-in mark. Every fixture moved to 11.
- hooks.ts: the hub's first person ("to pay me") with the gameplay's "one of his boys".
- game.ts, package.json: the play-server steps and the discover packages both; the run log and discover scripts both.
- sim imports: the hub's scry API (scryShown, legalAction) with the gameplay's openBeatIndex, CaseTier, build-value.
- harness-books and new-content tests: the hub's legalAction lookup and Act 1-only game, the gameplay's seeds. They
  hold on the merged rules.
- wiki behaviour and simulate (rule 139 checks): one claim shape. `order` (gameplay: the engine's order, flag swaps
  after step swaps) replaces `all` (hub); `swapsBack` is a list of pairs (gameplay: one action can replace several)
  and keeps the hub's root mapping for chains (Hale); case swaps are pairs too. The check walks the hub's chains (two
  orders, case swaps first) and asks the gameplay's "seen deciding and seen not holding". The flag odds are the
  gameplay's idea (each flag at even odds on every other even seed), drawn from a generator.
- hand run: re-recorded. The first seed that meets every check on the merged rules is 16 again; seed 19's file is gone.
- trace digest: re-recorded (101 of 101 differed: the gameplay's numbers and the hub's scry together).

Defects the merge brought, fixed with tests:

- discover looked a pilot's choice up in the observation's listed actions. The one-panel scry lists only a few
  answers, so a noir fight stopped at the first unlisted scry answer. Every lookup now goes through core's
  `legalAction`. Test: `packages/discover/test/scry-answer.test.ts` (fails before the fix).
- The simulated fights set flags at even odds by a hash of the flag's place, which set Ashworth's two flags together on
  every seed, so his second swap was never seen deciding and wiki:check failed. Test: behaviour.test.ts, "two flag
  swaps on one action" (fails on the old hash).
- The day off's Study sign said "Upgrade 1 cards." (the hub's client, the gameplay's Study of 1). Tiny; no test.

Tests that needed the merged world, not a fix in the game:

- truth/properties: a just-in enemy sits the enemy turn out, so its intent is checked by just-in.test.ts, not against
  this turn; one that falls before it acts may go by its own reaction (Act 3's Guest from Below). Both were sampled
  only once the walks covered three acts.
- truth/just-in: 360 random encounters (was 120); three acts' cases bring someone in during your turn about a third
  as often as Act 1's.

At c4d9f711 (merge 1): `pnpm game` green (162 files, 3,204 tests), trace gate re-recorded and identical on replay,
wiki:check clean (manual 11,992 words), discover's soak tier green (plant and probe: 9 passed, 2 expected fail,
7 min 20 s on 4 workers).

## Merge 2: yard-screen (a1f1edee)

13 files conflicted; `Board.tsx` was deleted on the hub (the office and the map replaced the board). Each screen commit:

| Commit | Kept | Dropped, and why |
|---|---|---|
| ee5bb75f one tooltip layer | The gfx:input test, rewritten for the office and the map (the board's elements are gone); `gfx-input.ts --project=input`. | The App and EncounterScreen edit: the hub made the same move (086d8569). |
| 9f575fa3 the stage's size | The `canvas` check, now allowing the hub's cap of 2.5 buffer pixels a design pixel. | The StageCanvas resize-on-land: the hub's `latest` ref and `layout` (13147d78) do it. |
| 9121780d the run's numbers | Ported to the hub's places: Study's sign reads the engine's Study (`Session.previewStudy`, built on `lookDayOff`), the days-off pips show only those left, Study's pips are left plus done, the gift says "Pick a card" on the case card, the map and the district. The test reads the Study sign. | `Board.tsx`: deleted on the hub. |
| a934809e a tell's figures | All: `standersOf` stands a told wave with no way, `clearOfFighters`, the `figures` check. The six known.ts entries the hub restored for it go. | Nothing. |
| b1667b5a a named person's painting | All. | Nothing. |
| fc4ad0f2 IN PLAY's Habits | Already on the hub as fd80a923; the hub's later rarity and peek versions stand. | Nothing new. |
| daa585ba test tiers | The client tests read recorded frames; the session soaks run in `pnpm full`. band and controls take the frames loop with the hub's scry, office and day-off handling. | The hub's three-act timeout comment on band (no whole runs now). |
| a1f1edee contrast | known.ts drops what no frame shows. | The skip of an outlined SVG numeral: the hub measures the numeral's fill against its outline, a stronger check. |

The merged rules (merge 1) broke client tests nobody had run on the gameplay branch; each now holds rule 54 or the
new numbers:

- truth.test: the chips of an enemy just in are left out of the hits that land; Talk terms brings Big Sal in just in,
  and the tag is what lands; the Swinger a spend brings in is just in, the tag whole (no "At least").
- reference.test: v2-pick-arrival's Goon is just in, nothing unknown.
- waves-held.test: the rag chute asks 2, two held; the bull a spend brings in wears no chip of this turn.
- aim-truth.test: the Ragman's 150 HP leave him at 24 after the look's line; he is put back at 14.
- read-by-eye.test: Study upgrades 1, so the defect-5 test owns the Forged Library Card.
- The arrival chip's words were false under rule 54 ("Comes in and acts this turn"): it now says he comes in and
  waits.

`pnpm game:frames` failed on the merged game: no round reached the Roofs' last beat, an Act 1 beat the graphics loop
must draw. Sampled encounters draw from three acts' cases now, so a case comes up about eight times in 600, and the
Roofs' beat 3 is reached in about one forced fight in fourteen (probe: 12 of 160). Fix: a sampled encounter can name
its case (`Where.case`, id `encounter/<skill>/<case>/<seed>/<n>`), and after a round each Act 1 case beat still
without a frame gets 40 of its case. Test: sim frames.test.ts (fails without `case`). game:frames green in 370 s on
4 workers.

At the merge 2 head: client unit tests 63 files, 425 passed; the client soak tier 6 files, 11 passed; `pnpm game`
green (162 files, 3,205 tests); trace identical; wiki:build clean.

Merge 2 committed as ac2a57b5.

## Merge 3: yard-wiki (fee5fb78)

The wiki branch rebuilt the site in skin B with the game's pictures, a player's text for every rule
(`content-noir/src/wiki/rules.ts`), a glossary and "How this game differs". It branched at 9ce6ae1e, before the hub's
one-panel scry and the gameplay's numbers, so 7 files conflicted and its player's text was stale.

- pages.ts and assets.ts: the wiki's. Ported from the hub into them: the rarity marks (now on the new card faces,
  `faces.ts`, with the game's inks, an upgraded face keeping its rarity's frame), the glossary's Rarity legend, the case
  page's `id="scene"` the pattern check reads, and the home page's note on recording runs.
- build.ts: the hub's pattern check beside the wiki's player checks; manual.ts: the wiki's opening (Augie named).
- known.ts: the hub's frame ids (the frames are recorded again for gfx); package.json: both build steps;
  content-noir index: both exports.
- The player's text, rewritten from the trunk's bible: rules 54 (just in), 85, 86, 87, 90 (the one-panel scry), 96 and
  133 (heal 3, Hard 2 and 25%), 101 (50%), 110 (Study 1, looking free), 146 (a name an encounter has shown). The
  glossary's Scry and Study, a new "Just in" term, and "How this game differs" follow. The figures check had caught
  101, 110 and 133; the rest had no figure to catch.
- The case-pays test read the heal as 5 (3 on Hard); it reads the economy now.

Fixed with a regression test (wiki patterns.test.ts): the pattern check read a page with every tag as a space, so a
term linked inside a word ("Its <a>case</a>'s step") or a symbol drawn as a glyph broke the move's words, and seven
enemies and one Scene failed though their pages print every move. Inline tags now read as nothing.

At the merge 3 head: `pnpm game` green (166 files, 3,247 tests), trace identical, wiki:check and wiki:build clean
(359 pages, the manual 11,914 words of 12,000), client unit tests 64 files, 428 passed.
