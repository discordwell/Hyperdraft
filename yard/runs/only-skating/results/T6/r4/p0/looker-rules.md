# T6 r4 p0 looker-rules: the kept look `vigil`, read against the rules and the owner's rows

Stage T6 (style) of `only-skating`, round 4 (a look-fix round), 2026-12-19. I changed no code and fixed nothing.
Paths are from the graphics lane's root unless they start with `run/`.

**In one line.** The round's open defect holds: Act 2's low sky is rose, not white, and its furnace fires are missing.
Seven more findings, none blocking. The worst ones are a status symbol that reads as spin, a line read-out that counts
toward the 720 alone, no look for the four gods, and a far future that barely shows.

## What I opened and ran

- Screens 1 to 5 at 1024 x 768 and 2560 x 1440, both scenes, the gift, the knight, trooper and Attendant finals,
  crops of every plate, chip and read-out.
- The packet (`docs/yard/only-skating/style/packet-vigil.md`), `yard/games/only-skating/client/skin/ui.ts`,
  `yard/games/only-skating/art/tables.ts`, the story's places (`docs/yard/only-skating/story/synthesis.md` 5.2 and 12).
- Round 3's synthesis, fixer, confirm and referee reports, `run/verdicts/T6.json` (all three checks pass at the
  lane's head), `run/asks.jsonl`.
- Measures, with the art check's own colour method (`yard/tools/art/check/measure.py`: L*, C*, the twelve hue bands),
  on the finals, the screens and the screens' masks. My scripts are in my scratch folder.
- `python3 art-runs/yard-only-skating/style/vigil/keep.py --check`: exit 0, the kept pictures match the renders.
- Last-train's kept screens (`night-line`) beside screens 1 and 2, by eye.

## Findings a fixer takes

**1. Act 2's light is not the story's. Worst 2.** The story lights No Man's Land with "a low sky lit white by flares
and the far guns; the camp's furnace fires the only warm points" (synthesis 5.2). In `final/vigil/bg.front.trench`
the top quarter's coloured pixels are 72.5% rose and 22.8% magenta, and 0.8% of them are near white. The rows of
screen 2's sky are 40% rose and 20% magenta. Bright warm pixels are 0.004% of the place, so the furnace fires are
missing too. Act 2 is also the place with the lightest rose sky of the three. Where: `client/skin/sky.ts` and
`world.ts` (Act 2), screens 2 and 7, `bg.front.trench`. To see it: open screen 2 and compare it with the row above.

**2. The Bailiff's debt status reads as the spin symbol. Worst 2.** `icons.debt` in `client/skin/ui.ts` is a gold
curled hook in a chip. At 1024 x 768 it looks like the spin arrow drawn backwards. On screen 2 it sits on the same row
as the gold spin arrow of "540 / 720". LN617 asks for one clear symbol for each kind and "visually less confusing".
The test "gives each foe's want and intent a symbol that is no kind of trick's" checks only wants and intents, and
it compares path strings, not what a player sees. Where: screen 2, the Bailiff's plate. Mend: a debt symbol with no
curl or arrow, such as a cracked coin or a tally.

**3. The line read-out counts toward the 720 alone. Worst 2.** `lineReadout` in `ui.ts` hard-codes the spin symbol and
"540 / 720" on every fight screen. LN522 and LN533 give every kind its own Ultimate and a way out of a debt. LN611
makes the feat grow by act. LN615 has the screen say how many more to land to clear the next debt. LN523 and LN525
fault the design for building the owner's one example and not the whole class, and this read-out does that again.
Where: screens 1, 2, 3 and 6 to 8. Mend: the read-out shows what is left to the next feat, or each kind's count
toward its own Ultimate. It must not name the 720 alone. T3's round 4 sets the numbers.

**4. The four gods have no look. Worst 2.** LN624 gives each kind of trick its own dark god (slaughter for spin, rot
for grind, excess for flip, schemes for Hands), and a blessing belongs to its god. The look has one sign for all of
them: "a crack of black edged violet, the same everywhere", "the only sign in the game" (packet, section 1 and the
belongs table). It also has one gift picture. Nothing on a card, the line, the map, the gift or the offer tells the
player which god a kind or a blessing belongs to. Mend: four marks of the game's own, kept clear of chaos-27, 60, 61
and 63 (no star of arrows, no runes, no set of god colours). Show each kind's god where its blessings are offered and
on the gift. If the marks need the gods' names, file an ask to the words lane (T2 places LN624).

**5. The far future barely shows. Worst 2.** LN258 sets the game in "the grim dark far future", LN519 asks for 40k
"far more directly", and B5.25-kind asks the look to be unmistakably of the theme's kind. The Levy carry bolt-action
rifles with bayonets under First World War steel helmets. The knights wear medieval plate with a mallet. The city is
gothic. The front is railway guns, sandbags and wire. In the composed screens only the Attendants' lit blade cores,
the gods' crack and the Pay Wagon are not medieval or 1916. Referee reading B raised this for the knights only. This
finding covers the whole look. Mend: far-future cues in every act that the belongs rows leave open, such as void
hulls low in the war sky, power cells and lit sights on the Levy's rifles (not the lasgun's design), cables and
augmetics, and the walking cathedral as a machine. LN281's bars still hold: no backpack power unit, no rounded
pauldrons.

