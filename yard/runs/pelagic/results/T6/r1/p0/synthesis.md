# Pelagic T6 (style), round 1: the pick

Seat: synthesis, 2026-12-19. Lane: graphics.

## The pick

**Kept: draft-1, the lime mat. The kept style is `lime-mat`.**

Soft, solid three-dimensional sea animals stand on a pool of lit ground under one light from above. The light is
lime. Each depth falls to its own dark beyond the pool, never to black. Everything is code: three.js for figures and
places, SVG for panels and controls, canvas for washes. No picture was generated and none is committed (LN2033).

The kept look is not draft-1 as it stood. It is draft-1's code moved to the game's skin and built on in two Codex
rounds, with parts taken from both other drafts and the faults the judges named mended.

## What the judges said, and where they disagree

| Judge | First | Second | Last |
|---|---|---|---|
| rows | draft-1 | draft-codex | draft-2 |
| buildable | draft-1 | draft-codex | draft-2 |
| bold | draft-2 | draft-1 | draft-codex |

They disagree on first place. The bold judge ranks draft-2 first as the look most its own. The other two rank it
last: grey leads it, its fights hold 7 to 9% strong colour, its Blue and Sparks are the round's busiest screens, and
its stage of four stacked layers cannot go through the shell's stage.

Decided for draft-1. The owner's own verdict on vibrancy and busyness (L57) is this stage's band, and draft-2 is
weakest on it. draft-1 holds every row and is weakest on none.

**To overrule:** set `art.style` in `yard/games/pelagic/game.json` to a style built from draft-2. Its code is still at
`yard/games/pelagic/art/look/draft-2/` and its renders at `art-runs/yard-pelagic/style/draft-2/`. It then needs its own
packet, references and finals.

All three judges asked for the same mend whichever look was kept: colour that holds at depth. That is done (below).

## What was taken, and from where

Built by Codex on the kept code (model gpt-6.3-astra, reasoning effort xhigh, `codex exec`; two rounds of the three
LN2037 allows). The seat wrote the briefs and opened the renders of both rounds.

| Taken | From | Now |
|---|---|---|
| Colour held at depth; sulphur light on the Bottom | draft-codex; all three judges | Each depth holds lime and one more hue: the sun's pale yellow in the Blue, deep violet in the Sparks, sulphur and lilac on the Bottom |
| Broadbill, Auntie Glim, Agnes, the hairy crab; the full pose set | draft-codex, draft-2 | Four new models; idle, attack and hit for all 12 figures built, leave for all 7 foes |
| A thin edge on every figure | draft-codex; the build judge | An outline in the place's own dark; the weakest figure's edge reads a median 33.9 (draft-1: 23.0) |
| The Gang page with Balance mana and its one-line answer | draft-codex | Built as a screen |
| The join to the shell, and frame time through the shell's own stage | draft-codex | `theatre.ts` exports `Theatre` and `Title`; `benchmark.ts` |
| End turn as a whorled shell; a block as a line with a shield; a claw mark on an attacker | draft-2 | Built; "Attacking" and "Blocking" are no longer words |
| Words at rest under the next stage's gate | draft-2; the build judge | 23 to 25 words on the six fights; rules sit behind a press; no turn number; the word "Heat" is on no fight at rest |
| Story pictures as data | draft-2 (LN2044) | `tableaux.ts`: six tableaux, one function |
| Keeping off Magic's snow mark | draft-2 | A rule in the packet; Drift is falling diamonds |
| Maren's eyes; the hot jet | draft-1's own open list | Mended |

**Dropped, and why.** From draft-codex: the wine bars and hand panel, rose as the lead, the violet column as the
Sparks' lead, a fight of one follower against one foe (not a table of attackers and blockers), pink fans, brows on
animals. From draft-2: grey as the lead, the schools and spark fields (the busiest things of the round), a lime rim on
every figure (the light and the clothes would share a hue, L58).

**A fault of the seat's own, mended.** The first Codex brief asked for more lime and left out two lines the slice's
screens will be read against: hues held at least 3.83, and a figure band at most 12.1% at 1024 wide and 10.7% at 2560.
Round 1 failed both on most screens (the Sparks held 1.80 hues). Round 2 carried both lines and every screen passes.

