# T2 r2 p0 revise: report

Round 1 stands as the base (LN14): the hook ("Somebody buried the sun, and the night will not end until you dig it
back up."), the title *The Buried Sun* and the villain Aldous Stowe are unchanged. This round fixes the referee's five
findings and takes LN14's seven readings. Nothing else changed. Everything is in the gameplay lane
(`yard-trunk-lanes/gameplay`) and is not committed:

- `docs/yard/delve/story/synthesis.md`: the story, revised.
- `yard/games/delve/bible/story.ts`: the story as data, revised to match.
- `yard/games/delve/game.json`: a `hook` field beside `title`.
- `yard/packages/core/src/manifest.ts` and `yard/packages/core/test/manifest.test.ts`: the manifest reader keeps
  `hook`.
- `yard/games/delve/test/story.test.ts` (a second part) and `yard/games/delve/test/threads.test.ts` (new).
- `run/asks.jsonl`: the ask `T2-stop-page`, to the harness.

## What changed, and why

| LN14 | Referee | What changed |
|---|---|---|
| (1) Pip's thread closes on every run | finding 2 | The ending has one more panel, only on a run that did not find Pip in Act 2: "Pip climbs up out of the Salt, his lamp still lit." It names no knockers, because no spine scene introduces them. Amos's want (the house and his son back up) is now met on every run. Marl is then the one person who does not come up, so "the one loss the morning does not give back" is true. Section 4's table and text, section 1's rule 3, section 8 and the thin sample run say so. |
| (2) The pin agrees | finding 4 | The ending's second panel is now "Wren sets the pin. The eastern door swings open." Wren took the pin at Act 3's midpoint. |
| (3) Building has a place | finding 3, finding 5 | The house starts as bare boards. In each act's house scene, the player raises one of four things on it, from what was dug: the lampstone lantern, the larder, the workbench, or Tansy's shelves (6.2). What is raised is seen hanging in the well from then on. New lines, in all three house scenes, say what is built: "Bare boards. Bring me what you dig, and we'll build her up." / "Room on her for one more thing. You choose." / "Last link of the chain. One more thing to raise on her." Section 13 gives T3 the bench's built things with this world's names, all flameless. The wall is a drystone wall. The torch is lampstone. The furnace is a whetstone. A pail of daylight is the stronger light. Each is renamed, and none is dropped. Founder screen 6 (the furnace) now says its job is kept as the whetstone. |
| (4) Crafting is more than a smith with a price | reading 2 | Keld makes edges from ore, lights from lampstone, and props and walls from slate and salt-block. Each goes into the deck as a new card (6.2). She says so in *The Hanging House*: "I'll make you edges from ore, lights from lampstone, props from slate." The rule is T3's. There is no grid and no typed list (LN3). Lampstone gets a reason in the world (5.1): quartz the sun ripened until it keeps a little light. |
| (5) One night above; each place its own dark and light | reading 3 | The night above is now one night for the whole run (5.3). A table names each act's dark, what it does in a fight, the place's own light, and what a light set down does. On the Fell, the dark hides what comes at the light's edge. In the Salt, it wakes the old sea's things. In the hall, the glare leaves no shadows, so no move shows. Each act's house scene now carries one line on it, so every run hears it. Act 2's bell now rings "in the night". |
| (6) The turn's scene stays; covered hints in Act 3 before its midpoint | reading 4 | Three new hints, each with its cover in the same scene: Hester in *The Household* (spine), the Dew Room and the Warm Room (pool). Before the statement, the hints by act run 3, 4, 5, where round 1's ran 3, 4, 2. The advisory now counts 3, 4, 8. The turn's scene stays `a1.close`. |
| (7) The hook gets one home; an ask for the stop page | finding 1 | `game.json` has `hook` beside `title`. The manifest reader refused any key it did not know, so `parseManifest` now keeps an optional, non-empty `hook` (`Manifest.hook`, with the owner's dated row). The ask `T2-stop-page` asks the harness to put the title, the hook and the villain first on the theme stop's page, and says where each is read. |

**The LN4 row, corrected.** Round 1's report listed the theme's verbs as dig, craft, survive the night and go deeper,
which left building out. The verbs are dig, craft, build, survive the night and go deeper. Each one now has a place in
the story (section 1, "It carries the whole run").

## Checked

- **The stage's gate.** I ran `pnpm yard check --stage T2 --game delve --runs <scratch>` from the lane, so the verdicts
  landed outside the run folder. All 13 checks pass, including the three gates. `pieces-read-as-intended`: 51 cases,
  64 scenes over 1,000 sampled runs. `spine-must`: 18 facts and 3 bosses. `turn-teased`: 3, 4, 8.
  `collectible`: 272 routes with three pieces and 728 with four, over 10 finales, the same as round 1. No scene's day
  or slot moved. `refrains`: 317 sentences, none repeated across speakers.
- **All fifteen story rules** in `packages/lint/src/story`, run on the bible: 0 findings.
- **The regression tests**, each run against the code before its fix:
  - `threads.test.ts`, "are closed at the ending for everyone a boss harmed". It fails on round 1's bible with
    `['friend']`.
  - `threads.test.ts`, "rises act by act without the statement and the lines after it". It fails on round 1's bible:
    hints before the statement were 3, 4, 2.
  - `story.test.ts`, "is the manifest, beside the title, as one sentence", and `manifest.test.ts`, "keeps the hook
    sentence beside the title, and refuses an empty one (LN12)". Both fail on the old reader, which threw "unknown key
    'hook'".
- `vitest run games/delve/test packages/core`: 361 of 361 pass. `packages/lint` and `harness/test/new.test.ts` pass
  too. `tsc -p games/delve` and `tsc -p packages/core` are clean.
- **The new names**, checked against "Belongs to one game" and searched on the web.
  - lampstone: no game item of that name. It is kept apart from the founder's glowstone in look: pale quartz in
    veins, never yellow or orange.
  - drystone wall: a plain English term. *Vintage Story*'s "drystone" block is not on its owned row.
  - whetstone, workbench, larder, props: plain words.
  - These are in section 10.
- **Not run:** `pnpm game --game delve`. Only the integrator runs the whole-game loop. Round 1's stage-end failure,
  the loop over its budget, is a harness unit's to fix (LN14).

## Late notes (LN1 to LN14, as the file stood at my last read)

| Row | Mark | How |
|---|---|---|
| LN1 | taken | The story is still three acts, written as data that the harness's T2 gate reads and passes. |
| LN2 | not mine | The fight's turn is T3's. The story offers light as a spend and built things, and forces neither. |
| LN3 | not mine | The defining mechanic is T3's. Crafting names what is made from what, with no grid and no typed list (6.2, founder screen 4). |
| LN4 | taken | Building now has a place: the house is raised one thing an act. Crafting makes edges, lights and props. The verbs row is corrected above. |
| LN5 | not mine | It is about Four Dollars' figures, which belong to the graphics lane (ask `T1-ln5-scope`). |
| LN6 | taken | No research was repeated. The new names were checked against research.md's list. |
| LN7 | taken | Every new name is in section 10, checked against "Belongs to one game". Lampstone is kept apart from the owned glowstone. |
| LN8 | taken | No colliery noun was added: "prop" is the generic mining word. The run layer is unchanged, and the house now grows between fights. |
| LN9 | taken, the story's part | Every light added is flameless: lampstone, pale green-white. Measuring is T6's. |
| LN10 | not mine | The mechanic drafts are T3's. Section 13 renames the bench's wall, torch and furnace into this world instead of dropping them (referee finding 5). |
| LN11 | not mine | It is T1's round-2 plan. |
| LN12 | taken | The hook has one home beside the title in `game.json`, read by the one manifest reader and guarded by a test. No key carries either. The stop page is asked of the harness (`T2-stop-page`). |
| LN13 | taken | The ten items stand. The bible is revised to match the prose, and the story checks run on it. |
| LN14 | taken | Items (1) to (7), one by one, in the table above. The hook, the title and the villain are unchanged. Nothing was changed to please the loop's budget. |

## Done

I closed all five of the referee's findings and LN14's seven readings in the story and in the bible. The hook now has
one home in the manifest, and the manifest reader keeps it. I asked the harness for the stop page. Two of the referee's
faults are now held by tests that fail on round 1. The gate passes 13 of 13.

## Open, worst first

1. The theme stop's page still shows no title, hook or villain until the harness takes `T2-stop-page`.
2. Counted on the spine alone, the hints before the statement run 2, 3, 2. A run that sees few of Act 3's rooms hears
   two hints there, then the statement and two more. The bible-wide count rises (3, 4, 5), and that count is the
   check's.
3. What each thing raised on the house does, what a making costs, and how light is spent are T3's and A4's. Until they
   are set, the four raised things are names with jobs.
4. Lampstone sits close in kind to the founder's glowstone. Its look must stay pale quartz in veins (T6, G1).
5. Round 1's open items still stand: the run layer's size L and interface (T3, A4), the kit split's seeded sampling,
   rule 9 (G1), and the asks `T1-story-table` and `T2-chronology`.
