# T6 r1 draft-1: *Arc Haze*

One whole painted treatment of the research's direction A, cold blue haze, which carries the owner's fan-film finish
(LN267). Written blind.

## Where it is (all in the graphics lane)

- The document: `docs/yard/only-skating/style/draft-1.md`.
- The treatment: `art-runs/yard-only-skating/style/draft-1/`: `final/` (29 pictures and `manifest.json`), `raw/` with
  each picture's provenance, `matte/`, `rejected/` (4), `screens/` (10, with `masks/` and `screens.json`), `scenes/`
  (4), `jobs/` (the five batches as run), `compose/` (the prompt blocks in `jobs.py`; `finish.py`, `kit.py`,
  `parts.py`, `grounds.py`, `zine.py`, `screens.py`), `poses.json`.
- Check outputs and measures: this seat's scratch folder.

## What was done

- **The look.** Heavy, worn forms in a cold blue haze lit from behind; a hard white-cyan rim on every figure; sparks
  the only hot points; the darkest tone deep slate blue. The light is blue and azure and no figure wears blue (L58);
  each party has its own colour (Scuff lemon, the Levy olive, the Unbending ivory, the Greedyguts moss, the
  Attendants plum and silver, Velvet black velvet worn violet, Wheels jade). Each act's light comes from the story's
  ground and sky: violet windows in Act 1, white flares over pale concrete in Act 2, the dome's painted azure noon in
  Act 3.
- **The pictures, all through `codex_image.py`.** 33 generations for 29 kept: the hero's sheet and idle, attack and
  hit; Velvet; the Unbending (Act 1), a Greedyguts brute (Act 2) and an Attendant (Act 3), each in idle, attack at its
  contact frame, and hit; Wheels as the bystander; a Levy conscript; four card pictures across the acts; three board
  parts as relics; four places; the intro's first picture with a row of the Unbending on the wall (LN281); the
  Deep End's late scene as the cutscene panel. All opened and looked at.
- **Drawn in code.** Each act's near ground, contact shadows, the shell's plates, intent tokens (symbol and number),
  status chips, the crack of dark light for a debt, card frames with rarity notches, energy as a skate wheel and End
  turn as a deck (L61), piles, run bar, cans, and the whole run page.
- **Screens at 2560 by 1440 and 1024 by 768.** A fight in each act's place, the run (the zine's double page, B5.27),
  the home (the stash under the rail), and the two story pictures as shown. Every screen opened at both sizes.
- **Measured** with `pnpm yard art check` and its `measure.py` and `screen.py`; the pose plan written; the cost at the
  full count estimated; what belongs to other works listed and held (document sections 6 to 11).

## The measures, in short

- Cast (16): red plus orange 1.6% (references 9.8%), dominant yellow, near-black 22.4% (references 32.2%), chroma 8.4
  (band 6.6 to 22.9), strong colour 9.6%, consistency pass. Undecided overall: no lines before a style is picked.
- Screens: 0.0% to 1.2% red plus orange, 0.0% to 6.2% near-black, all azure-led; fights' chroma 14 to 24 and 34% to
  60% strong colour; no figure loses its outline (worst median 21.2 at the home, 25.6 on a fight).
- Costs: every screen holds 1.0 to 1.6 hues (the first game's accepted screens hold 3.83 at the least); the fights'
  figure band is 15.3% to 17.5% at 1024 and 12.6% to 15.7% at 2560 (the first game's 12.1% and 10.7%).
- Stage gate (`pnpm yard check --stage T6 --game only-skating`): `art.public-paths` passes (132 files). The two band
  checks fail with "names no art run yet": `game.json` gets its art block at the synthesis.

## Late notes (21 rows, as the file stood at the last read)

LN257 to LN274 and LN281 are taken (the result says how for each), but LN271, whose eighties candidate is the
research's direction B and another seat's; LN282 and LN283 belong to later stages (T7, A4).
The knights of LN281 stand on the intro's first picture in a design that carries none of the cues the row names.

## Faults found in this draft's own pictures, and fixed

- The conscript came on a skateboard (batch a's figure block named a board): the board moved into the skaters'
  blocks, an on-foot line added for everyone else, the conscript repainted.
- The hero's lemon coat came out mustard in shade (her idle 20% in the orange band): the coat's colour and grey wear
  held in her block over two repaints; the kept idle is yellow-led.
- Screens: an unreadable health number, a BUST stamp under a label, DON'T wider than its blot, a trench line under
  the hand, and Velvet cut off the 4:3 crop of the Deep End's scene; each fixed and re-rendered.

## Open

- One hue on every screen (1.0 to 1.6 hues held). It is the direction, and the treatment's largest cost.
- The fights are busier where the figures stand than the first game's accepted screens.
- The cast's chroma (8.4) sits low in the band: the knight, conscript, Velvet and Wheels are muted by design. A floor
  recorded on a more colourful pick could fail this cast.
- `art.hue-spread` and `art.vibrancy-and-busyness` cannot read a game with no art block; the synthesis writes it.
- The scenes read "fail" against no line, as any scene does before a style is picked.
- Not painted in this draft: the defeat poses, the bosses, the other eleven parties, the lord. The Deep End's panel
  paints clouds in a sky the story calls cloudless.
