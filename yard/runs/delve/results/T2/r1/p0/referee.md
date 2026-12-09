# T2 r1 p0 referee: the owner table

The result held here is the synthesis: `docs/yard/delve/story/synthesis.md`, `yard/games/delve/bible/story.ts`,
`yard/games/delve/test/story.test.ts` and the title in `yard/games/delve/game.json`, all in the gameplay lane and not
committed.

**Verdict.** No row is contradicted. Three rows are partly met: B5.14-pieces, LN4 and LN12. Four readings go the other
way on purpose or by the harness's design, and the owner may want to overrule them before T3 builds on them. They are
listed in "Read another way".

## The table

| Row | Verdict | Where, or what is missing |
|---|---|---|
| L13-story: the story's outline exists before the mechanic is designed | **answered** | The outline is written and passes the stage's gate. T3 has not started (`state.json`: pending). §13 offers T3 the noise bill, the daylight rule, the forge ladder and the kit's jobs. Each one has an overrule path, and the story forces none of them. |
| L32: research comes before design | **answered** | T1 is done and merged (0c2c1fab). The synthesis adopted research.md (LN6) and cites its findings by number. |
| B5.14-pieces: whatever pieces a run shows read as intended | **partly** | The gate passes, and I ran it again: 51 cases have a way in and a way out, and 64 scenes read clean over 1,000 sampled runs. The three sample runs hold together. **Missing:** Pip is taken on every run, and "You took Pip" is the Act 1 boss's reason. His thread only ends in Act 2's pool follow-up, which 616 of 1,000 sampled runs show. On the other 384 runs Pip is never heard of again. Amos's want goes unanswered, and the ending says nothing. On those runs, the document's line that Marl is "the one loss the morning does not give back" is false. Also a continuity slip: at Act 3's midpoint "a door, shut, its pin pulled. The pin lies in the dust. Wren takes it", but the ending says "Marl draws the pin". |
| L14: a premise in three sentences, one spine an act, links between some encounters | **answered** | The premise is in "On one page". There is one spine an act. Follow-ups by act: 1, 1, 0. There are links across acts too: the Wreck leads to Pip's Lamp, and the Lark is carried into Act 3. |
| L15: a fixed spine an act with a pool around it; Act 1's pool is largest | **answered** | Spine by act: 11, 10, 10. Pool by act: 15, 10, 8. |
| L139: several asks run as parallel workflows; the coordinating session and judgment stages run on the strongest model | **read another way, by the harness** | See reading 1. |
| P7: every real defect gets a regression test | **answered** | The one defect named is that draft-3's keys carried the hook's words. It has `story.test.ts`. That test passes here (games/delve/test: 5 of 5). Read as code, it fails on a key like `sun-alive`. The kit split is a property the collectible advisory measures. It is not a defect, and guarding it would mean writing a number that is not in `targets.ts`. |
| P17: a report ends with what was done and what is open, and offers no follow-up automation | **answered** | The synthesis report ends with "Done" and "Open, worst first". The story ends with "Left for later stages". Neither offers automation. |
| LN1: three acts, built through the harness's stages | **answered** | Three acts, written as data that the harness's T2 checks read. |
| LN2: a turn plays differently from Spire's | not T2's; **not contradicted** | The story sets no fight rule. Its run layer differs from Spire's map (§6.4). |
| LN3: no rule completes a typed list by playing matching cards | not T2's; **not contradicted** | There is no crafting grid (§9, founder #4). The kit has four kinds, one of each, and is found in rooms, not completed by cards. T3 must not turn the kit into a list that cards fill. |
| LN4: digging, crafting, building and surviving | **partly** | Digging (§6.1), surviving the night (Act 1) and going deeper are carried. **Building has no place in the story.** The synthesis's LN4 row lists run.json's verbs (dig, craft, survive the night, go deeper), and that list leaves building out. Crafting is read in a narrow way (reading 2). This is not contradicted, because nothing in the story forbids building, and LN10's bench has built things. |
| LN5: Four Dollars' figures | not T2's | The graphics lane (ask `T1-ln5-scope`). |
| LN6: adopt the research | **answered** | No research was repeated. |
| LN7: an original world; the title is chosen here; names checked against "Belongs to one game" | **answered** | The title is set in `game.json`. §10 checks every proper name. I searched the title again: no game, film or book is called *The Buried Sun*. |
| LN8: the story written whole, no colliery, the run's own layer | **answered** | The villain is met in Act 1's second scene. The cast recurs. Every place says why its things fight (§5.2). No colliery noun is shared with Four Dollars (§10). The run layer is your own tunnels, down one layer an act (§6.1). §6.3 says what is carried and what can be lost. |
| LN9: colour from sky, water, fog, stone and glow | the story's part is **answered** | The lights carry no flame (§5.3). The measuring is T6's. |
| LN10: the mechanic drafts and the bench | not T2's; **not contradicted** | See reading 3. |
| LN11: T1's round-2 plan | not T2's | |
| LN12: the story is decided first; no identifier carries the title or the hook; the theme stop's page shows the hook, title and villain first | **partly** | The hook, title and villain are decided and lead synthesis.md. Each draft states its hook in one sentence, though draft-4's runs 34 words over three clauses. Judges rows and bold ranked on the hook first. Buildable read the hook through its own lens and left tone to the other two. No key in `games/delve` carries "buried" or "sun", and the test guards it. **Missing:** the theme stop's page. `harness/stop/page.ts` and `read.ts` have no hook, title or villain field. The bible holds the hook object's words but not the hook sentence, and no ask asks for either. The synthesis read "the theme stop's page" as synthesis.md's first section. |
| LN13: the ten items, the bible as data, blind drafts in five frames, judges rank on the hook | **answered** | All ten items are present. The bible has the shape of `types.ts`, and the story checks run on it. The frames are warm, eerie, grand, comic played straight (draft-4's four rules), and fable (draft-codex). |

## Read another way

These four readings go against a plain reading of a row on purpose. Each says whether it is defensible and how to
overrule it.

1. **L139, the strongest model.** `harness/brief/cast.ts` gives `STRONGEST` ("fable") to the premise attack alone,
   and every other seat runs on the session's model. This referee seat runs on Opus 5.5, so this stage's judges,
   synthesis and referee did not run on the model the harness names as strongest. *Defensible:* the ledger quotes the
   owner on the harness's own redesign, not on a game's stages. But the brief line says "judgment stages". *Overrule:*
   give the judge, synthesis and referee seats `STRONGEST` in `cast.ts`, which is the harness's file.
2. **LN4, crafting.** The player never makes a thing. Crafting means Keld upgrades one card with ore and shows the
   result before it is taken (§6.2, §9 founder #5). *Defensible* against LN3, because a recipe grid is a typed list.
   But this makes crafting Spire's smith with a price. *Overrule:* ask T3 or A3 for crafting that makes new cards or
   tools from what was dug. The story does not block it.
3. **The night.** The night is one endless night, in Act 1 only. The Salt has no sky, and the Noon Hall has no night
   until the ending. Nothing cycles. *Defensible* under L75, no clock. But LN10's bench names "a torch that lights
   hidden intents at night", and the story bans every torch and lamp flame (§5.3) and marks the founder's furnace
   screen absent (§9 #6). T3 can rename both: a moss-lamp or a pail of daylight for the torch. *Overrule:* make the
   night a fight-level condition in every act, through T3.
4. **The turn's scene.** The bible sets `spine.turn.scene` to `a1.close`, "something white blinks". `types.ts` defines
   that scene as the first thing nothing explains. The prose calls Act 3's midpoint "the turn, stated". Counted before
   Marl's statement, the hints by act run 3, 4, 2. The advisory's 3, 4, 5 includes the statement and the two lines
   after it. *Defensible:* this is the type's own definition and draft-2's shape. *Overrule:* add three covered hints
   in Act 3 before day 6, or put the turn scene at `a3.mid` and cut the blink. The synthesis report gives the second.

## Findings for the fixer

1. **LN12's stop page** (worst 3). File an ask to the harness: the theme stop's page shows the title, the hook in
   one sentence and the villain first. The hook sentence needs one home that a page can read. `game.json` beside
   `title` is the gameplay lane's to write, and it keeps the title and hook in one place.
2. **Pip's thread** (worst 2). Close it on the runs that never find him. For example, add an ending panel with
   `when: "if the run did not find Pip"`, or one spine line in Act 3 from Amos. Then fix "the one loss" in §4 and §8.
3. **Building** (worst 2). Give building a place in the story, or hand it to T3 in §13 by name next to the bench's
   built things. Correct the synthesis's LN4 row.
4. **The pin** (worst 1). Make the ending agree with Act 3's midpoint. For example: "Wren sets the pin. The eastern
   door swings open."
5. **LN10's names** (worst 1). In §13 or the LN10 row, say that a bench torch or furnace is renamed into this world's
   lights, not dropped.

## What I ran

- `pnpm yard check --stage T2 --game delve --runs <scratch>` from the lane: 13 of 13 pass, including the three gates.
- `vitest run games/delve/test`: 5 of 5. `tsc -p games/delve`: clean.
- A probe on the lint's own sampler (`dealRun`, 1,000 runs, seed 1): Pip's Lamp 948, Pip 616, the Wreck 145. The
  sampler deals by days, not by the dug layer's geometry, so the share in play will differ.
- A grep of `games/delve` for keys that carry the title's words: none.
- A web search for the title.

## Late notes (LN1 to LN13, as the file stood at my last read)

Each row is held in the table above. Taken: LN1, LN4, LN6, LN7, LN8, LN9 (the story's part), LN12, LN13. Not mine
(placed at another stage, and not contradicted): LN2, LN3, LN5, LN10, LN11.

## Done

I held the synthesis against all 21 rows, one by one. None is contradicted. Three are partly met, and four readings
are listed for the owner. The gate and the story's test pass on a rerun.

## Open, worst first

1. LN12's stop page has no hook, title or villain, and no ask is open for it.
2. Pip is never resolved on about 4 runs in 10 by the sampler.
3. Building has no place in the story.
4. L139's reading is the harness's, and only the owner can confirm or overrule it.
5. The pin's wording in the ending.
