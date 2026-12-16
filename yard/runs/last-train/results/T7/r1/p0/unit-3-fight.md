# T7 r1 p0: unit-3-fight

Stage T7 (the slice) of `last-train`, round 1, the unit "fight" of the architect's plan. Lane: graphics. Changes are
uncommitted. Paths are from the lane's root (`yard/...`) or the run folder (`run/...`).

**In one line.** Every foe now stands at one height, 24.5% of the screen. At that height a struck foe still clears the
figure gate's line. The Devil riding stands 1.4 times that height. A boss's intent no longer sits on our flatcars'
wheels. The three waiting tests skip until their asks land. Cowcatcher's cut name is the harness's one-pixel slack
(ask `T7-name-slack`).

## What changed

`yard/games/last-train/client/`:

- `layout.tsx`
  - `FOE` goes from 0.212 to 0.245, and `BOSS` (1.12) is gone. Every foe, the Hangman and the Company Town included,
    stands at the one height.
  - `RIDER` = 1.4 applies to the foe whose train data's role is `devil` (Act 3's boss).
  - A foe aboard keeps its head under the run bar. Where its car's roof is too high for that, it stands down in the car.
  - The intent of a foe alongside that stands under the rail now stands `INTENT.rail` (24 px) under it. Before, the gap
    was 6 px.
  - `NUMBER` and `chipBox` give a car chip's box with its number disc. A chip lifted clear of an intent now lifts its
    number clear too.
  - The room the foes ahead take is capped, so the train keeps room for its cars' chips to stand apart.
- `scene.tsx`: exports `figuresOf(layout, foes)`, which the stage scene and the layout test share. The figure ids,
  arts and order are unchanged (LN330).
- `fight.tsx`: `ChipFace` reads its number disc from `NUMBER`. A card marked over a coupled card stands with its
  number clear of the chip under it.
- `test/layout.test.tsx`
  - New test "the struck figure", one per size of the grid. For every case of the pack, and for every foe kind alone
    in each place, it plays a hit on every foe at once through the shell's own `Director`, at off, light and lively.
    It reads each figure as the walker reads the stage probe: the pose's alpha height at the idle's scale, times its
    squash. The tallest figure must reach `FIGURE_LEAST`, which the test reads from the check.
  - The walk of every layout gains these invariants:
    - every foe stands at the one height, and the Devil riding stands `RIDER` times it;
    - no foe stands under the run bar;
    - no intent under the rail stands closer to it than `INTENT.rail`;
    - no chip's number meets an intent.
- `test/fight.test.tsx`: these three tests wait on another lane's change, as the shape's rule 2 says. Each now runs only
  when the export it needs is there:
  - "Hard's Ear Tag" waits on `hardJunkWords` (ask `T7-ear-tag-words`);
  - the two "a car's words where it stands" tests wait on `carWords` (ask `T7-car-words`).

Unchanged: `table.tsx` (its `carWords` stand-in stays until `T7-car-words` lands), `gestures.tsx`, `art.tsx` (the
renderer slot stays open, LN328, LN342, LN368), `sizes.tsx` and `art/sizes.ts`. No pose was added and no picture was
made.

## `screen.figure-size`: the cause

- The gate's line is half the figure band, 20.83% of the screen. At 0.212 a foe stood 1.8% over it.
- At the moment a blow lands, the shell's hit squashes the struck foe by 6% (`stage/director.ts` `react`).
- The hit pictures of the brand hand and the Brand Inspector stand 91.3% as tall as their idles. The stage draws every
  pose at its idle's scale.
- So in each failing blow frame, the struck foe was the tallest figure, and it stood under the line:

| Frame | Foe | Tallest figure |
|---|---|---|
| `a1_gate` | the Yard Bull | 20.5% |
| `a2_gang` | the Rail Gang | 19.9% |
| `a1_inspector`, at light and lively | the Brand Inspector | 18.2% |
| `a1_inspector`, at off | the Brand Inspector | 19.3% |

- The engine never reaches the line. It is at most 20% of the screen, and it shrinks as the train grows.
- The new test reproduces the gate's own numbers at 0.212: 20.5%, 19.9%, 18.2%, and 19.4% at off.
- At 0.245 the shortest struck foe stands 21.0%.
- I built the client into my scratch folder and read the stage probe at 1024 by 768 and 1440 by 900. The tallest
  figure in each blow frame:

| Frame | Tallest figure |
|---|---|
| `a1_inspector`, light | 21.0% |
| `a1_gate`, light | 23.7% |
| `a2_gang`, lively | 23.0% |

## Checked

