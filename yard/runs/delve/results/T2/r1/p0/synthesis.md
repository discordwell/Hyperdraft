# T2 r1 p0 synthesis: report

The story is decided. Draft-3 (*The Buried Sun*, the grand frame) is the base. It carries grafts from drafts 1, 2 and
4, chosen to answer what each judge found missing. Everything written is in the gameplay lane
(`yard-trunk-lanes/gameplay`) and is not committed:

- `docs/yard/delve/story/synthesis.md`: the story. It holds all ten of LN13's items, with the hook, the title and the
  villain first.
- `yard/games/delve/bible/story.ts`: the story as data, in the shape of `packages/lint/src/story/types.ts`.
- `yard/games/delve/test/story.test.ts`: LN12's regression test. It reads the title from the manifest and fails on
  any key of the bible or the pack that carries one of the title's words.
- `yard/games/delve/game.json`: `title` is now "The Buried Sun". LN7 says the title is chosen here, and LN12 says
  the manifest is the one place it is written.

## The decision

- **Hook.** Somebody buried the sun, and the night will not end until you dig it back up. In ten words: "Somebody
  buried the sun, and you dig it back up."
- **Title.** *The Buried Sun*.
- **Villain.** Aldous Stowe, the Fell's old master digger. The long frost killed his wife and son, so he shut the sun
  in his Noon Hall so that no night would take anyone again. Every run meets him in Act 1's second scene.

## Where the judges disagreed, and how I decided

