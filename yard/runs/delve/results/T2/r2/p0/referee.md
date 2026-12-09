# T2 r2 p0 referee: the owner table

The result held here is round 2's revision, in the gameplay lane and not committed:
`docs/yard/delve/story/synthesis.md`, `yard/games/delve/bible/story.ts`, `yard/games/delve/game.json` (the new
`hook`), `yard/packages/core/src/manifest.ts`, the tests `games/delve/test/story.test.ts`,
`games/delve/test/threads.test.ts` and `packages/core/test/manifest.test.ts`, and the ask `T2-stop-page`.

**Verdict.** One row is contradicted in part: LN7. Section 10 calls the new "whetstone" a plain word. But
research.md's "Belongs to one game" list gives Whetstone to Backpack Hero and Backpack Battles. Delve's whetstone does
what theirs does: it improves the tool beside it. Every other row is answered, or is placed at another stage and not
contradicted. LN14's seven items are all done. Three small faults are listed for the fixer, and three readings go
another way. The owner may want to overrule them before T3 builds on them.

## LN14, item by item

| Item | Verdict | Where, or what is missing |
|---|---|---|
| (1) Pip's thread closes on every run; "the one loss" made true | **answered** | The ending has a new panel for runs that did not find Pip: "Pip climbs up out of the Salt, his lamp still lit." By the sampler, 616 of 1,000 runs find him in Act 2, and the panel covers the other 384. Marl is now the only person who does not come back (§4, §8). The test is weak (finding 2). |
| (2) The pin agrees | **answered** | The bible's ending and §8 say "Wren sets the pin." Wren took the pin at `a3.mid`. |
| (3) Building has a place; §13 names the built things | **answered**, one slip | The house starts as bare boards. One thing is raised on it each act, chosen from four, and stays on show (§6.2). Lines in all three house scenes say this. §13 renames the bench's wall, torch and furnace as the drystone wall, lampstone and the whetstone, with a pail of daylight as the stronger light. None of them burns. The slip is that the whetstone is on the owned list (finding 1). The timing of the first raise is also off (finding 3). |
| (4) Crafting is more than a smith with a price | **answered** | Keld makes edges from ore, lights from lampstone, and props and walls from slate and salt-block, as new cards (§6.2). The rule is left to T3. There is no grid and no typed list (LN3). |
| (5) One night above; each place its own dark and light | **answered**, read one way | §5.3's table gives each act its dark, what that dark does in a fight, the act's own light, and a line every run hears. The dark in Acts 1 and 3 hides what enemies will do (reading 2). |
| (6) The turn stays at Act 1's close; covered hints in Act 3 before its midpoint | **answered by the check's count**, read one way | Across the whole bible, the hints before the statement now run 3, 4, 5, where round 1's ran 3, 4, 2. I ran the probe on round 1's bible and on this one and got those numbers. Counted run by run, Act 3 hears no more hints than Act 2 on 437 of 1,000 runs (reading 1). |
| (7) The hook's home; an ask for the stop page | **answered** | `game.json` has `hook` beside `title`. `parseManifest` keeps it as an optional string and refuses an empty one. Every reader of the manifest goes through that one parser. The brief generator's own `JSON.parse` ignores keys it does not know. The ask `T2-stop-page` is open to the harness and names where the title, the hook and the villain are. |

## The table

