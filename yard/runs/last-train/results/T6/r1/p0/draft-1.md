# T6 r1 p0, draft-1: *Night Line*, one painted treatment

Seat draft-1 of stage T6 (style), round 1. Direction A of the research, sodium violet warmed toward rose. Everything
is in the graphics lane (`yard-trunk-lanes/last-train/graphics`), uncommitted; the stage's end commits it.

## What was made

| Path (from the lane's root) | Holds |
|---|---|
| `docs/yard/last-train/style/draft-1.md` | The treatment: the look, the prompt blocks and colour lines (read by the jobs script), the cast by silhouette, the train, what is drawn in code, the screens, every measure, what belongs to other works, the pose plan, the cost, the research's questions answered, decisions, open |
| `art-runs/yard-last-train/style/draft-1/final/` | 36 finished pictures and `manifest.json`: Daisy (sheet, idle, attack, hit), the Devil, Clinker, three foes (one an act) in idle, attack and hit, the herd, the engine and six cars, three places and the cab, four cards, three fittings, the intro's first picture, the Act 1 midpoint panel |
| `.../draft-1/raw/`, `matte/`, `rejected/`, `jobs/` | the tool's pictures and provenance, the mattes, the 35 not kept, the four job lists |
| `.../draft-1/screens/` (+ `masks/`, `screens.json`) | three fights (one an act), the run, the home, each at 2560x1440 and 1024x768 |
| `.../draft-1/scenes/` | the intro's first picture and the Devil's panel, shown whole with their lines, at both sizes |
| `.../draft-1/compose/` | `jobs.py`, `finish.py`, `kit.py`, `parts.py`, `grounds.py`, `chart.py`, `screens.py`, `train.json` |
| `.../draft-1/poses.json` | the pose plan, in the pose-plan shape |

Every picture was made through `yard/tools/art/codex_image.py` (71 generations, all ok, queued on the machine's
image lock behind the other seats), and every one was opened and looked at. Terrain, the line, smoke, plates, intent
tokens, status chips, card frames and rarity marks, the energy gauge, the End-turn whistle, the run bar and the whole
chart are drawn in code.

## The treatment in brief

- A richly painted storybook finish, one plum line, no hatching; a violet night lit from below, rose at the horizon;
  fire small, lemon-white or pale blue; nothing near black, nothing orange.
- The light is split in the prompts: violet for places, a clear light for figures, so light and clothes never share a
  hue (L58). The first cast, under one light, came out violet with chroma 24; it was repainted.
- The train is the hero of a fight (LN221): the Devil's engine side-on, each installed card its own painted car of one
  length, coupled on in code from the locomotive to the caboose, painted by role (lemon Heat, azure strikes, jade cards
  and energy), with a chip over each car saying what it will do, the next to fire ringed (LN222, LN215). Daisy at the
  cab window; the herd on the tender.
- Foes alongside stand on the near ground at a nearer scale, a foe aboard on a roof; plates under feet, intents over
  heads as glyph and number, an intent's carriage ringed in lemon (LN219).
- The run is the Devil's printed chart pinned in the cab: soot on the way taken, lamp-lit ways open, washed-out ways
  shut with red discs, railroad signs for every stop, trouble marks, the boss at the end, the engine where she is
  (B5.27).
- Energy is the boiler's gauge, End turn the whistle (L61).

## The gate and the measures

`pnpm yard check --stage T6 --game last-train`, in the lane: `art.public-paths` (gate) pass, 152 paths; the two bands
fail with "examined 0" because `game.json` names no art run, which the synthesis writes.

`pnpm yard art check` on this draft:

| Folder | Verdict | Readings |
|---|---|---|
| `final` | UNDECIDED, no part failed | cast red plus orange 0.6% against 12.8% (pass); dominant green 2.5%; near-black 13.0%; chroma 13.9 inside 6.0 to 19.1; strong colour 9.2% (no floor yet); consistency 22 figures, 0 faults; busy plate 13.4% (no line yet) |
| `screens` | FAIL on scenes only | screens and outline undecided (no line); the four scenes fail "read against no line", the references' state before a style is picked |

Every screen holds 0.4% red plus orange or less (scenes 2.8% or less), near-black 8.3% or less, led by violet;
fights read chroma 25 to 33 and strong colour 46% to 62%. No figure loses its outline: the worst keeps a median edge
difference of 18.8 with 14.6% of its edge under 10. The fights hold 2.6 to 3.6 hues and a 15% to 21% figure band,
against the first game's accepted 3.83 and 12.1%: the cost of a violet-led sky and a detailed train.

Outputs are in this seat's scratch folder (`check-final.txt`, `check-screens.txt`, `gate.txt`, `screens_measure.jsonl`,
`pics_measure.jsonl`).

