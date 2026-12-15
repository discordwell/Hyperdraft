# T7 r1 p0: verifier

Stage T7 (the slice) of `only-skating`, round 1. Lane: graphics, branch `yard/only-skating/T7`, at df9abd44e. Paths
are from the lane's root; `client/` is `yard/games/only-skating/client/`. I changed no file of the lane. Every run
below was made by me, on the lane or on copies of it in my scratch.

**In one line.** The slice plays. By mouse at 1440 by 900 and 1024 by 768 it goes title, intro, fights, reward, map,
Rest and Shop with no page error and no gesture that fails. Two things keep it from its finish: the `screen.glyphs` gate
and the input loop's stage contract both fail. The client's suite also lets through 21 of the 46 deliberate breaks that change
what a player sees. Among them: hidden intents drawn openly, a multi-hit intent's wrong number, and a landing or an aimed card dropped on the
wrong foe.

## What I ran

| Run | Result |
|---|---|
| `pnpm yard check --stage T7 --game only-skating` at df9abd44e | Every gate passes but `screen.glyphs` (75 faults). `art.screens` examined nothing ("no gate has filed which build"). `words.cold-read-list` (advisory) fails. |
| Client suite (18 files) | 136 of 136 pass. |
| The game's tests (`yard/games/only-skating/test`) | 486 pass, 2 fail: `test/words.test.ts`, both `page.look-alike` tests (ask `T7-lookalike-fixture`). |
| `pnpm gfx:input --game only-skating` on a copy of the lane | 42 pass, 1 fails, 15 skipped. The failure is `stage-contract.spec.ts` "a replay draws the same twice": the stage's picture at frame 0 differs. |
| That spec alone, twice more | Fails both times, at frame 0. |
| The same spec on the `stub` game, same copy | Passes. |
| 40 runs through `client/engine.tsx` (dev seeds 1000003 to 1000136, Regular and Hard; a scratch probe) | `observe` never throws, and no legal key is refused. Every run replays from its setup and keys to the same state. `observe` takes 0.8 ms on average, 121 ms at most. |
| 120 actions by each action's own gesture, at 1440 by 900 and at 1024 by 768 (Playwright in the browser slot; a scratch script) | Fight, reward, run, Rest and Shop reached at both sizes. No page error and no failed gesture. |
| 50 deliberate breaks of the client, each run against the client suite (two more did not apply) | 25 caught. 25 not caught: 4 of those change nothing a player sees, and 21 are real gaps. The table is below. |

## Found

1. **Wide foes run off the stage.** At 1440 by 900, in shot `grabbed@1440x900`, the second Greedygut is cut by the
   window's right edge and overlaps the first. `table.tsx layoutOf` places foes by height only, and a slot is
   (W − 16 − 0.44 W) / n wide. Two 480-px Greedyguts take about 430 px each in 395-px slots. On the composed `boss`
   screen the Bailiff stands over the Pay Wagon's wheel. Worst 2.
2. **The composed `home` screen is a bare page.** The stash draws two part tiles, Leave and the offer on a flat panel.
   `ART.home` (`bg/city/rail`, a kept final) is drawn by no view, and neither are `char.mentor` and `char.villain.sit`.
   LN314 finding 5 asks for the home at 1024 by 768 to come under the busy line. It does so only because it draws
   nothing. The painted stash with Wheels and Velvet the finding is about is not on any page. Worst 2.
3. **The `screen.glyphs` gate fails.** All 75 faults are chips the client draws with `shown: "none"`: winded 25, speed
   15, luck 5, debt 5, and whistled, roped, grabbed, rattled and slowed 5 each. The shell draws such a chip by its glyph
   (harness a34a022bf), and the walker still reads its count as missing. I agree this is the harness's to fix (ask
   `T7-onoff-count`). Worst 2.
4. **The input loop is not green.** `stage-contract.spec.ts` fails at frame 0 on 3 of 3 runs here. The integrator
   blames a warm-up in the shell's 2D stage (ask `T7-stage-warmup`). The `stub` game passes the same spec on the same
   copy, so that blame is not proven. Something this game draws (its figures' art, the ground picture, the paper
   rim) may cause it. Worst 2.