| Row | Verdict | Where, or what is missing |
|---|---|---|
| L13-story: the outline exists before the mechanic is designed | **answered** | The outline is whole and passes the gate. T3 is pending (`state.json`). §13 offers T3 light as a spend, the built things, making and the house's four raised things. It forces none of them, but see reading 2. |
| L32: research comes before design | **answered** | T1 is done and merged. Round 2 repeated no research, and only checked its new names. |
| B5.14-pieces: whatever pieces a run shows read as intended | **answered** | The gate passes (51 cases, 64 scenes over 1,000 sampled runs). Round 1's gap, Pip lost without a word on 4 runs in 10, is closed. Every new spine line names only people the spine has already met. One sample run says Keld built a larder "first thing", before anything was dug (finding 3). |
| L14: a premise in three sentences, one spine an act, links between some encounters | **answered** | Unchanged: there is one spine an act, follow-ups by act run 1, 1, 0, and two links cross acts. |
| L15: a fixed spine an act, a pool around it, Act 1's pool largest | **answered** | Spine by act 11, 10, 10. Pool 15, 10, 8. |
| L139: parallel workflows; judgment stages on the strongest model | **read another way, by the harness** | Unchanged from round 1. `harness/brief/cast.ts` gives `STRONGEST` to the premise seat alone. This referee runs on the session's model, not the strongest. LN14 did not take it up. *Overrule:* give the judge, synthesis and referee seats `STRONGEST` in `cast.ts` (the harness's file). |
| P7: every real defect gets a regression test that fails without its fix | **answered, one weak guard** | Each test this round fails on round 1. `threads.test.ts` gives `['friend']`, and hints 3, 4, 2. The hook tests fail on the old parser. But the Pip test passes with the Pip panel deleted (finding 2). The pin fix is one line of words, and a tiny fix needs no test. |
| P17: a report ends with what was done and what is open, no follow-up automation | **answered** | revise.md ends with "Done" and "Open, worst first". The story ends with "Left for later stages". Neither offers automation. |
| LN1: three acts, built through the harness | **answered** | Three acts, written as data that the T2 checks read. |
| LN2: a turn unlike Spire's | not T2's; **not contradicted** | The story sets no fight rule. |
| LN3: no rule completes a typed list with matching cards | not T2's; **not contradicted** | Making maps a material to a kind (ore to edges). No recipe, grid or list of parts (§6.2, founder screens 4 and 5). |
| LN4: digging, crafting, building, surviving | **answered** | Building now has the house and the fight's built things. Crafting is making. The verbs in §1 now include build. |
| LN5: Four Dollars' figures | not T2's | The graphics lane (ask `T1-ln5-scope`). |
| LN6: adopt the research | **answered** | Nothing repeated. |
| LN7: an original world; every name checked against "Belongs to one game" | **partly contradicted** | The whetstone is on the list's Backpack Hero / Backpack Battles row, and its use here matches theirs (finding 1). "The lampstone lantern" sits next to the list's "The Lantern" (*As We Descend*, generic word "the beacon"), and §10 does not record that check (finding 4). Lampstone is kept apart from the owned glowstone, and that holds. |
| LN8: the story whole, no colliery, the run's own layer | **answered** | No colliery noun was added. "Prop" is the plain mining word. The run layer is unchanged, and §6.4 adds what is built. |
| LN9: colour from sky, water, fog, stone and glow | the story's part **answered** | Every new light is flameless: lampstone is pale green-white. The measures are T6's. |
| LN10: the mechanic drafts and the bench | not T2's; **not contradicted** | §13 renames the bench's things instead of dropping them, which round 1's finding 5 asked for. |
| LN11: T1's round-2 plan | not T2's | |
| LN12: story first; no identifier carries the title or hook; the stop page shows hook, title, villain first | **answered** in T2's part | The hook has one home in the manifest, and a test reads it from there. No key in the bible or the pack carries a word of the title (`story.test.ts`). The page itself is the harness's, through ask `T2-stop-page`, which is open. |
| LN13: the ten items, the bible as data, blind drafts, judges on the hook | **answered** | Unchanged from round 1. The bible was revised to match the prose, and the checks run on it. |
| LN14: this round's plan | **answered** | See the table above. The hook, the title and the villain are unchanged, and nothing was changed to please the loop's budget. |

## Read another way

These readings are defensible. Each could still be overruled before T3 builds on it.

1. **LN14 (6), "the count".** The revise counts hints across the whole bible, as `story.turn-teased` does, and gets
   3, 4, 5. A player hears them one run at a time. Over 1,000 sampled runs (`dealRun`, seeds 1 to 1,000), the hints
   heard before the statement rise in every act on 474 runs. Act 3 hears no more than Act 2 on 437 runs, and fewer
   on 58. On the spine alone they run 2, 3, 2. revise.md's open item 2 says only "a run that sees few of Act 3's
   rooms" falls short, but it is closer to half of all runs. *Defensible:* the check and LN14 both use the bible-wide
   count, and Act 3 falls behind Act 2 on only 6% of runs. *Overrule:* put one covered hint in each of Act 3's three
   cold opens. Every run sees exactly one of them, which cuts Act 3 ≤ Act 2 from 437 runs to 58.
2. **The dark hides moves in Acts 1 and 3.** §5.3 and two lines every run hears turn LN14's "what the dark does"
   into hidden moves. On the Fell, "Past it, you can't see what's coming". In the hall, Tansy says "nothing shows what
   it'll do". L8's default is telegraphed intents. *Defensible:* LN10's bench names "a torch that lights hidden
   intents at night", so the maintainer has drawn this. But §11's overrule says that if T3 drops light as a spend,
   "the three house lines stay true as world lines". Tansy's line would not stay true if the hall's moves are shown.
   Lampstone's Act 3 job ("gives shadows back, so moves show") also overlaps the colour piece's job against Stowe
   (§7.4). *Overrule:* reword Tansy's line so it does not promise hidden moves, or let T3 decide which enemies hide
   their intents and fit the line to that.
