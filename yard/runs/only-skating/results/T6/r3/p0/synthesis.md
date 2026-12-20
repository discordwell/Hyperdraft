# T6 r3 p0 synthesis: the style, picked

Stage T6 (style) of `only-skating`, round 3, 2026-12-19. Work is in the graphics lane, uncommitted. Paths are from
that lane's root unless they start with `run/`.

**In one line.** The kept style is `vigil`: draft-2's sky at war lit rose, made final in code by the Codex agent
with the judges' mends and the best parts of the two looks set aside, and built one step beyond as a second setting
of the same code. The stage's gate passes on it.

## The pick

**Draft-2, *Vigil*, is the base.** All three judges rank it first. I opened the fights, run pages, homes and scenes
of all three drafts and agree: it is the only one that is dark, heavy and its own. Its faults were real and are
mended: lime conscripts, a pale third act, bone skeletons, a lilac run page, cards that lost the trick.

| | draft-2 as drafted | `vigil`, kept |
|---|---|---|
| A fight's stage, mean lightness at 1024 x 768 (Acts 1, 2, 3; my reading, one method) | 36, 37, 52 | 24, 24, 24 |
| The cast's near-black | 19.0% | 38.3% |
| The cast: red plus orange, lead hue | 1.0%, rose | 0.8%, rose |
| The Levy's coats | bright lime | grey olive drab, mud to the hem |
| The Attendants | pale bone, short coats | dark metal, long charcoal coats |
| A fight | a row on a flat floor | on levels, Scuff riding a rail, a lip or the coping |
| Where the rim and the haze are made | a pass over the frame | in every material |
| Draws in a fight | 3,952, 2,477, 2,080 | 88, 75, 81 |
| Foe ids with a figure of their own | 6 | 15, each in idle, attack and hit |
| Typecheck under the client's project | 1 error | clean |

## What is where

| Part | Where |
|---|---|
| The style packet | `docs/yard/only-skating/style/packet-vigil.md` |
| The look's code, where the client imports it (LN526 (6)) | `yard/games/only-skating/client/skin/` (`theatre.tsx` exports `vigil`, `vigilBeyond`, `Theatre`, `Broadcast`) |
| The render script and its page | `yard/games/only-skating/client/skin/render/` |
| The kept finals (70) | `art-runs/yard-only-skating/final/vigil/` |
| The composed screens (10 kept with masks, 6 one step beyond) | `art-runs/yard-only-skating/style/vigil/screens/` |
| The scenes (the intro's city, the wagon in the gate, both sizes) | `art-runs/yard-only-skating/style/vigil/scenes/` |
| The cast at one scale, and a fight with no frame pass | `art-runs/yard-only-skating/style/vigil/proof/` |
| The pose plan | `yard/games/only-skating/style/poses.json` |
| The references | `docs/yard/only-skating/style/references.json`, written by `art-runs/yard-only-skating/style/vigil/refs.mts` |
| The manifest's `art` | `yard/games/only-skating/game.json`: style `vigil` |
| The art tables | `yard/games/only-skating/art/tables.ts`: `vigil` is drawn in code, so the art plan counts no picture to paint |
| The look's test | `yard/games/only-skating/client/test/vigil.test.tsx` |

## What I took from each draft, and what I dropped

**From draft-2, *Vigil* (the base).**

- Took: the rose war sky as the one light, rose on rims and sky and never on cloth; the Unbending as giants in
  gothic plate, 1.70 of a trooper's height; the Attendants' tall glaives with a cold white core; the Bailiff's
  violet-edged hooks; the Greedygut and his cleaver; the gift as gaunt hands out of the dark; the wagon in the gate;
  the plug for the shell's stage, the one rig a figure, the key table and its plain stand-in; the render script.
- Dropped: the lime Levy; the pale dome; the bone Attendants; the frame pass as the carrier of the look; the paper
  ticket for End turn; system fonts; the lilac run page; small figures in the card pictures; a word and a number
  under each plate.

**From draft-1, *Iron Haze*.**

- Took: its level of dark for shadows and for Act 3; the rim and the haze written into the materials; the Levy in
  long mud-heavy greatcoats; dark-metal Attendants in long guards' coats; End turn as a kicktail iron plate; card
  pictures where the trick fills the frame; the intro's scale (the diagonal stair, the bridge, the giants on the
  wall, the chains); the yard's own type.