## Asks

None filed. The scenes' line and the art run's block are the synthesis's to record and write.

## Late notes

Read at the start, at each append to my notes and before this report: LN209 to LN225, then LN275 to LN278 (21 rows).

| Row | Status | How, or why |
|---|---|---|
| LN209 | taken | This session wrote every prompt, ran every picture through the yard's image tool and composed every screen with its own scripts; nothing from another seat |
| LN210 | taken | Daisy, a dead dairy cow on four legs, drives the stolen engine; the intro's first picture carries the owner's first clause |
| LN211 | taken | The chart prints the story's pun station names; no pun on a control ("End turn") |
| LN212 | not mine | Balance is T3's |
| LN213 | taken | The herd picked up rides on the tender; Clinker's line in the home; the boiler's gauge is energy |
| LN214 | taken | A card's face shows both uses, played and installed; an installed card is seen as its car (the rule is T3's) |
| LN215 | taken | Cars fire from the locomotive back; the chip over the next to fire is ringed |
| LN216 | taken | Coal Shovel, Steam Hammer and Salvage Crew painted as cars, the first two as cards |
| LN217 | taken | Dining Car and Runaway Boiler painted as cards, Dining Car as a car; the other three names are A3's to draw |
| LN218 | not mine | The draw cycle is T3's rule; nothing to draw |
| LN219 | taken | Foes aboard on a roof and alongside on the near ground; an intent rings the carriage it names; the chart marks Ahead, Alongside, Aboard |
| LN220 | taken | The Hangman Express drawn as Act 1's boss on the chart, the Company Town rolling in the Steerworks' backdrop, the Devil riding beside the cab in the Act 1 panel; the bosses' figures are open |
| LN221 | taken | The whole treatment: a side-on locomotive through violet underworlds, sparks, rods, burning trestles, enormous riders in the smoke |
| LN222 | taken | Every installed card its own painted car, by outline and paint |
| LN223 | not mine | Reaching a train that plays itself is T3's and A6's |
| LN224 | not mine | What the player decides with the engine running is T3's |
| LN225 | not mine | A verdict on the pitch |
| LN275 | not mine | Story defects for T7's words |
| LN276 | not mine | Words for T7 |
| LN277 | not mine | Facts for T3's mechanic |
| LN278 | not mine | Act 3's pun names for A4 |

## Done

- One painted treatment, whole: style, blocks, 36 pictures looked at, code-drawn parts, three fights, the run, the
  home and two scenes at both ends of the size grid, every one measured, the pose plan, the cost and the tool's faults.
- The cast inside the vibrancy band and far under the red-plus-orange line, with no figure losing its outline.

## Open

- The fights' hue count (2.6 to 3.6) and figure band (15% to 21%) sit past the first game's accepted screens; this
  game has no line until the owner accepts a screen.
- The scenes' readings fail against no recorded line, and the gate's two bands read nothing until the synthesis names
  the art run in `game.json`.
- Not painted: Buck, Bright, the Cash Cow, the three bosses, the Devil riding as a figure, Daisy's defeat, the
  engine's wheels and rods as a layer of their own. The fittings carry the first round's violet light.
- The Devil's panel has cattle skulls on the ground, painted unasked; a story reader decides.