3. **Building is three choices of four.** LN14 (3) asked for exactly this, so it is answered. On the story's side,
   LN4's "building" is a base upgrade, as Hades or Darkest Dungeon's hamlet have one. The block-world sense of
   building, where the player places things, rests on T3 taking up the fight's built things in §13. *Overrule:* T3 or
   the owner at stop 1.

## Findings for the fixer

1. **The whetstone is on the owned list** (worst 2, LN7). research.md's "Belongs to one game" row for Backpack Hero
   and Backpack Battles lists "Whetstone". The list's own rule says a generic word is owned only in that game's exact
   use. That use is an item that raises the damage of nearby weapons, and §13 gives delve's whetstone the same job:
   "it sets an edge on the tool beside it". §10 calls it "a plain word" and does not cite the row, and revise.md says
   the new names were checked against the list. The fix is to give the furnace's job a name that is not on the list,
   such as a hone of Fell slate, and to record the check in §10 against that row.
2. **The Pip test does not hold the Pip panel** (worst 1, P7). `threads.test.ts` counts a person as accounted for
   when the ending lists them in `names.people`. I deleted the line "Pip climbs up out of the Salt..." from this bible
   in memory and kept `friend` in `names`, and the test still passed. The fix is to require a line of the ending that
   names the person, for example by the cast's name in its text.
3. **The first raise comes before any digging** (worst 1, B5.14-pieces). §6.2 says "Each act, in the act's house
   scene, the player chooses one thing to raise on it, from what was dug". Act 1's house scene is at day 0.7, before
   the first dig at day 1. The careful run in §7.6 says "Keld built a larder onto our house first thing". The fix is to
   say the raise is made on any visit to the house in the act, as the service table already says ("once an act"), and
   change "first thing" in the sample run.
4. **"The lampstone lantern" is not checked against "The Lantern"** (worst 1, LN7). The list gives "The Lantern" to
   *As We Descend*, with "the beacon" as the generic word. My web search could not confirm that game's use. The fix is
   to record the check in §10, or use the plain words "a lampstone light" under the house.

## What I ran

- `pnpm yard check --stage T2 --game delve --runs <scratch>` from the lane: 13 of 13 pass, including the three
  gates. `turn-teased` counts 15 hints.
- `vitest run games/delve/test packages/core`: 361 of 361 pass. `tsc -p games/delve` and `tsc -p packages/core` are
  clean.
- The lane's write rules (`harness/run/lanes.ts`): `packages/core/**` and `games/delve/bible/**` belong to the
  gameplay lane, and `game.json` is in the game's own lanes. No file in the diff is on `check-files.txt`.
- A probe on round 1's bible (`git show 750f1c1e`) and this one, using `threads.test.ts`'s own predicates:
  - Round 1: `['friend']` unaccounted, hints 3, 4, 2.
  - This round: none unaccounted, hints 3, 4, 5.
  - This round with the Pip panel deleted: none unaccounted, so the test still passes.
- A probe on the lint's sampler: per-run hints before the statement (reading 1), and Pip found on 616 runs, his lamp
  on 948.
- A read of research.md's "Belongs to one game" for every name round 2 added. Two web searches, for the whetstone
  and the lantern.

## Late notes (LN1 to LN14, as the file stood at my last read)

Taken, each held in the tables above: LN1, LN4, LN6, LN7, LN8, LN9 (the story's part), LN12, LN13, LN14. Not mine,
because each is placed at another stage, and none is contradicted: LN2, LN3, LN5, LN10, LN11.

## Done

I held round 2 against all 22 rows, one by one, and against LN14's seven items. LN14 is done in full. LN7 is
contradicted in part, by one name. I list four small faults for the fixer and three readings for the owner. I reran
the gate, the tests and the type checks, and checked the revise's two test claims on round 1's bible.

## Open, worst first

1. The theme stop's page still shows no title, hook or villain until the harness takes ask `T2-stop-page`.
2. The whetstone's name (finding 1).
3. L139's reading is the harness's, and only the owner can confirm or overrule it.
4. Hidden moves in Acts 1 and 3 against L8's default, and lampstone's overlap with the colour piece. T3 decides
   (reading 2).
5. Per-run hints before the turn: Act 3 hears no more than Act 2 on 437 of 1,000 sampled runs (reading 1).
6. Light spent as a resource is close to Darkest Dungeon's light meter, which is on the owned list. T3 must make it
   delve's own rule.
7. The other three findings: the Pip test, the timing of the first raise, and the lantern's check.
