# T7 r1 p0: unit-11-packet

The `packet` unit of the architect's plan (`results/T7/r1/p0/architect.md`), in the graphics lane
(`yard-trunk-lanes/graphics`). Nothing is committed, as the brief asks. Paths are from the lane's root.

## What was done

- **The packet's pen furniture** (`docs/yard/beast/style/packet-gloss.md`, new section 16). It answers T3-pen-screen,
  T3-pen-cage and T3-pen-push in the style's words, part by part, as the fight unit draws them:
  - the pen's plate by the disc;
  - its bars against the push, with a short pen marked by a hazard-yellow chip;
  - the door's switch, *Held* and *Shut*, with the setting in force in his pink;
  - the forecast and the play disc;
  - each thing's nerve bar, filled in his chalk, with the chalk running past the bar's end when it panics;
  - its class mark (a steel tag punched with its rattle) and its push;
  - the tick, the intent, the held thing under the open door, the caged thing with its cell's one tally;
  - the open dare, the Loud number and the statuses.

  Two rules hold every part: his pink is what he has done, and danger is hazard yellow, kept small. Nothing is red.
- **The tin of chalk is struck** (the architect's decision 6), in "On one page", section 1 and section 3. Section 3
  adds the door as the other control he touches every turn. Section 9: no cage is seen arriving, and a caged thing
  stays (T3-pen-cage).
- **LN28, at its cause.** The old things' colour lines told the painter "it is frightened" in every pose, the attack's
  too. So the style stage's attacks came back afraid. The lines now say it of every pose but the attack. Each attack's
  words say its face outright, because a pose painted from the idle copies the idle's face. The Counting Man and the
  Thing from the Bottom have their attacks painted again: cold, risen up and glaring. Their idle and hit stay afraid.
- **One batch, twelve pictures, all kept as finals** (`art-runs/yard-beast/final/gloss/`):
  - the two LN28 attacks;
  - the drain hands in four poses (`drain_hands`): idle, attack, hit and caged;
  - the thing with a thousand eyes in four poses (`thousand_eyes`). Every eye is shut in its idle, its hit and its
    cage ("If I can't see him, he isn't there."), and every eye glares under emerald lids in its attack;
  - the office guard caged (`char.office_guard.defeat`), since the Night Guard is drawn as him;
  - the intro's second picture (`panel.intro_2`): the Porter holding the Beast's door, every door open.

  The art tables (`yard/games/beast/art/tables.ts`) hold each figure's words, with dated LN28 comments. The packet
  holds their colour lines, the cast table, section 5, the cost (14) and the decisions (15).
- **How it was painted.** It took 16 sessions of the image tool, three at once, in four runs under the machine's image
  lock: `jobs/t7-r1-a.json`, `-a2`, `-b` and `-c`. No usage limit was met.
  - Four pictures were set aside in `rejected/gloss/`, each with why in its name: the Counting Man's attack still
    dismayed (`.dismayed`), the Thing's attack startled (`.startled`), the eyes' bare lids read as leaves (`.leaves`),
    and the eyes' attack a cheerful "boo" (`.boo`). Their words were mended in the tables and each was painted again.
  - The style stage's two attacks are kept beside them as `*.afraid.png`.
  - Every kept picture's prompt is the catalog's prompt of record (`catalog/gloss/jobs.json`, rewritten).
- **Checked before use** (`pnpm yard art check`, run in the lane):

  | Line | The batch alone (`batches/t7-r1/`) | The kept cast with it (`final/gloss`) |
  |---|---|---|
  | Hue, red plus orange 0.0% | pass | pass |
  | Consistency | 11 figures, 0 faults | 41 figures, 0 faults |
  | Vibrancy, strong colour | 11.4%, **fail** (floor 27.4%) | 30.6%, pass |
  | Busyness | read nothing (no plates) | pass |
  | Coverage | fail, as at the base | fail, as at the base (61 keys) |

  The batch alone is under the floor because of what it paints: pale old things, a slate guard and grey hands, with no
  Beast. The kept cast with it holds the floor. I filed ask **T7-batch-floor** to the harness and recorded the reading
  in packet section 12. Coverage fails at the base too: the content's things are `beast_*`, and the pictures stand
  under the style stage's ids, which the client maps (`THING_ART`).
- **The style stage's own test** (`art-runs/yard-beast/style/gloss/compose/test_style.py`) passes over the new finals.
- **The regression test** for the LN28 cause is `yard/games/beast/art/art.test.ts`, with its `vitest.config.ts`. It
  has 9 tests, and all pass.
  - With the style stage's colour line put back for the Counting Man, its two tests fail.
  - It also holds that the batch is kept: each new pose's job is `real`.
  - `pnpm game --game beast` runs it (`loops/steps.ts` `gameTableSteps`), and `tsc -p games/beast/art` is clean.

## Paths written

- The architect's paths for this unit:
  - `docs/yard/beast/style/packet-gloss.md` and `yard/games/beast/art/tables.ts`;
  - from `art-runs/yard-beast/`: `catalog/gloss/jobs.json`, `raw/gloss/` (the twelve and their provenance),
    `rejected/gloss/` (six), `jobs/` (four files), `batches/t7-r1/` (twelve finals and the manifest), and
    `final/gloss/*.webp` and `manifest.json`.
- `final/gloss`'s boss_1 and runner idle, hit and defeat changed bytes only. The finals step pads every pose of a
  figure to one canvas, and the new attack set the canvas. The pictures are the same.
- **Outside the architect's list:** `yard/games/beast/art/art.test.ts` and `yard/games/beast/art/vitest.config.ts`.
  These are the regression test's home, and no other unit writes them (decision 4).
- `yard/games/beast/style/poses.json` is unchanged: the pose plan was already right.
- Run folder: `run/asks.jsonl` (one row, T7-batch-floor) and my notes. Scratch:
  `yard-trunk-lanes/beast/scratch/T7/r1/p0/unit-11-packet`.

## For the integrator

- Close T3-pen-screen, T3-pen-cage and T3-pen-push from the fight's page against packet section 16. The packet's
  half is written.
- The look unit's eager glob of `final/gloss` draws the new finals by name. THING_ART's `drain_hands`,
  `thousand_eyes` and `office_guard` (with its new `defeat`) all have all four poses now.
- The stand-ins left: the office chair, the rat swarm and the Hall Monitor (decision 8; G1's).
- Run the screens tool after the finals, on the integrator's build: the composed screens will show the new pictures.

## Decisions

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | The batch is kept though it alone reads under the strong-colour floor | Repaint the hands and the eyes in stronger colours | The packet's rule makes old things pale; the kept cast with the batch reads 30.6% over the 27.4% floor | Repaint the batch's figures stronger, or take them out of `raw/gloss` and run `pnpm art:finals` |
| 2 | Old things' attacks are painted again from their idle, with the face said outright | Keep the style stage's attacks | LN28; the two attacks were afraid because the colour line said so in every pose | Move the `*.afraid.png` back to `raw/gloss` and run `pnpm art:finals` |
| 3 | The thousand eyes is a tall chalk-white sack with emerald lids, its eyes shut when afraid | Draft-1's bouquet of eyes on stalks | It is held off the Thing from the Bottom by its shape and colour, and off a floating ball of eyes on stalks; its fear is its own line | Its `look` and its colour line, then its four pictures |
| 4 | The regression test lives in `games/beast/art/` with its own config, outside the unit's list | No test; or one in `games/beast/test/` (the module unit's) | The brief: every defect gets a regression test; four-dollars keeps its art tests there; `pnpm game` runs it | Move it, or drop it and the defect goes untested |
| 5 | On the pen, his pink is what he has done and hazard yellow is danger, kept small | Red for danger; one ink for all | LN24 forbids red; the packet keeps pink his alone and yellow the Site's caution marks | Section 16's two rules and the client's skin |

## Open

- The batch alone reads under the strong-colour floor (11.4% against 27.4%). It waits on ask T7-batch-floor.
- Coverage fails, as at the base: the art rows stand under the style stage's ids, not the content's `beast_*`.
  Moving them is the art stage's work.

## Left

- The fight unit's drawing to match packet section 16. The integrator checks it on the page.
- The office chair, the rat swarm and the Hall Monitor are still stand-ins (G1).
- The composed screens with the new pictures are the screens unit's and the integrator's.