- Dropped: one azure haze over all three acts and four parties' cloth (L58 by eye); the finish made on a canvas
  after the draw, which the game's stage cannot do; the knights as statues behind the fight; the pale run page; the
  parcel gift; Velvet's long silver hair; the hazard-yellow parka (Scuff keeps her verdigris, the one cloth of its
  hue).

**From draft-codex, *Bell Brass*.**

- Took: fights staged on levels with Scuff riding in them; the run page as a map of the city with roads, a river
  and the boss drawn large; plates as an icon and a number; the line's read-out over the hand; hit poses that throw
  the whole body.
- Dropped: the toy cast and faces; the brass light (judge-bold: it is a lead or it is nothing); the painted stage;
  figures as flat prints; the brute's spiked iron jaw plate; JavaScript.

**New, from no draft.**

- **One step beyond (L138).** The same code has a second setting, `beyond`: the rose shrunk to a burning seam, gun
  flashes, tracers, falling debris and ash, the place taller and nearer, the knights bigger. `theatre.tsx` exports
  both. Screens 6 to 8 show it beside the kept look. A fight's stage reads about 24 in lightness kept and 18 to 19
  beyond.
- **One symbol for each kind of trick (LN617),** the same drawing on a card, in the line's read-out and on a skate
  spot of the run page: flip a halfpipe, spin an arrow going round, grind a rail, Hands an open hand. Grip is a fist
  and a number beside the line (LN600).
- **A figure of each foe id** of the six built parties and the Pay Wagon, 15 in all, each with a mark of its own.
- **One scale and one feet line a figure** in every pose of the figures alone.
- **Velvet built as a woman,** on the owner's words of today.

## Where the judges disagreed

- **Second place.** judge-rows and judge-buildable put draft-1 second; judge-bold puts draft-codex second. It does
  not move the base. I grafted from both. To overrule: nothing to undo.
- **By eye alone, judge-buildable prefers draft-1.** I kept *Vigil*: two judges prefer it by eye, the owner set one
  blue aside in round 1, and it is the one written to the engine. I took draft-1's dark and its material haze into
  it, which is what that judge liked. To overrule: name `Iron Haze`; its code is `yard/games/only-skating/look/
  draft-1/`, and it would need a rig and a plug.
- **Rose.** judge-bold calls rose the look's own cost: it is the hue of the style the owner just sent back. I kept
  it as light only, thin, on a dark world. To overrule: `P.vigil` in `client/skin/palette.ts` is the one colour.

## How it was made

The seat drew nothing. It briefed a Codex agent (`gpt-6.3-astra`, reasoning `xhigh`) on a fresh thread, opened every
render, and sent it back once with the faults it saw. Two rounds of the three allowed.

| Round | Time | Brief |
|---|---|---|
| 1 | 34 min | 17 items: the judges' mends, the grafts, every foe id, one step beyond |
| 2 | 28 min | 12 faults: a figure rescaled between poses; rose filling faces of things; Scuff too big and too bright; Velvet bulky and blue; a pale wall of mist; the run page short of colour; Beyond's Bailiff losing its outline; bright card frames; pale knights in the intro; heavy geometry; the kinds' symbols; Grip |

Chromium cannot start in Codex's sandbox, so a service in the seat's scratch ran the pinned render script on its
requests. It is stopped, and no browser is left. Codex wrote only in `client/skin/` and the seat's scratch (both
event streams audited; the render script's hash is unchanged; nothing under `look/` changed).

## Measured

- **The gate** (`pnpm yard check --stage T6 --game only-skating`, in the lane): `art.hue-spread` pass (58 examined),
  `art.public-paths` pass (200), `art.vibrancy-and-busyness` pass (62). At the base the two bands failed on count.
- **The finals** (`pnpm yard art check art-runs/yard-only-skating/final/vigil --game only-skating`): hue, vibrancy,
  busyness and consistency pass. 58 figures, red plus orange 0.8%, rose leads, near-black 38.3%, chroma 10.1,
  strong colour 12.4%, the busiest plate 4.7%. `coverage` fails: the pool asks 179 keys and a style sample is drawn.
