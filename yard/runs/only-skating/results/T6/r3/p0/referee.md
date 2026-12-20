# T6 r3 p0 referee: the kept style `vigil`, held to the rows

Stage T6 (style) of `only-skating`, round 3, 2026-12-19. I changed no code. Paths are from the graphics lane's root
unless they start with `run/`.

**In one line.** The kept look answers the three words that sent the stage back: it is dark and heavy (LN518), each
party is known at a glance (LN519), and every weapon reads as a weapon (LN520). The gate passes. Six findings are a
fixer's, and the worst is not about colour: the packet draws Scuff as a girl of about fourteen, and the owner's
secret ending has her and Velvet kiss.

## What I opened and ran

- Every kept picture: screens 1 to 8 at 1024 x 768, crops of screens 2 and 3 at 2560 x 1440, both scenes, the
  lineup, all 70 finals (58 figures on contact sheets, the larger sheets for each party, 5 cards, the gift, 4 places).
- `pnpm yard check --stage T6 --game only-skating`, in the lane: `art.hue-spread` pass (58), `art.public-paths` pass
  (200), `art.vibrancy-and-busyness` pass (62).
- `node_modules/.bin/tsc -p games/only-skating/client`: exit 0. `client/test/vigil.test.tsx`: 5 of 5 pass.
- `python3 art-runs/yard-only-skating/style/vigil/keep.py --check`: the finals, screens and scenes are current.
- `tools/research/belongs.py --dir docs/yard/only-skating/research check` on the packet, the look's code, the tables,
  the test, the pose plan and the two scripts: exit 0, nothing matched.
- The packet, the two briefs to the Codex agent, the story's places (`docs/yard/only-skating/story/synthesis.md`,
  sections 5.2 and 12), and the belongs rows the packet cites.

## Findings a fixer takes (the gate's own words)

**1. Scuff is drawn as a child, and the owner's ending has her kiss Velvet. Worst 3.**
`docs/yard/only-skating/style/packet-vigil.md` says twice (the cast table and "Character colours") that Scuff is "a
small, thin girl of about fourteen". LN622, the owner's words of today, ends the secret ending with the skater and
Velvet kissing ("you make out with her"). Velvet is an adult. No owner row gives Scuff an age: "about fourteen" is
the packet's, and "kid" is the story's. Mend: the packet draws her as an adult, small and slight, the smallest
fighter, and the figure's head and body are checked so she reads as one. I hold this as a defect, not a reading to
offer. The story's half is finding 7.

**2. The Attendants' want and the Hands kind are one drawing. Worst 2.**
`yard/games/only-skating/client/skin/ui.ts` gives the Attendants' intent the `hands` glyph (the two `attendant` rows
of the Act 3 fight), the same open hand that marks the Hands kind in the line's read-out and on the Melon card. On
screen 3 an open hand sits over two foes and in the line at once, meaning two things. LN617 asks one clear symbol a
kind, "visually less confusing". The palm was right in round 1; LN600 made Hands a kind today. Mend: the Attendants'
want takes a drawing of its own (a rope on a post, a "keep off" plate).

**3. Act 3's dome is not the story's. Worst 2.**
The story gives the dome "a painted noon between the ribs, even, cold and shadowless, the only blue sky left", and
its lord keeps everything "like new" (story 5.2, `a2-close`, `a3-open`, `a3-end`). The kept dome has torn panels
with the war's rose sky coming through, and the noon is a small flaking fresco in tan (`sky.ts`, "Crumbling painted
noon"; screen 3). Nothing in it is blue sky, and a torn roof is not this lord's. Two judges asked for a dark dome on
LN518, and judge-rows said to "keep the pale only as the painted noon"; the pick went further and removed the noon.
Mend: whole panels and a cold blue painted noon, dim if the dark is to hold, with no war sky inside. Whether the
dome should be pale at all is reading A below.

**4. Velvet does not read as a woman. Worst 2.**
The synthesis says Velvet is built as a woman, on LN614, LN620 and LN622. In `char.villain.idle`, `char.villain.sit`,
the home and the wagon scene the figure reads as a man or as neither: a heavy brow, a straight coat, a man's stance.
The packet's words say "she"; the picture does not. Mend the figure, at a glance, in the same black velvet coat.

