# T6 r3 p0 draft-1: Iron Haze

Stage T6 (style) of `only-skating`, round 3, the draft `draft-1`, 2026-12-19. Work is in the graphics lane,
uncommitted. Paths are from the lane's root unless they start with `run/`.

**In one line.** A grimdark look drawn in three.js by a Codex agent (gpt-6.3-astra, xhigh) from this seat's brief: a
cold war-film finish lit from behind through azure-slate haze, colossal gothic places, heavy figures known by
silhouette, glaives in place of the plungers, and one hazard-yellow skater. Three rounds; 67 renders; the art check
passes on the pictures and on the screens.

## What was made

| Part | Where |
|---|---|
| The treatment's document | `docs/yard/only-skating/style/draft-1.md` |
| The look's code (Codex's, about 2,700 lines of TypeScript and a pose script) | `yard/games/only-skating/look/draft-1/` |
| The pose plan, as data (9 figures, 57 poses) | `yard/games/only-skating/look/draft-1/poses.json` |
| The renderer (the seat's) | `yard/games/only-skating/look/draft-1/render.ts` |
| The renders, ignored by git (LN526 point 4) | `art-runs/yard-only-skating/style/draft-1/r3/` |

- **Figures alone** (transparent, 900 by 1200): Scuff in idle, roll, pop, spin, grab, grind, land, attack, hit,
  recover, defeat; the Levy, the Unbending, an Attendant, Lord Alabaster, the Greedyguts and the Bailiff in idle,
  attack (the contact frame) and hit; Velvet; Wheels.
- **Places:** `bg.city.stair`, `bg.front.trench`, `bg.dome.pool`, `bg.home.rail`. **Cards:** kickflip, fifty_fifty,
  melon, seven_twenty (one per kind of trick, across the places). **Things:** three board parts and a gift.
- **Screens** at 2560 by 1440 and 1024 by 768, with masks: a fight in each act's place, the run (the zine's page) and
  the home. **Scenes:** the intro's city and the Lift.
- r1's `draft-1` pictures are tracked in `art-runs/yard-only-skating/style/draft-1/`, so the new renders sit in `r3/`
  under it and are never read as one batch with them.

## The look, in brief

The research's direction A (the finish, LN267), made grimdark (LN518, LN519): hard cold backlight through haze, a rim
on every figure, warm light only as candle and furnace points, a cold desaturated grade with coloured darks. The haze
and the painted noon are held in azure (200 to 220 degrees), off delve's blue and violet. Each place takes its ground
and light from the story (synthesis 5.2): black stone and searchlights in the factory-cathedral city, grey mud under
white flares at the front, pale concrete under black ribs and a painted noon in the dome. The Unbending are colossal
pillars of stone-cut plate under bell helms with bell hammers, with none of LN281's cues; the Attendants carry long
curved glaives with lit cores, and their intent token is the blade (LN520, LN524). Energy is a skate wheel, End turn
and Continue a kicktail iron plate (L61). The document's section 7 lists what belongs to others, row by row.

## Measured

- **Pictures** (`pnpm yard art check art-runs/yard-only-skating/style/draft-1/r3 --game only-skating --parts
  hue,vibrancy,busyness,consistency,weather,likeness`): PASS. Red plus orange 0.6% (line 9.8%); dominant hue yellow;
  chroma 13.5 (band 6.6 to 22.9); strong colour 14.9%, 16.1% with the kept cast (floor 12.2%); busiest plate 3.1%
  (line 6.6%); 31 figures, 0 consistency faults.
- **Screens** (`... r3/screens --parts screens,scenes,outline`): PASS. 10 screens hold 4.00 to 4.87 hues (line 3.83),
  their figure bands 6.3% to 10.1% (lines 12.1% and 10.7%), strong colour 5.4% to 10.0% (floor 5.1%); 4 scenes pass;
  24 figures keep their outline, the weakest at a median of 24.5 (line 23.7).
- **Light** (measure.py): the fights 29.6 to 33.1 in mean lightness, near-black 21% to 29%, azure leading every screen.
- **Against the yard's other looks** (LN526 point 5; measure.py on the kept casts, a scratch script): on hue alone
  Iron Haze is 1.506 to 1.835 from delve, the Beast, the first game and hot-rose, where delve to the Beast is 1.170.
- **Names:** `belongs.py check` exits 0 on the look's code and on the document. **Types:** the look's `tsc` is clean.
- **The gate** in the lane: `art.public-paths` pass (197). The base already fails `art.hue-spread` and
  `art.vibrancy-and-busyness` on the kept hot-rose: 18 and 22 pictures examined against the plan's least of 27.
- I opened every final picture, and every picture of the two rounds before it.

## The rounds with Codex