- **The screens** (the same on `style/vigil/screens`): all 16 screens and 4 scenes pass. The kept ten hold 4.27 to
  6.50 hues and 7.1% to 17.4% strong colour. The outline part passes on the 32 figures of the ten kept screens (the
  weakest a median of 25.7) and faults the six beyond screens for having no mask: they are shown, not kept.
- **Types and tests:** `tsc -p games/only-skating/client` and `client/test` clean; the client's tests pass, 212 (207
  at the base and 5 new).
- **Names:** `belongs.py check` on the packet, the look's code, the tables, the test and the two scripts: exit 0.
- **Beside the yard's other looks (LN526 (5)),** by hand, no harness measure: on absolute shares `vigil` is 0.750
  from beast, 0.612 from last-train, 0.523 from the first game and 1.100 from delve, where delve to beast is 0.652.
  On the hue mix it is 1.002, 0.978, 1.185 and 1.131, where delve to beast is 1.046. The packet's section 10.
- I opened every render of both rounds.

## Carried from round 1, and dropped

- **Carried:** the cast and their wants; the three grounds and the home; Energy as a skate wheel; the zine's double
  page and its grammar (her pen line, dotted roads, a scribbled road, the lifted square on a chain, the boss drawn
  big, the key); intents as each party's want (sack, jaw, palm); rarity as a shape; the knights on the intro's wall
  (LN281); the 720 as two full turns; the "Belongs to one work" list; the first game's accepted plates, screens and
  scenes as the busy lines.
- **Dropped, as his words ask:** the pale paper and the hot rose ink (LN518); every painted picture and the image
  tool (LN526, LN527); the Attendants' broom and cloth and the brute's fork (LN520); the knights drawn narrow
  (LN519, LN553); the eighties candidate (LN271, retired by LN518).
- **Left in place:** `art-runs/yard-only-skating/final/hot-rose/` and `style/hot-rose/`. The client still imports
  those finals until the slice mounts the new look.

## Asks

- **Closed:** `T6-finish-pick` (to the owner): he answered it with LN518.
- **Filed:** `T6-look-paths` (harness): `yard/games/only-skating/look/` is in no lane's paths, so the stage's end
  will fault the three drafts' code folders. The kept look's code is in the lane's own `client/skin/`.
- **Read, open, not filed again:** `T6-cinema-pose`, `T6-cinema-colours`, `T6-cinema-pass`, `T6-sandbox-render`,
  `T6-look-near` (all to the harness).
- **To graphics, open:** `T2-client-pins`, the slice's.

## Done

- The style picked and made final in code: `vigil`, with one step beyond.
- The packet, the manifest's `art`, 70 finals, 16 composed screens, 4 scenes, the pose plan and the references.
- The gate passes. The client's typecheck and tests pass.

## Open

1. The look is not on the shell's stage yet. The slice mounts `Theatre`; until three harness asks are answered every
   trick is one blend, the shell's own colours sit over the look, and bloom and grain are left out.
2. The stage's end will fault the drafts' code under `look/` as outside the lane (`T6-look-paths`).
3. Nearness to the yard's other looks has no harness measure. By hand `vigil` is under the line to last-train and
   the first game on one reading and to beast and last-train on the other (`T6-look-near`).