5. **The client suite misses these breaks, and no gate check catches them** (the facts read the same functions):
   - `table.tsx intentOf` ignoring `intentHidden` draws the Forewarned's hidden move (M29).
   - A multi-hit chip that shows its total as its per-hit number (M30).
   Worst 2.
6. **The client suite misses breaks of the turn's two gestures:**
   - `line.tsx Line` landing on the first foe whatever foe the line is dropped on (M16).
   - `fight.tsx` playing an aimed card on its first target wherever it is dropped (M20).
   `test/fight.test.tsx` drags only onto the first foe. Worst 2.
7. **`words.cold-read-list`: 187 entries for the fixer.** These are 91 lines not passed and 96 the readers would cut. Most
   are on the Shop, the map with the offer, the reward, the fight and the boss. Several are the shell's own words.
   Worst 2.
8. **More breaks the client suite misses**, each a number or rule a player would see wrong:
   - the debt chip under her plate counting one too many (M27);
   - a ride that spends a Hold and then bails priced as "a Hold keeps the line" (M10, `turn.tsx RANK`);
   - an undo allowed after a play that drew cards (M03);
   - E no longer pressing the sticker (M19);
   - a 540 posed as `seven_twenty` (M41);
   - a boss standing Scuff's height (M24);
   - a hard fight on the map drawn without its second ring or its size (M49, M50);
   - HARD's tooltip dropping "never leaves" (M52);
   - landing marks drawn while their key is not legal, as during a replay (M22).
   Worst 1.
9. **Breaks the client suite misses that a gate check or input spec probably catches** (I did not check this):
   - the landing mark one higher (M18, `screen.truth`);
   - Energy and the piles drawn as 0 before they are dealt (M21, M31, `start.spec`);
   - coin unmarked or one off (M38, M39, `screen.money-always-shown`, `screen.truth`);
   - the facts' coin and debts truth one off (M45, M46).
   Worst 1.
10. **Code stand-ins that read as no trope.** The Unbending Captain (the composed `hard` screen) is a grey slab under a
    teal lampshade, and the Pay Wagon is a box on wheels (LN269). Intro screens 2 and 3 are flat diagrams. LN372 gives
    painting to Codex, but the code stand-in can still carry the silhouette. Worst 1.
11. **During a landing's replay the sticker already says "End turn".** It reads the newest turn while the line on
    screen still shows its 18 and three chips (the 1024 by 768 mouse run, 576 ms into the landing). Worst 1.
12. **The run page.** On Act 1 the skyline is a row of plain houses and not the cathedral city (LN314 finding 3), and
    the offer page drops it. A Shop that cannot be reached yet is drawn in rose, the ink of an open stop. Worst 1.

Equivalent breaks, not findings:
- M02: protocol `spokenName` already reads `endTurnNames`.
- M09: `turnStarted` still stops the read.
- M32: a trooper's hit takes the sack by its loot flag.
- M33: dropping the count kind would make `screen.glyphs` pass by drawing a 1 on every on/off chip.

## The breaks

| Id | Break | Client suite |
|---|---|---|
| M01 | `legal` drops every landing | caught |
| M03 | undo allowed after a play that reveals | **not caught** |
| M04 | each foe's priced damage off by one | caught |
| M05 | a 720's let-off never priced | caught |
| M06 | hidden intents priced | caught |
| M07 | the sticker carries nothing with a line open | caught |
| M08 | no reason given when she cannot ride | caught |
| M10 | a Hold outranks a bail | **not caught** |
| M11 | debts unread between fights | caught |
| M12, M13 | loot coin, their turn's health cost never priced | caught |
| M14 | a claim of hits on a felled foe | caught |
| M15 | the sticker's words swapped | caught |
| M16 | the line lands on the first foe wherever it is dropped | **not caught** |
| M17 | the off sticker never says Grabbed | caught |
| M18 | the landing mark one higher | **not caught** |
| M19 | E no longer presses the sticker | **not caught** |
| M20 | an aimed card plays on its first target wherever dropped | **not caught** |
| M21 | Energy 0 before it is dealt | **not caught** |
| M22 | landing marks drawn while their key is not legal | **not caught** |
| M23 | brutes Scuff's height | caught |
| M24 | a boss Scuff's height | **not caught** |
| M25 | every foe medium weight | caught |
| M26 | Winded never drawn | caught |
| M27 | the debt chip one too many | **not caught** |
| M28 | a seized trick not drawn | caught |
| M29 | hidden intents drawn | **not caught** |
| M30 | a multi-hit chip shows the total | **not caught** |
| M31 | piles counted before the first turn | **not caught** |
| M34 to M37 | the offer's order, price, Walk on, the gods' line | caught |
| M38, M39 | coin unmarked; coin one off | **not caught** |
| M41 | a 540 posed as a 720 | **not caught** |
| M42 | every foe medium in the beats | caught |
| M44 | the gods in Scuff's rose | caught |
| M45, M46 | the facts' coin and debts one off | **not caught** |
| M47 | the ride read as the empty end | caught |
| M48 | a landing's gesture made a click on the sticker | caught |
| M49, M50 | a hard stop without its ring; at plain size | **not caught** |
| M51 | a hard stop's pay not drawn | caught |
| M52 | HARD's junk words swapped | **not caught** |