**A trade.** Raising the hue spread brought the look nearer the yard's others: 0.55 from Last Train over all screens
(0.71 after round 1), 0.41 on the nearest single screen (Auntie Glim's fight). The bar is 0.29 (LN2037), still cleared.

## What was written

| Path | What |
|---|---|
| `yard/games/pelagic/skin/` | The kept look's code, 18 modules, about 2,950 lines (LN2040) |
| `docs/yard/pelagic/style/packet-lime-mat.md` | The style packet, in the one format; it parses with the art tool's reader |
| `yard/games/pelagic/game.json` | `art`: run `art-runs/yard-pelagic`, style `lime-mat`, the references, table `content` |
| `yard/games/pelagic/style/poses.json` | The pose plan |
| `docs/yard/pelagic/style/references.json` | The references: the research's 58, the named style, the picked floor and screens, the first game's accepted lines carried, four discarded palettes with why, the scenes |
| `art-runs/yard-pelagic/final/lime-mat/` | 56 pictures by catalog name, `screens/` (9 screens at 2 sizes, with masks), `scenes/` (6 at 2 sizes), `renders.json` |
| `art-runs/yard-pelagic/style/lime-mat/screens/` | The composed screens, with `scenes/` and `renders.json` beside them |
| `docs/yard/pelagic/style/draft-1.md` | A note at its top: kept, and where its code went |
| `run/asks.jsonl` | One ask, `T6-codex-sandbox-setting` |

Removed: `yard/games/pelagic/art/look/draft-1/`. LN2040 says the pick moves the kept code to the skin, so it is not
held twice. The two other drafts' code is untouched.

The pictures are ignored by git and are not committed. One command makes them again, from `yard/`:

```
node games/pelagic/skin/render.ts
```

It takes about 72 s. The seat ran it after round 2: all 104 pictures came out byte for byte as Codex's.

## What stands where each picture would have been (LN2033)

| A painted game has | Pelagic has |
|---|---|
| a sprite a pose | the figure's model function at that pose's moment |
| a place's plate | `makePlace(depth, kind)` in `places.ts` |
| a card's picture, a relic's | a small three.js scene of the same models |
| a story panel | a row of data in `tableaux.ts` |
| a title picture | the shell's `Title` over the Blue |

## The pose plan

`painted`: idle, attack, hit, leave. `code`: breathe, coil, strike, recoil, recover, defeat. Every move is made in
code; "painted" here means rendered as a picture by its catalog name.

`leave` is in `painted` on purpose. LN2044's build judge asked for one leaving move a family. With it there, the art
check's coverage asks every enemy for its way out. Seven foes have one: the pack squid, Carmine, the gulper, the
isopod, Broadbill, Auntie Glim and the hairy crab.

`pieces` is empty: the pool's card ids do not exist yet.

## Measured

| Reading | The kept style | The line |
|---|---|---|
| Red plus orange, the cast's 44 pictures | 0.8% | at most 5.5% |
| Chroma, the cast | 15.2 | 4.8 to 25.8 |
| Strong colour, the cast | 19.6% | the floor it sets, 11.3% |
| Busiest plate's figure band | 2.1% | at most 6.6% |
| Hues a screen holds, 18 screens | 4.28 to 5.68 | at least 3.83 |
| Figure band, 1024 wide | 4.7 to 10.8% | at most 12.1% |
| Figure band, 2560 wide | 4.7 to 9.4% | at most 10.7% |
| Strong colour, a screen | 43.4 to 72.7% | the floor it sets, 43.4% |
| The colour that leads a screen | lime on all 18 | |
| Weakest figure outline | median 33.9, at most 0.4% of an edge under 10 | the line it sets |
| Hues a scene holds, 12 scenes | 4.36 to 5.16 | the floor it sets, 4.36 |
| Near-black on a screen | at most 0.22% | |
| Nearest yard look | 0.55 over all screens, 0.41 on one screen | the bar 0.29 |
| Words on a fight at rest | 23 to 25 | under the target in `yard/harness/targets.ts` |
| Shell stage, five moving figures, software GL | 24 to 47 ms at 1024x518; 48 to 66 ms at 2048x863 | no line yet |

The frame time is from three runs on a loaded machine with no graphics card. It is slower than a player's machine
will be, and it was not measured on one.

## Checks run, at the end

- `pnpm yard art check ../art-runs/yard-pelagic/final/lime-mat --game pelagic`: PASS. 56 pictures; hue spread,
  vibrancy, busyness, coverage and consistency pass.
- `pnpm yard art check ../art-runs/yard-pelagic/final/lime-mat/screens --game pelagic`: PASS. 18 screens, 12 scenes,
  72 outlines, 0 out.
- `pnpm yard check --stage T6 --game pelagic`: `art.hue-spread` pass (44 examined), `art.public-paths` pass (94),
  `art.vibrancy-and-busyness` pass (47).
- `tsc -p games/pelagic/skin --noEmit`: passes.
- The packet read by `readPacket` in `yard/tools/art/packets.ts`: every block found; asking it for a stage line fails,
  as the format says it should for places drawn in code.

Coverage reads 0 keys: the game has no enemies or cards in its content yet, so it holds nothing to this plan today.

## Decisions

1. **draft-1 kept over draft-2.** Above, with how to overrule.
2. **The kept code is in `yard/games/pelagic/skin/`, not `yard/games/pelagic/art/built/lime-mat/`.** The brief names
   the second for a built style; LN2040 names the first for this game, and a late note outranks the brief. So
   `pnpm art:build` makes nothing here; the one command above does. To overrule: move the folder and fix its
   relative imports.
3. **No asked step and one beyond (L138).** The owner gave this look no direction of degree, so there is no pair.
4. **Two Codex rounds, not three.** Every line was met after the second. A third would have been polish.
5. **`leave` is a painted pose.** So the check enforces it. To overrule: move it to `code` in `poses.json`.
6. **The accepted lines are the first game's, carried.** The owner has accepted no Pelagic screen. To overrule:
   accept one, and record it with `yard/tools/art/check/record.ts`.
7. **draft-2 and draft-codex are in the references as discarded palettes**, each marked as set aside by this stage
   and not by the owner. To overrule: delete either entry.
8. **Intent chips stay on the fights as a stand-in.** Whether foes show intents or play a deck is the next stage's
   (LN2029).

## Late notes

Read at the start, at each append to the notes, and before finishing: 47 rows, LN2047 the last.

| Row | | How |
|---|---|---|
| LN2001 | taken | The title Pelagic is on the home, in drawn letters |
| LN2002 | taken | Every place, figure and card is the deep sea |
| LN2003 | taken | The fight is a table a Magic player knows; nothing of Magic's is drawn (the packet's belongs table) |
| LN2004, LN2005, LN2008 | not mine | The run's design, T3 |
| LN2006 | taken | The Gang page shows the Balance mana button and its one-line answer, as a stand-in; its rule is T3's |
| LN2007 | not mine | Research, T1 |
| LN2009 | taken | A card's rules open on a press, not a hover; the rest is T7's |
| LN2010, LN2011, LN2012 | not mine | The wiki: T7, T3, W1 |
| LN2013, LN2014, LN2015, LN2017 | not mine | The pool and events: T3, T2, T4 |
| LN2016 | taken | Keepsakes are shown as the things held, never a count |
| LN2018 | taken | Compared with the yard's three looks; 0.41 or more from each on every screen |
| LN2019, LN2020, LN2021 | not mine | The King Below's faults (LN2022) |
| LN2022 | taken | Those three listed as not mine |
| LN2023 to LN2026 | not mine | Research, T1 |
| LN2027 | taken | Pelagic's own frame, marks and colours of mana |
| LN2028 to LN2031 | not mine | The rules, T3 |
| LN2032 | not mine | Player text, T4 |
| LN2033 | taken | No picture generated or committed; Codex built the look; the table above says what stands where |
| LN2034 | taken | Hue spread and distance measured against the research's references and the yard's looks |
| LN2035 | not mine | The slice, T7. The skin and its join to the shell are what it will use |
| LN2036 | taken | Codex run as it says; never signed in or out |
| LN2037 | taken | three.js code; two rounds; every render opened; measured; the pick moved the code; packet and pose plan written |
| LN2038 | not mine | The slice, T7. The flat stage for a browser without WebGL2 is left to it, with a recipe in the packet |
| LN2039, LN2046 | not mine | The wiki's terms, T4 |
| LN2040 | taken | The kept code is in `yard/games/pelagic/skin/` |
| LN2041, LN2042, LN2043 | not mine | The story's notes for T3 |
| LN2044 | taken | A leaving move for every foe, enforced by the pose plan; story pictures are data, six built |
| LN2045 | not mine | Words on screens, T7 |
| LN2047 | taken | Direction A kept; not led by blue; no craft or diver; three depths; the named cast all built |