**5. The packet misquotes the brutes' belongs row. Worst 1.**
The packet's table gives row xenos-13 as "fungus, clan glyphs, red paint, checks, teeth-money, a spiked iron jaw
plate". The row's look is "a hunched green-skinned brute with a huge fanged jaw, small red eyes, long arms,
ramshackle scrap weapons and armour, clan colours and crude glyphs". The Greedygut is hunched, green, heavy-jawed,
long-armed and in scrap. The row's "instead" clears fangs, tusks, long arms, a heavy jaw and a brutish frame, and the
owner's row makes them green, so the figure can stand. The table must quote the row and say which cues are the
trope's and which the figure leaves out. The maroon strip on the shoulder plate is the one thing on him near "clan
colours": take it off.

## Findings for later stages

**6. A dim blue patch behind each figure reads as a lamp. Worst 1, for T7.** It is plain behind Scuff and the Levy on
screens 1 to 3. The synthesis lists it open; I confirm it by eye. With it, the three fights read alike: about 25 in
lightness each, and of their saturated pixels 60% to 87% are blue and 10% to 28% rose (my reading, one method, no
target; the art check's count of hues passes). The same blue is the fill light, the haze, the Attendants' coats and
the tint on the knights' plate, which is near what L58 bars for the light and the clothes.

**7. The story writes Scuff as a kid. Worst 3, for T2.** "Scuff is a kid skater" (story, "On one page"), and Velvet calls
her "kid" throughout. With LN622 the hero is written as an adult before that ending is written. Velvet may still say
"kid" to a younger skater. The story also calls Velvet "he" where the owner says "she".

## Readings the owner should see before they are built

Each is a row read another way on purpose. None is a fault of the gate.

| | Row | How it was read | Defensible? | To overrule |
|---|---|---|---|---|
| A | LN518 | Every place is dark, the dome too. The story, written after LN518, makes the dome pale concrete under an even noon | Yes: two judges read "dark" as every act. It costs the one place that looked different | Say the dome is pale |
| B | LN519, LN266 | "More directly" was answered with weight, scale and menace. The designs stay as far from the setting as before: the knights are medieval plate with a hammer and no far-future cue | Partly. The research's own rows (grimdark-9, grimdark-11) allow powered armour, a helm that hides the face and a squad that moves as one. A nearer knight is open inside the session's limit | Say the knights wear powered armour |
| C | LN267 | The finish is in code-drawn shapes: a hard rim, haze, soot | Partly. Weight and light are there. Faces and hands are plain shapes, the wear reads as marble veins, and bloom and grain are off on the shell's stage. It is short of "absolutely perfect, like that one fan film" | Say what must come nearer first |
| D | LN518 | Rose stays as the war's one light. Rose was the retired style's one ink | Yes: he retired the bright ink, not the hue. judge-bold flagged it | `P.vigil` in `client/skin/palette.ts` |
| E | LN271, LN272 | The 1980s candidate is retired and not drawn beside the kept look | Yes: LN518 says "no longer the bright 1980s ink" and is newer | Ask for it beside |
| F | LN526 (5) | The look is kept though, by hand, it sits nearer last-train's look than delve's is to the Beast's on both readings (0.612 under 0.652; 0.978 under 1.046) | Partly. No harness measure exists (ask `T6-look-near`). By eye they are apart, says the pick; I could not open last-train's screens in this lane | Name the other look |
| G | L57 | "Vibrant" is held at a floor the kept cast sets for itself (strong colour 12.4% over a floor of 10.9%, its own mean less two standard errors). Round 1's cast held 21% | Yes under LN518; the look is dim by design | Ask for more colour |
| H | the stage's rule on prompts | Both briefs to the Codex agent quote the owner's row naming the setting and tell it that setting "comes to mind at once". The packet's own blocks name no game | Yes under LN519, with the belongs table in each brief and every figure looked at against it | Strike the name from later briefs |

## The rows, one by one

| Row | Verdict | Where, or what is missing |
|---|---|---|
| L13-style | answered | The style is picked this round; T3 goes round after it |
| L57 | answered, with reading G | Three treatments drafted on composed screens, one kept; busyness passes (the busiest plate 4.7%) |
| L58 | partly | Rose is the light and nobody wears it. The cold fill's blue is also the Attendants' coats and the knights' tint (finding 6) |
| L61 | answered | Energy is a skate wheel with its count and its word; End turn is an iron kicktail that says END TURN; panels are flat |
| P13 | answered | Packet section 9 names the tools; the one new script is LN526's render script |
| P17 | answered | This report and the synthesis end on done and open, and offer no automation |
| B5.27-run-page | answered | Screen 4: the city across a double page, her line solid, open ways dotted, a shut way scribbled, a lifted square on a chain, the boss drawn large, a key in plain words |
| B5.25-kind | partly | Skating in every picture. Grim dark far future by its tropes and its sky; reading B |
| B5.26-send-up | answered | No name, face, logo, emblem or heraldry of the setting's. The Greedygut is the nearest figure to it (finding 5) |
| LN258 | answered | She is on her board in every picture and rides a rail, a lip or the coping in each fight |
| LN266 | answered | The packet's "Belongs to one work"; `belongs.py check` exit 0; one row misquoted (finding 5) |
| LN267 | partly | Reading C |
| LN269 | answered | Knights, conscripts, metal dead and their keeper, green brutes, the gods' Bailiff: each known at a glance on the lineup |
| LN271 | read another way | Reading E |
| LN272 | answered | No picture or design of that company's is copied; the candidate of that decade is retired (reading E) |
| LN281 | answered | The Unbending stand on the intro's wall and beside the gate; none of the row's barred cues is on them |
| LN518 | answered, with readings A and D | Every screen reads about 25 in lightness; soot, mass, a sky at war |
| LN519 | partly | Reading B |
| LN520, LN524 | answered | Glaives with a cold white core, bayonets, a bell hammer, a cleaver, hooked blades: each reads as a weapon of its kind at 1024 x 768 |
| LN526 | answered, but for (5) | Code only, no binary in the look; Codex briefed and sent back once; renders by the script and ignored by git; the code in `client/skin/`; `poses.json`; the 3D and SVG split. (5) is reading F |
| LN553 | answered | The knights are built massive; the packet's table sets the Wrights and the Huntsman clear of their rows |
| LN617 | partly | One symbol a kind on the cards, the line and the run page. The Hands symbol is also a foe's want (finding 2) |
| LN614, LN620, LN622 | partly | Velvet is "she" in the packet and not in the picture (finding 4); Scuff's age (finding 1) |

The stage's own checks:

| Check | Verdict |
|---|---|
| No prompt pulls one existing game's look | The packet's blocks: answered. The Codex briefs: reading H |
| No picture or model takes what belongs to one game | Answered; the Greedygut is the nearest (finding 5) |
| Every place's colour comes from the story | Act 1 answered (a cold blue haze, searchlights, candles). Act 2 partly (the story's low sky is lit white; the look's is rose with white flares). Act 3 contradicted (finding 3) |
| The measures are the art check's own | Answered: `refs.mts` measures with the art check's functions and the research's references are unchanged. The lightness and nearness figures are by hand and say so |
| The composed screens show every part | Answered: a fight in each act with figures on their ground, intents as a symbol and a number, a hand with a rarity mark on each frame, the run, the home, plates and hand under the feet, at 2560 x 1440 and 1024 x 768 |
| `game.json` names the art run and the kept style | Answered: `art.run` and `art.style` `vigil` |

## What I carried from the last result, and what I dropped

I referee a new round, so I carried nothing of round 1's verdicts. Its findings that still bear (dark fights, the run
page as a place, the dead as metal, the home under the busy line) are all met in the kept look.

## Late notes

Read at the start, at each append to my notes, and before this report: 200 rows, LN257 to LN628. The result lists
each one.

## Done

- The kept style held against every row the brief names, the late notes placed here and the story's places.
- The gate, the typecheck, the look's test, the finals' currency and the names check run again: all pass.
- Seven findings and eight readings written above.

## Open

1. Findings 1 to 5 wait for the fixer.
2. Nearness to the yard's other looks has no harness measure (`T6-look-near`).
3. The stage's end will fault the drafts' code under `yard/games/only-skating/look/` (`T6-look-paths`).
4. The look is not on the shell's stage yet (`T6-cinema-pose`, `T6-cinema-colours`, `T6-cinema-pass`).