M40 and M43 were not applied (their text occurs twice in `client/beats.tsx`).

## Against the owner's rows

- **L74, L60, L108.** The fight reads by glyph and number. Sentences sit behind hovers, and words at rest pass.
- **L100.** A pending choice puts Done where the sticker stands, and the hand stays. `screen.pending-choice` passes.
- **L61.** End turn is a kicktail sticker and Energy a skate wheel, each in plain words.
- **LN22, L20, B5.24-harder-shown.** Every stop's kind is drawn ahead, and a hard fight is bigger with its pay drawn.
  The gate passes. The ring and the size are untested in the client (M49, M50).
- **B5.27-run-page.** A zine page with a fold, her pen line and a skyline. The Act 1 skyline is not yet the city
  (found 12).
- **LN267.** The composed screens are clean flat ink. They do not have the film's weight, grit or cinematic light.
  The finish is the owner's pick (`T6-finish-pick`) and the painting is Codex's (LN372), so this is a note for the
  lookers.
- **LN266, LN270, LN274, LN281.** No Warhammer 40,000 name is in the client, bible or content. Trazyn is not named. The
  Unbending in the painted intro picture wear bell helms, with none of LN281's cues.
- **LN282.** The Cook is Suet in the bible, the scenes and the names search. The lines the referee named are reworded.
  The identifiers wait on `T7-story-ids`.
- **LN329, LN331, LN343, LN369, LN372.**
  - `RENDERER` is null and `client/skin/` is absent. The stage handoff file names no commit for this game.
  - `run/results/T7/r1/p0/stage-sample.json` gives the layout at both sizes and a whole turn. The pose by card slug
    comes before each attack. `stage-sample-swarm.json` gives a foe's multi-hit act.
  - Since 93fc65fc8, only composed screens and scenes were added under `art-runs/`. No new picture batch was made.

## Decisions

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| I ran the loops and the breaks on copies of the lane in my scratch, not in the lane | Run them in the lane | The brief says I change no code. The copies' client folders match the lane's byte for byte. | Rerun in the lane |
| I call the stage-contract failure not proven to be the harness's | Accept the integrator's warm-up reading | The `stub` game passes the same spec on the same copy | Show another game with a client failing it |
| I report breaks that a gate check likely catches at worst 1 | Leave them out | The brief asks for every break its tests pass | Drop found 9 |

## Done and open

**Done.**
- The gate, the client suite and the game's tests, run.
- The input loop and the stage contract, rerun on copies.
- 40 engine runs checked for throws and replays.
- 120 actions by gesture at two sizes.
- 50 breaks run against the client suite.
- The composed screens and gfx shots looked at.

**Open.**
- `screen.glyphs` (ask `T7-onoff-count`).
- The stage contract (ask `T7-stage-warmup`; the cause is not settled).
- `test/words.test.ts` (ask `T7-lookalike-fixture`).
- `art.screens`, read only at the stage gate.
- Findings 1, 2 and 5 to 12, for the fixer.

On the base: the sim's expert loses seeds 1 to 20 on Regular in the play spec's search. That is T5's tuning.
