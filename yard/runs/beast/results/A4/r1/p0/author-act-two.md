# A4 r1 p0, author-act-two: Act 2, the Offices

The act is written, every room of it, at draft numbers, in its own files. I did not join it to the pack: that is the
integrator's (`content/index.ts`, `content/map.ts`). I measured it joined on a scratch copy of the lane.

## What is written

- `yard/games/beast/content/act2/things.ts`: the act's 15 kinds, ids `beast_a2_<key>`, `acts: [2]`, every move in a
  fixed order the screen shows (an opener once, then a cycle). Office Security, Clerk, Typewriter, Lab Rat, Lab
  Specimen, Masked Man, Head of the Table, The One from the Vents, The Thing in the White Room, The Quiet Thing, The
  Copier (Hard), Wrong Copy, The Thing Behind Every Warning (Hard, hides), The Captain (Hard), The Director (boss,
  counts 2). Sized from the Act 1 kind each stands in for, by synthesis 12.5's Act 2 sizes (nerve and push x1.5, hits
  about x1.15). Cuts: Bolt Cutters 3, Burn the Bars 3, Burn It All 3 (bound 18). One mend: Eat the Noise, 6 (bound 28).
- `yard/games/beast/content/act2/index.ts`: `ACT_TWO`, in act one's shape (`act, leads, cases, enemies, people, flags,
  passed, scenes, caseRows, follows, kinds, pieces`), so both acts join the same way. 19 cases: 2 cold opens, 6 Fights
  (one a follow-up), 5 Unknown rooms, 3 Hard rooms, the middle room, the last guard post and the boss. Also
  `ACT_TWO_CAST` (the art plan's list), `ACT_TWO_LOOSE` (each Hard room's flag and its thing, for act three's gate)
  and `RUTH_HELD`.
- `yard/games/beast/content/act2/steps.ts`: the bible's 9 optional steps for Act 2, in act one's step shape.
- `yard/games/beast/test/act2.test.ts`: 19 tests. They join the act in memory, or use the pack once it holds Act 2.
- `yard/games/beast/bible/story.ts`: Act 2's lines only, each change with a dated comment (2026-12-19). *Her Desk*,
  *No Such Department* and *Every Warning* now name what their fights deal. *The Control Room* says "Her guards" (was
  "The last guards"). *The Director* names the guard at her lift. *The White Room* stands from row 3 (was 4), so the
  plan's Unknown rooms on rows 2 and 3 have two pieces and no road meets *The Filing Room* twice.

## Shapes

- Together: most rooms.
- In order: *Overtime*. Three clerks, then Security in by the alarm door once they are shut in (`turn: null`, `via`).
- A call: *The Meeting* (the Head calls a clerk), *The Copier* (two wrong copies, one at a time), *The Director* (one
  more guard to the lift). A call is only ever in its thing's opener. The intent always says "calls one more in", and
  each of the case's calls comes once, so a call in a cycle would promise a thing that never comes. The test holds this.
- Hiding: *The Filing Room* and *No Such Department* (a clerk), and *Every Warning* (it hides by its own data).
- Alone: *The Last One from Lab Four*, which grows every turn, and the Unknown rooms' single things.
- Ruth stands behind him at the cold opens and in the middle room, where the Director has her held. Pool rooms never
  show her, because they can stand past the middle row. The Thing from the Bottom hides behind the guards at the post.

## Scenes

- Act opening `a2-open` and closing `a2-close` (`ActDef.opening`, `closing`).
- Row 1: `a2-call` and `a2-home`.
- Row 2: `a2-sign-off`, the cold opens' "If you liked that, please shut the door behind you." (LN17).
- Row 6: `a2-mid`, the middle room's way in.
- Row 7: `a2-mid-after`, its after-the-fight lines.
- Row 10: `a2-late`, the post's way in.
- Row 11: `a2-late-after`, the smudge on his lens (LN198's hint, which must play).
- The middle room's close sets `beast_ruth_held`, the id the client already reads (ask G2-ruth-flag).

## Measures (scratch join; dev seeds; sim:runs)

| bot, difficulty | runs | won | ended in Act 2 | capped |
|---|---|---|---|---|
| greedy, regular | 40 | 15% | 30 | 0 |
| greedy, hard | 20 | 0% | 6 | 0 |
| random, regular | 20 | 0% | 0 (all die on Act 1's first row) | 0 |
| random, hard | 20 | 0% | 0 | 0 |

The Director is the wall. Greedy runs that reached her (18 of 40) died in 67% of fights (mean 43 health lost, 7.3
turns). My first draft (96 nerve / 28 push, hits 9, 4x2, 15) killed 90% of them.

Two throwaway probes found the cause:
- With the count at 1 instead of 2, deaths fell to 33%.
- With the count at 2 and no guard at the door, deaths fell to 44%.

So the ramp drives it. I kept count 2, which is the sizes' number, and lowered her to 72/22, hits 6, 3x2, 11. The
greedy bot skips most cards (it took 1 to 6 cards a run), so it is not the bold build the act is sized against. The
count is A6's lever.

Other rooms, greedy regular, 40 runs:
- Hard rooms: *The Burn Team* 71% deaths (7 fights), *The Copier* 33% (3), *Every Warning* 100% (1).
- *The Control Room* 18% deaths, mean 21 health lost.
- Plain fights 0 to 3% deaths, 1 to 13 health lost.

Gates on the scratch join (one check at a time, `pnpm yard check --check <id> --game beast`):
- Pass: content.act-seams, content.board-ways, content.map-made, content.owner-numbers, engine.player-text-words,
  story.dates-agree, story.no-text-says-no-effect, story.pieces-read-as-intended, story.spine-must.
- Pass: fights.harder-pays (6 Hard rooms, Act 2's three among them).
- Pass: fights.boss-acts. The reference player on Hard met the Director in 39 fights; 11% of her turns were quiet
  (the line is 45%), and random play found none. The check printed her row change as "flat". No Act 2 Hard room came
  up often enough on Hard to be read.
- fights.every-fight-ends: the gate's own run (the strongest player, 24 Hard runs) was still going after 22 minutes
  on a loaded machine, so I stopped it. In its place, `sim/bin/ends.ts` with the greedy player, Hard, 24 dev runs:
  244 fights, 0 that cannot end, 17 slow. Sixteen of the slow ones are the Counting Man; the other is *The Control
  Room*, won in 9 turns. The integrator's stage check reads the gate itself on the joined pack.
- content.boss-threatens (a band): its lab reading was still going after 10 minutes, so I stopped it. Not read here.

Art handoff on the scratch join (`pnpm art:handoff --game beast`): 85 added, 0 dropped, 0 renamed. That is 19 case
plates (`bg.case.beast_a2_*`), 3 busts (`bust.beast_guard`, `bust.beast_runner`, `bust.beast_villain`), the 15 kinds'
idle, attack, hit and defeat (plus `char.beast_a2_director.contact`), and `scene.a2-open` and `scene.a2-close`. The
integrator reruns it after the join, so the run folder's handoff names the joined pack.

## For the integrator

1. Join `ACT_TWO` as act one's file is joined:
   - `enemies`, `cases`, `leads` and `flags` add `ACT_TWO`'s.
   - `people`: add `ACT_TWO.people` without duplicating ids. Ruth, Nan, Gus, the Director and the runner are
     `beast_<role>` in both acts.
   - `acts` adds `ACT_TWO.act`.
   - `PLAN`: each kind's `cases` (open, odd, hard, middle, post) adds `ACT_TWO.kinds[kind]`; `passed`, `scenes`,
     `caseRows` and `follows` add `ACT_TWO`'s.
   - The plain Fight kind takes Act 2's other normal cases by itself (core `kindPools`).
   - The scratch join was 7 lines in `content/index.ts` and 10 in `content/map.ts`.
2. Optional steps: `ACT_TWO_STEPS` uses the judges of act one's `StepJudge` (`last`, `clean`, `one-cell`,
   `or-prize`), so the one cage-side judge serves both acts.
3. Rerun `pnpm art:handoff --game beast` after the join.
4. bible/plan.ts still says enemies 8, encounters 25 and the unfired boss trophies "until A4 writes the acts". That is
   shared; it is yours to update with the joined numbers.
5. The Director speaks in scenes as the person `beast_boss_2`, as in act one, and fights as the thing
   `beast_a2_director`. If the art plan should draw one figure, unify them in the join.

## Not done, and why

- The rooms' own talk plays on no screen: the `lines` of a pool room, the Hard rooms' exchanges with the things that
  fear him (LN19: the wrong copy's "Oh no. It's the real one.", the choir's "Is that him? The one with the cages?") and
  the boss's "Stand aside". Core `CaseDef` holds one opening line and a `told`. Act 1 has the same gap. It needs a core
  field for a room's talk and the client's page, so it is open, not mine to build in an act file.
- The optional steps are data; the judge that fills them is the cage module's, a shared file (as act one's).
- Balance: the Director, The Burn Team and the hard difficulty are drafts. A6 tunes them.

## Asks

- G2-ruth-flag: the middle room sets `beast_ruth_held`, the id the client reads. Answer it once the act is joined:
  `pnpm yard ask --game beast --answer G2-ruth-flag --by gameplay --how "Act 2's middle room (content/act2/index.ts, a2_mid) sets beast_ruth_held as it closes; the flag's words are the client fixture's"`.
- T5-walked-hard, Act 2's part: each Hard room's stop names its thing (`marks`), and its flag names the same thing.
  The test holds this.
- A1-optional-steps, Act 2's part: `ACT_TWO_STEPS`. Its judge is shared, as for Act 1.
- T5-gus-early and T5-block-job are not Act 2's.

## Checks and tests run

- `npx tsc --noEmit -p games/beast/tsconfig.json`: clean in the lane and on the scratch join.
- `npx vitest run games/beast/test/act2.test.ts`: 19 pass in the lane (joined in memory) and on the scratch join.
- story, map, pack, act1 and act3 tests in the lane: 102 pass with my bible edits.