**6. The home's gift reads as a present, not a bargain. Worst 2.** LN577 asks for the gods' bargain to read as more
sinister in its look. `relic.gift` does: gaunt hands and eyes in the dark. But the gift on screen 5 (the stash under
the rail, the first place every run meets the gods) is a pale grey parcel with a ribbon bow and a cream DON'T tag.
It is the lightest object on the lower half of the screen and reads as a gag. It also lacks the gods' crack, which the
packet's colour table puts on the gift. Where: screen 5, `client/skin/home.ts`. Mend: the same thing wrapped in a torn
page and tied with string, the crack leaking through, dark, with no bow.

**7. The fight names its spot without the spot's kind. Worst 1.** LN616 gives a skate area a bonus to its kind, and
LN617 makes the area's symbol its kind's symbol. The run page shows that symbol beside each fight. The fight's top bar,
where the bonus pays, shows "Crater Rim" in plain text with no symbol (`bar()` in `ui.ts`). Mend: the area's kind
symbols (one, two, or all four for the last park) beside the spot's name.

**8. The art tables still dress Scuff in hot rose. Worst 1.** `yard/games/only-skating/art/tables.ts` still writes
"a small young woman in a hot rose parka" (the `sheet.player` row and the card scenes, lines 186 and 284 to 294). It
also writes the places, panels and cards in the retired inks (cobalt, bare paper, plum, lemon; lines 163 to 300 and
339). The manifest names `vigil`, where rose is the light and nobody wears it (L58), and `pnpm art:catalog` reads
these tables. The header comment says "never these words", but a tool does not read comments. Mend: rewrite these
lines in `vigil`'s terms (verdigris parka, the packet's places), or take the stale scenes out. This is words only,
with no drawing.

## The rows, one by one

| Row | Verdict | Where, or what is missing |
|---|---|---|
| L13-style | answered | The style is picked; T3 goes round after it |
| L57 | answered | Three drafts on composed screens, one kept; the busiest plate is 4.7%; vibrancy holds its own floor (reading G) |
| L58 | partly | Rose is light only, and nobody wears it in the code. The art tables still put Scuff in hot rose (8). The cold fill's azure leads the coloured pixels of 11 of 18 idle finals, but the cloth under it is mostly neutral (the referee's finding 6) |
| L61 | answered | Energy is a skate wheel with its count; End turn is an iron kicktail that says END TURN; panels are flat |
| P13 | answered | Packet section 9 names the tools and forbids new ones |
| P17 | answered | This report ends on what is done and what is open |
| B5.27-run-page | answered | Screen 4: the city across the zine's double page, her line solid, open ways dotted, shut ways scribbled, the lifted spot on a chain, the boss big, the choices marked |
| B5.25-kind | partly | Skating in every fight and the intro; grim dark yes, far future barely (5) |
| B5.26-send-up | answered | No name, face, logo, emblem or heraldry of the setting's on any final |
| LN258 | partly | She skates in every fight and the intro; the far future is thin (5) |
| LN266, LN272, LN274 | answered | No barred cue seen against the packet's belongs table |
| LN267 | partly | Weight and light hold; the grit is one vein noise on metal, cloth and stone (referee reading C) |
| LN269 | partly | Five tropes known at a glance; the dark gods are a crack and nothing more (4) |
| LN281 | answered | The Unbending on the intro's wall: a bell helm with a slit, layered angular plate, a chain, a tabard; no barred cue |
| LN518 | answered, but 6 | Every fight is dark; the home's gift is the one light gag |
| LN519 | partly | Weight and menace yes; the far future no (5); referee reading B |
| LN520, LN524 | answered | Glaives with a lit core, bayonets, a hammer, a cleaver, hooks: each reads as a weapon |
| LN526 | answered, but (5) | Code only; renders by the script; the kept pictures current; (5) waits on `T6-look-near` |
| LN553 | answered | The knights are massive |
| LN577 | partly | The Bailiff and the gift picture are sinister; the home's gift is not (6) |
| LN600 | answered | Grip is a fist and a number beside the line |
| LN614, LN620, LN622, LN629 | answered in the look | Velvet reads as a woman; Scuff is grown. The tables' words (8) |
| LN616, LN617 | partly | One drawing for each kind on the cards, the line and the map; the debt status looks like spin (2); the fight bar has no kind (7) |
| LN624 | not answered | No mark for each god (4) |

## Nearness to the yard's other looks (LN526 (5))

The pick's two readings by hand put `vigil` nearer last-train's `night-line` than delve's look is to the Beast's.
By eye the two looks are far apart. `night-line` is a flat, bright cartoon with clean outlines. `vigil` is dark 3D
figures with rim light. What they share is a pink-magenta sky, which the Act 2 mend (1) makes smaller. No harness tool
reads this yet (`T6-look-near`), so I leave it open there and raise no finding.

## For the fixer

Findings 1, 2, 4, 5 and 6 change the drawing. LN526 (3) has the Codex agent draw and the seat brief it, three rounds
at most. Round 3's pick used three on its own thread. Findings 3 and 7 are interface SVG in `ui.ts`, and finding 8 is
words.

## Done

- The kept look read against every row the brief names, the late notes that bear on a picture, and the story's places.
- The round's open defect confirmed by measure, with the missing furnace fires added.
- Eight findings written, with where each shows and how to see it again.

## Open

1. LN526 (5) has no harness measure (`T6-look-near`). By eye `vigil` is apart from every other yard look.
2. Act 4's place, the park the collector hides (LN613), is not drawn. The story has not placed it yet.

## Late notes

I read the file at the start (200 rows), at each append to my notes, and before this report: 201 rows, LN257 to
LN629. LN629 (Scuff grown, Velvet a woman) was added while I worked, and I took it: the figures hold it, and the art
tables' words are finding 8. The result lists every row.