| Round | Time | Sent back |
|---|---|---|
| 1 | 31 min | 19 faults: pale fog (fights at lightness 38 to 42), plush felt cloth, big heads, knights as tyre stacks with a horn for a hammer, cartoon skulls, Act 2 led by orange, a red End turn, the run page without a mask |
| 2 | 24 min | 9 faults: a sticker outline on every figure, Velvet's block of hair and his seat in the air, hard white beam planes and a city of boxes in Act 1, rain over the UI, goggle eyes, tyre bands on the brutes, Scuff's face lost, the run page lightest of all, a red Continue |
| 3 | 21 min | none: three rounds at most (LN526) |

Codex's sandbox cannot start Chromium (probed: it aborts), so a small service in the seat's scratch ran the pinned
`render.ts` and the art check on request and refused a changed renderer. It is stopped; no browser or server is left
running. Codex wrote nothing outside its paths (`git status` shows only the look folder, the render folder and the
document).

## Asks

- Filed: `T6-sandbox-render` (harness): a render route for a code-drawn look that a sandboxed agent can call.
- Read, not filed again: `T6-look-near` (harness), the measure of how near two looks are; the document's section 9
  gives this draft's reading on hue and on the whole composition.
- Open to `graphics`: `T2-client-pins`, the client's tests; T7's, not this stage's.

## Done

The treatment is drafted whole: brief, code, poses, 67 renders, the measures, the distance to the yard's other looks,
the cost, and the document.

## Open

1. The cast alone is darker than the references: near-black 40.1% against 32.2%; the metal figures alone lead with
   near-black (on every screen near-black is 21% to 29% and azure leads).
2. Faces and hair are faceted at a close crop; the brutes read soft; Scuff's grime reads near camouflage.
3. Ten parties and the named people are not drawn (their designs are written in the document's section 5 where a
   barred cue is near).

## Late notes

Read at the start, at each append to my notes and before this report: 164 rows, LN257 to LN592. Taken:

| Row | How |
|---|---|
| LN258 | She skates in every picture, through a city, a front and a dome at war |
| LN259, LN260, LN261 | The Levy's sack intent and empty sacks; the brutes' jaw intent and cleaver; the lord's dome and his Attendants |
| LN262, LN577 | The gift drawn wrapped, with the gods' crack of dark light through it; the Bailiff with violet-edged cracks |
| LN264, LN523, LN525 | A card picture and a pose for each kind of trick, the 720 among them, not it alone |
| LN266, LN268, LN270, LN272, LN274, LN281 | Section 7 of the document; no notice, no theme name, no copied design |
| LN267 | The finish's weight, grit and backlit haze on the game's own designs |
| LN269, LN273 | Six parties drawn, each known by silhouette; the rest's cues written |
| LN271 | Read with LN518: the eighties candidate is not drawn |
| LN314 | The round 1 referee's findings met in this look: dark fights, the run page's shapes and city, metal dead in dark metal, every screen under its busy line |
| LN492 | Rendered on this machine, about 30 seconds a batch |
| LN493, LN517 | The look is Codex's code; this seat drove gpt-6.3-astra itself |
| LN518, LN519, LN520, LN524, LN526 | The treatment itself (document sections 2 to 10) |
| LN553 | The knights' bulk in plate; the Wrights' robe colour and the Huntsman's trophies written clear of the barred rows |
| LN579 | Velvet's board never touches the ground |

Not mine, by the stage each is placed at, or by kind: LN257 (T0); LN263, LN315 to LN327, LN497 to LN502, LN507,
LN509 to LN515, LN521, LN522, LN529 to LN533, LN538, LN540, LN542, LN544 to LN546, LN551, LN552, LN558 to LN563,
LN565, LN566, LN568, LN569, LN572 to LN574, LN576, LN581 to LN590 (T3's mechanic); LN265 (a verdict that changes no
picture); LN282, LN329, LN331, LN343, LN358, LN369, LN372, LN404, LN496, LN503, LN508, LN527, LN528, LN536, LN537,
LN539, LN554 to LN556 (T7's slice; LN331's pose per kind of trick is in `poses.json`); LN283, LN361, LN391, LN393,
LN504 (A-stages'); LN344, LN345, LN495, LN547 to LN550 (T4's); LN346 to LN353, LN373, LN557, LN571, LN575, LN591
(T5's); LN392, LN396, LN398 (A6's); LN397 (F3's); LN406 (G2's); LN407 (G1's, the kept screens); LN410 (J2's); LN494,
LN505, LN506, LN534, LN535, LN543, LN564, LN567, LN578, LN580, LN592 (T2's story and words; the home's caption is the
bible's own line); LN516, LN570 (directions to the session); LN541 (T1's economy).