4. The story this look was drawn from calls Velvet "he"; the owner's words of today say "she". The figure is a woman.
5. A dim blue patch of haze sits behind each figure in a fight, to hold its outline. It can read as a spotlight.
6. Faces and hands show the shapes they are built from. Small kit (the Sergeant's whistle) is lost at 1024 x 768.
7. The cast's strong colour fell from the draft's 19.1% to 12.4% as it went dark. The screens hold 7.1% and more.
8. The retired style's own test and references script (`art-runs/yard-only-skating/style/hot-rose/compose/`) no
   longer hold: the manifest names `vigil`.

## Late notes

Read at the start (169 rows), at each append to my notes, and before this report (200 rows, LN257 to LN628).

**Taken.**

| Row | How |
|---|---|
| LN258 | She is on her board in every picture, and rides a rail, a lip or the coping in every fight |
| LN259, LN260, LN261 | The Levy's empty sacks and sack intent; the brutes' jaw intent and cleaver; the lord's dome, his Attendants and their palm intent |
| LN266, LN272, LN274 | The packet's "Belongs to one work": no name, insignia, emblem, heraldry or model copied; every brief to Codex carried the barred cues |
| LN267 | The finish: weight, grit, a hard rim from behind, haze between the planes, in the materials |
| LN269, LN273 | Six parties and the Pay Wagon built, each known by its trope; the other nine parties' glances are in the packet |
| LN270 | Lord Alabaster: a plain metal skeleton in a white frock coat, nothing in his hand |
| LN271 | Read with LN518: the eighties candidate is retired and not drawn; recorded among the palettes set aside |
| LN281 | The Unbending stand on the intro's wall and either side of the gate, with none of the row's cues |
| LN314 | Its style findings hold in the new look: dark fights, the run page a place, the metal dead in dark metal |
| LN492 | Rendered on the Mac in the browser slot |
| LN493, LN517 | The look is the Codex agent's code; the seat drove it and drew nothing |
| LN518 | The kept look is dark, heavy and menacing; a fight's stage reads about 24 in lightness, where the draft's read 36 to 52 |
| LN519 | Each trope at a glance with weight: giant knights, ranks of conscripts, metal skeletons, brutes, a horned collector, colossal gothic places |
| LN520, LN524 | The Attendants hold tall staves ending in a long blade lit cold white; every weapon reads as one |
| LN523 | A card picture for each kind of trick and a plain ollie, not the 720 alone |
| LN526 | All six points: code, grimdark, Codex briefed and sent back, renders by the script, the measures, the code moved to the client with `poses.json` and the packet's 3D and SVG split |
| LN527 | The look is code the slice imports; the art plan counts no picture to paint |
| LN553 | The knights built massive; the Wrights' robe and the Huntsman's trophies set clear of the barred rows in the packet |
| LN577 | The gift is gaunt hands out of the dark with a cracked bearing; the Bailiff tall, dark and hooked |
| LN579 | Velvet's board never touches the ground, standing or seated |
| LN600 | The look's part: the kind is drawn as Hands, an open hand, and Grip as a fist and a number beside the line |
| LN614, LN620, LN622 | The look's part: Velvet is built as a woman |
| LN617 | One symbol for each kind of trick, the same on a card, in the line and on a skate spot of the run page |

**Not mine,** by the stage each is placed at, or by kind:

- T0: LN257. T1's research: LN265, LN525, LN541.
- T2's story and words: LN262, LN264, LN268, LN494, LN505, LN506, LN534, LN535, LN543, LN564, LN567, LN578, LN580,
  LN592, LN611, LN612, LN613, LN621, LN624.
- T3's mechanic: LN263, LN315 to LN327, LN497 to LN502, LN507, LN509 to LN515, LN521, LN522, LN529 to LN533, LN538,
  LN540, LN542, LN544, LN545, LN546, LN551, LN552, LN558 to LN563, LN565, LN566, LN568, LN569, LN572, LN573, LN574,
  LN576, LN581 to LN590, LN594, LN597, LN598, LN599, LN601 to LN605, LN607 to LN610, LN615, LN616, LN618, LN619,
  LN623, LN625, LN627, LN628.
- T4's pack: LN344, LN345, LN495, LN547 to LN550.
- T5's tuning: LN346 to LN353, LN373, LN557, LN571, LN575, LN591, LN626.
- T7's slice: LN282, LN329, LN331, LN343, LN358, LN369, LN372, LN404, LN496, LN503, LN508, LN528, LN536, LN537,
  LN539, LN554, LN555, LN556, LN593, LN596, LN606.
- Later stages': LN283 (A4), LN361 and LN393 (A1), LN391 and LN504 (A3), LN392, LN396 and LN398 (A6), LN397 (F3),
  LN406 (G2), LN407 (G1), LN410 (J2).
- Directions to the session, and a question on its reading: LN516, LN570, LN595.