## Asks

- Filed: `T6-codex-sandbox-setting`, to harness. Chromium does start inside Codex's sandbox under one setting, which
  answers the open ask `T6-codex-browser`. It belongs in the guide for running Codex.
- Still open, from earlier seats, and bearing on this look: `T6-heat-word` (the shell reads the word "Heat" on a fight
  as a clock; the kept fights avoid the word at rest), `T1-yard-looks`, `LN2018-holder`.

## Done

- One look picked, with what was taken from the other two and what was dropped.
- The look built in code by Codex and moved to the game's skin.
- The packet, the manifest's art block, the pose plan, the references, the finals by catalog name and the composed
  screens are written.
- The art check passes on the finals and on the screens, and the stage's gate passes.

## Open

1. **The frame time is measured only in software.** 24 to 66 ms a frame through the shell's stage with five figures.
   No line holds it yet, and it was not run on a graphics card.
2. **The whale behind Carmine reads as a grey slab** on the Bottom's boss fight. It wants a jaw, a throat's pleats
   and a flipper to read as a whale at that size.
3. **The Bottom's upper water is a fairly strong lilac.** It passes every line; by eye it is a little sweet.
4. **The cast's rose is over the advisory margin** (8.4% against 5.3%). It is Maren's own colour and Agnes's. It
   decides nothing.

## Left for later stages

- The flat stage for a browser without WebGL2 (the slice's, LN2038). The recipe is in the packet, section 6.
- The rest of the story's pictures, about 84 rows of data in `tableaux.ts`.
- The story's other foes, each a model function on the same rig.
- `pieces` in the pose plan, once the pool's cards have ids.
- Recover and defeat run in code and have no rendered picture.
- The intent chips, the deck's counts and the Gang page's controls are stand-ins until the rules and pool exist.
- A Pelagic screen accepted by the owner, so the accepted lines become the game's own.