| Question | judge-rows | judge-buildable | judge-bold | Decided | How to overrule |
|---|---|---|---|---|---|
| The base draft | draft-3, then draft-2 | draft-3, then draft-2 | draft-2, then draft-4, then draft-3 | **draft-3.** LN13 ranks on the hook first. Draft-3's hook is the easiest of the five to repeat and has the largest stakes. It serves every verb in the theme: dig, craft, survive the night, go deeper. It was also the only draft already proven as data. Bold's case against it was not the hook. Bold found that nothing after the first line costs the player anything. The three grafts below answer that. | At the theme stop, choose draft-2's hook ("Something's digging up to the town. You dig down first."). The run layer, the kit's shape and the method carry over. The bible's people, facts and scenes would be rewritten from draft-2 §15, about one seat's work. |
| The player's own cost for digging | none named | keep to cheap forms: one counter, no geometry | draft-2's dark road: the tunnel you dig is the road the night comes along | **Noise billed later, one count an act** (draft-1's rule). Every cell opened makes later fights in the act heavier. The count resets at each seam, shows no number and takes nothing that was dug. This gives bold its cost in buildable's cheap form. | T3 ties arrivals to the dug geometry, if its sim shows the dark-road trade plays. |
| Losses taken back | — | — | "every loss gets taken back" | **Marl stays below** at the end. He wants to read the first floor of the world, and he does. He is the one loss the morning does not give back. | Cut ending panel 7 and "Marl does not come up", and drop `gone` on `surveyor`. |
| The kit | "fewer" almost never happens (25 of 1,000) | the same | the same | **Only the Colour Vault, the Aviary and the two elites give a piece** (draft-2's fix). The Aviary moves one band deeper. Measured: 272 routes end with three pieces, 728 with four, over 10 finales. | Put the finds back on the Dew Room and the Warm Room in `collectible.finds`. |
| What the kit does | — | each kind is S on existing features | a thin kit should make a harder last fight (draft-4) | **Each piece of the morning takes one thing off Stowe's side** at the last fight: dew stops his mending, song stops the household coming, colour shows his moves, and warmth stops one blow. The story fixes the lines. T3 and A4 set the numbers. | T3 drops the fight jobs. The `when` lines in `a3.boss` go with them. |
| The turn | comes late, and carries little of Acts 1 and 2 | — | wants draft-4's kind of turn (the ground is something else) | **The turn stays "the sun is alive"**, because it comes from the hook. The first thing nothing explains moves to Act 1's close: "Far below, past the stone, something white blinks." This is draft-2's shape. The hints now run 3, 4 and 5 by act. Two hints are new: Maren, "Down there the light sings at noon," covered by Keld, "Hot metal sings"; and Stowe, "It cries at noon. You stop hearing it." | Set `spine.turn.scene` back to `a3.mid` and cut the new panel. |
| What makes rests scarce | — | draft-3 offers services after every cell, so the chassis's scarce days off disappear | — | **Left to T3.** It is the run layer's economy, not the story's. The story allows either food and ore or a count of rests. | — |

## What I took from each draft, and what I dropped

**draft-3 (base).** Taken: the hook, the title, the villain and his reason, the chain from each boss to Stowe, the
cast, the world and its three places (blue, cyan, violet, with no flame), the run layer (your own tunnels down through
one layer an act, with the Hanging House as home), the ending built from the kit, the screen marks, the name checks,
and the encoding. Changed: every key is now a role (LN12). Draft-3's fact keys carried the hook's words (`sun-under`,
`stowe-holds-sun`, `sun-alive`), and its people were keyed by name. Every case's close is now written in the document,
where before it existed only in a scratch file. The bible's days are now depth bands, so they hold for any layer size
(buildable). Dropped: its fixed layer size of five by twelve, which is now A4's and T5's, and "about every other Act 3
fight gives a piece".

**draft-2.** Taken: the kit fix that makes "fewer" real, and the turn's shape, with the first unexplained moment at
Act 1's close. Its hook is the named alternative above. Dropped, with buildable: the dark road as geometry (a
run-to-fight coupling), the sillstone wall with its own health (a structure), Dov in the fight (a third kind of unit),
and the Tapper that copies your last move (no such operation). Also dropped: the fallback run layer. Bold calls it the
safe version.

**draft-4.** Taken: a thin kit makes a harder last fight with the same ending, told in a sample run; each kit kind
switches off one of the boss's things; and the four-rule test for playing a frame straight, applied to the grand frame
in synthesis.md §1. Dropped: the comic hook, whose sentence runs 34 words; the jokes in the last boss's outcome, which
break the draft's own rule 2; and located arrivals at the opening nearest your noise, which is the costliest coupling.

**draft-1.** Taken: noise as a later bill on what comes to fight, as one counter; the act's length chosen by how much
you dig (diver against sweeper); and each kit kind answering one of the villain's weapons. Dropped: its hook, which
spends the turn and has Act 1 answer the hook's question, and its pool, where 54 cases lacked a way in or a way out.

**draft-codex.** Taken: nothing new. Draft-3 already holds both its strengths: the pool opened by a spine scene (days)
and every piece with an opening and a close. Dropped: the hook, which gives away its only turn and whose stakes
("before everyone packs up and leaves") are too small for a last boss; the kit, which fails `kit-fixed` on every route;
and the run layer, which is described too loosely to build or cost.

## Checked

- **The stage's gate.** I ran `pnpm yard check --stage T2 --game delve --runs <scratch>` from the lane, so its verdict
  file landed outside the run folder. All 13 checks pass, including the three gates. pieces-read-as-intended read 51
  cases with ways in and out, and 64 scenes over 1,000 runs. spine-must read 18 facts and 3 bosses. dates-agree read 4
  dated mentions.
- **All fifteen story rules**, including the two the harness does not register at T2: 0 findings. Hints by act are 3,
  4 and 5. The kit split is 272 / 728 with 10 finales. There are 20 optional steps, and every one pays.
  one-face-one-person reads no pictures yet; it runs again at G1.
- **The names test** passes on the bible. I put draft-3's original encoding in place of the bible and ran the test: it
  failed, listing `sun-under`, `stowe-holds-sun` and `sun-alive`. Then I restored the bible and confirmed it matches
  byte for byte. `tsc -p games/delve` is clean. `games/delve/test` passes 5 of 5.
- **Not run:** `pnpm game --game delve`. Only the integrator runs the whole-game loop.

## Late notes (LN1 to LN13, as the file stood at my last read)

| Row | Mark | How |
|---|---|---|
| LN1 | taken | A three-act story, written as data the harness's own T2 gate reads and passes. |
| LN2 | not mine | The fight's turn belongs to T3. The story forces no fight rule; the kit's jobs and the noise bill are offered to T3, which can drop them. |
| LN3 | not mine | The defining mechanic belongs to T3. The story has no typed list (the founder's screen 4 is marked "no crafting grid"). |
| LN4 | taken | The hook serves all of the theme's verbs: dig, craft (Keld's forge), survive the night (Act 1 is one night), go deeper (synthesis.md §1). |
| LN5 | not mine | It is about Four Dollars' figures, which belong to the graphics lane (ask `T1-ln5-scope`). |
| LN6 | taken | I adopted the research and did not read it again. I made no new searches: the titles and names are the drafts' checks. |
| LN7 | taken | The title is chosen and set in `game.json`. Every proper name was checked against "Belongs to one game" (§10). The synthesis adds no name. |
| LN8 | taken | One villain is met in Act 1's second scene, the cast recurs, and every fight has a reason. There is no colliery. The run layer is the game's own: down through layers, by your own tunnels. §6.3 says what stays between fights. |
| LN9 | taken, the story's part | Ground and light come from slate, salt, brine glow, moonlight and gem-rock, with no flame. Measuring them belongs to T6. |
| LN10 | not mine | The mechanic drafts and their sim belong to T3. The story leaves room for the bench: a vein's noise, the forge ladder, and roots-metal as the spike's reason. |
| LN11 | not mine | It is T1's round-2 plan. |
| LN12 | taken | The hook, the title and the villain are settled and come first in synthesis.md. The judging led with the hook. No key carries the title or the hook, and the regression test holds that. |
| LN13 | taken | synthesis.md holds the ten items. The winner is written as data in `bible/story.ts` in the shape of `types.ts`, and the story checks run on it. |

## Done

The story, cast and world are decided and written. The story is encoded as data, it passes the stage's gate, and the
LN12 regression test guards its keys.

## Open, worst first

1. The owner has not yet seen the hook. The theme stop decides it, and draft-2's hook is the named alternative.
2. The run layer is size L and needs its interface before A4. What makes rests scarce, and how heavy the noise bill
   is, belong to T3. Whether the noise count reads as a clock is for T5 to measure (K14).
3. The kit split comes from seeded sampling. Any edit to Act 3's pool deals it again: moving the Warm Room one band
   gave 195 instead of 272. Rerun the collectible check after every such edit.
4. Rule 9 (one face, one person) is unproven until G1 paints the cast and the kinds.
5. Ask `T1-story-table` is still open. The T2 gates read the bible alone. Delve's telling and its player-facing words
   stay unread until A4 and F1.
6. Ask `T2-chronology` is still open. It is the base's problem: delve's bible carries a chronology, so it does not hit it.