- `tsc -p games/last-train/client` and `tsc -p games/last-train/client/test`: clean.
- My six test files: 96 pass and 3 skip (the waiting tests).
- The whole client suite at this moment: 205 pass and 5 skip.
- Each new invariant fails without its fix:
  - the old foe height fails the struck test;
  - a 6 px intent gap fails "on the wheels";
  - no aboard clamp fails "under the run bar" at 1024 by 768;
  - no ahead cap makes the chips meet with stretched foes ahead.
- One exception: no case of the walk lifts a chip into an intent today, so the number-disc invariant holds with or
  without its change. That change is defensive.
- I photographed my build at 1024 by 768 and 1440 by 900:
  - The Devil riding reads at a glance.
  - The boss intents stand 32 px under the rail, on their own figures (`a1_hangman`).
  - A foe aboard stays under the bar.
- I ran no `pnpm gfx`, `gfx:input` or gate. Those are the integrator's.

## Hand clipping: Cowcatcher at 1024 by 768

I measured the built client in the browser. On `rest-fight` and `fight-hook`, Cowcatcher's name is on a 124 px face at
name step 0 (16 px).

- Its `scrollWidth` is 84 against a `clientWidth` of 83. The shell's `Card` fit allows one pixel of slack, so it keeps
  the name at that step.
- Its words' rects run 1.08 px past the box. The walker faults anything over 1 px (`sidesPast > 1`), so it faults the
  name.

This is the slack in beast's open ask. I filed `T7-name-slack` for this run, to harness, with these numbers, and I did
not narrow the hand to get round it.

## For the integrator and the look unit

- Section 3 of the packet still says "21.2% ... a boss 1.12 times that" and "A foe is 163 px". The layout now holds:
  - every foe at 24.5% of the screen (188 px at 1024 by 768);
  - the Devil riding at 1.4 times that.
- The look unit writes that section.
- Every composed fight screen changes once it is made again from the build. The foes are larger in the figure band, so
  `art.screens` busyness at 1280 may move.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | Every foe 24.5% tall, the same for all, so the shortest struck foe still clears the line | Stand only the two brand imps taller (their hit pictures are short), keep the rest at 0.226; or ask Codex to repaint their hits | The look rule is one height for every foe; the test reproduces the gate exactly; the margin is 0.9% at the worst | `FOE` in `layout.tsx`; the struck test then names each frame under the line |
| 2 | The Devil riding 1.4 times the one height | 1.12, or "as tall as the engine" taken literally (the engine is smaller than a foe on screen) | T6 finding 3: at 1.12 the man on the horse is under a man's scale; at 1.4 he stands 34% of the screen, over the rear cars | `RIDER` in `layout.tsx` |
| 3 | The Hangman and the Company Town lose their 1.12 and stand at the one height | Keep a boss multiplier | The architect's "every other foe keeps the one height" | Put a multiplier back in `foeH` |
| 4 | A foe alongside whose head has no room under the rail carries its intent 24 px under the rail, on its own figure | Over its head, over the train | The early slice's players: an intent 6 px under the rail read as the train's | `INTENT.rail` |
| 5 | Two Heelers at 1024 by 768 keep the "as clear as the ground lets it" rule | Move Daisy's plate out of the column under the engine, or stagger the dogs in depth | The ground right of Daisy's plate is 732 px; two dogs at the one height are 511 px each | A new place for Daisy's plate when foes alongside crowd the ground |

## Open

1. At 1024 by 768 two Heelers overlap more than before. The second dog shows 43% of itself clear of the first, against
   65% at the old height. Their heads, intents and plates stay clear. The cause is geometry: one height for every foe,
   and Daisy's plate column under the engine. Larger windows show 75% or more.
2. Cowcatcher's name is cut at 1024 by 768 (`screen.clipping`, gate). It waits on `T7-name-slack`.
3. The three skipped tests wait on `T7-car-words` and `T7-ear-tag-words`.

## Late notes

I read 56 rows, LN209 to LN387, at the start, at each append and before finishing. None was added while I worked.

- Taken here:
  - LN219 and LN220: each place and each boss are laid out at the one height, and the struck test covers them.
  - LN221 and LN222: the side-on train is kept, and each car's chip is clear of the intents.
  - LN279: finding 3 and the fight's part of finding 6.
  - LN290: ten flatcars lay out.
  - LN328, LN342 and LN368: the slot stays open; no Theatre commit is named in the stage note.
  - LN330: the scene is unchanged.
  - LN371, LN374, LN375 and LN381: no picture was made.
  - LN382: no build was thrown away; the playable build is untouched.
  - LN387: kept the early slice's fight and changed only what failed.
  - LN210, LN211 and LN214: no player string or gesture changed.
- The rest belong to other units or stages.
