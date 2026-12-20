# T6 r3 p0, draft-2: *Vigil*, a sky at war lit rose

One treatment of the style, drawn in code by a Codex agent (`gpt-6.3-astra`, reasoning `xhigh`) on LN526's terms,
in the graphics lane of `only-skating`. Paths are from the lane's root, or the run folder (`run/`).

- **The document:** `docs/yard/only-skating/style/draft-2.md` (the look, the barred cues, the places, the cast and
  its weapons, the controls, the run page and home, the pose plan, every picture and screen, the measures, the cost,
  what the tool did badly, the decisions, what the pick moves, and what is open).
- **The code (committed by the stage):** `yard/games/only-skating/look/draft-2/`: `palette.ts` (the style
  paragraph), `materials.ts`, `cast.ts`, `armour.ts`, `bones.ts`, `heads.ts`, `costume.ts`, `props.ts`,
  `poses.ts`, `world.ts`, `sky.ts`, `landing.ts`, `home.ts`, `pictures.ts`, `map.ts`, `ui.ts`, `stage.ts`,
  `theatre.tsx` (the client's plug, as beast's), and `render/` (`render.ts`, the seat's render script; `page.ts`
  and `index.html`, every shot).
- **The renders (not committed; a `.gitignore` of `*`):** `art-runs/yard-only-skating/style/draft-2/render/`:
  29 figures alone in their poses, 4 places, 4 cards (spin, flip, grab, grind), the gods' gift, the intro's first
  picture, the wagon gate, a lineup of every figure at the stage's scale, 5 composed screens at 2560 x 1440 and
  1024 x 768 with figure masks (a fight in each act's place, the run, the home), and 2 scenes at both sizes.

## The look

The far guns light the sky from the horizon up: one long rose vigil lamp under a bruised slate zenith. Everything
else is a heavy dark shape against it: soot, wet slate, rust, bone and mud, a cold slate haze between the planes, and a
rose rim on every figure's back edge with a dim cold fill on its face. Rose is the light only (L58): Scuff wears a
weathered verdigris parka, the Levy olive drab, the Unbending blackened iron and bone cloth, the Attendants slate-blue
coats over dark bronze bones, the brutes their green, the Bailiff a bruised violet-grey. Giant knights in gothic plate
(1.70 times a trooper's height, 2.56 times his width), conscripts in greatcoats with bayonets fixed, tall metal
skeletons with long lit-core blades, hunched brutes with cleavers and hooks, a horned collector with hooked blades, and
a cathedral city that dwarfs them all, every design the game's own. Three dimensions draw the figures, places,
weapons, cards, gift and story pictures; SVG and HTML draw the plates, intents, chips, hand, Energy, End turn, the run
page and the captions.

## How it was made

The seat wrote Codex a brief (the direction, the story's places and cast, the research's look findings and barred
cues, LN526's words), ran it, opened every render, and sent it back twice with the faults it saw: round 1 read as clean
toys in a pink fog (21 faults sent), round 2 as the right look not yet dark, with rose on clothes and Velvet sitting on
air (11 faults sent), round 3 is kept. Chromium cannot start in Codex's sandbox, so a service in the seat's scratch ran
the seat's render script, pinned by its hash, on Codex's requests: the render script uses the SOFTWARE flags of
`yard/loops/picture-diff.ts` and the machine's browser slot. Round 3's full set renders in 121.6 s.

## Measures (round 3, `pnpm yard art check` with `--game only-skating`)

- The cast (29 figures): red plus orange 1.0% (line 9.8%), lead hue rose 6.0%, near-black 19.0% (printed), chroma
  14.1 (6.6 to 22.9), strong colour 19.1% (floor 12.2%), consistency 0 faults: pass. The busiest plate 5.7% (line 6.6%).
- The screens: hues held 5.01 at least (line 3.83), figure band at most 11.4% at 1024 and 10.0% at 2560 (lines 12.1% and
  10.7%), strong colour 5.9% at least (line 5.1%), the weakest figure's outline 25.5 (line 23.7): pass. Scenes: pass.
- `coverage` fails: the pool asks 185 keys and a style draft draws a cast, four places and four cards.
- The gate in the lane: `art.public-paths` passes (197 files); `art.hue-spread` and `art.vibrancy-and-busyness` fail
  on round 1's `hot-rose`, which the manifest still names, for 18 and 22 pictures against the plan's 27 enemies.
- Beside the yard's other looks (by hand, pending `T6-look-near`): on the hue mix Vigil is farther than delve's
  voxel is from beast's gloss (1.046) from every look but beast's (0.988); on absolute shares it is nearer than that
  line's 0.652 to every look but delve's. Document, section 8.

No regression test: this seat changed no code of the game or the harness; the treatment is new, its rigs were checked
by Codex's own pose and blend samples (286) and a strict typecheck, which I ran again (clean).

## Asks

Filed: `T6-cinema-colours` (harness: the shell's 3D stage draws a fixed cyan halo behind every foe, fixed flashes and
rings and its own hemisphere light, and dims figures by their materials' colours, which no style can set). Read, not
filed again: `T6-look-near` (harness, open, another seat's). No open ask is addressed to graphics for this stage
beside `T2-client-pins`, which is the slice's.

## Late notes

Read at the start (LN257 to LN592, 164 rows), at each append to my notes, and before this report (169 rows; LN593 to
LN597 came in while I worked).

| Row | Status | How, or why |
|---|---|---|
| LN257 | not mine | T0's: the run's start; placed at T0 |
| LN258 | taken | Every place is the grim dark far future at war and Scuff is on her board in every picture of her |
| LN259 | taken | The Levy carry empty sacks and their intent is a sack beside the blade |
| LN260 | taken | The Greedygut's cleaver, meat hook and bib, and an open jaw for its hunger intent |
| LN261 | taken | The Attendants' palm intent (off my floor) and Lord Alabaster in his own design at the Deep End |
| LN262 | not mine | T2's story and words; placed at T2 |
| LN263 | not mine | T3's mechanic; placed at T3 |
| LN264 | not mine | T2's story and words; placed at T2 |
| LN265 | not mine | A verdict on Games Workshop's possible objection; it changes nothing the session declined |
| LN266 | taken | No name, character, design, emblem or kit of the setting in the brief or the code; the barred cues are in the document's section 2 |
| LN267 | taken | The film finish asked of the look in code: weight, worn materials, hard rim light, haze between planes, grain and bloom |
| LN268 | taken | No notice of anyone's copyright on any screen |
| LN269 | taken | Knights, conscripts, metal undead and their keeper, green brutes and the gods' Bailiff each drawn by their trope in the game's own design |
| LN270 | taken | The collector is Lord Alabaster, a metal skeleton in a white frock coat with a lens on a chain and no staff; the theme's name is nowhere |
| LN271 | taken | Read with LN518: the bright eighties ink is no longer kept, so this treatment is grimdark, and nothing of Games Workshop's is copied |
| LN272 | taken | No Games Workshop picture or design copied; the brief names none |
| LN273 | taken | Six parties built in three dimensions with their own trope designs; every other enemy id has a plain stand-in, listed, and a glance table in the document for later stages |
| LN274 | taken | Every party under the game's own name and design |
| LN281 | taken | The Unbending stand on the wall in the intro's first picture and either side of the gate in the wagon panel, in Act 1's fight, with none of the row's cues |
| LN282 | not mine | T7's slice; placed at T7 |
| LN283 | not mine | A4's; placed at A4 |
| LN314 | not mine | Placed at T7: the slice's mends of round 1's style findings; this round replaces that style |
| LN315 | not mine | T3's mechanic; placed at T3 |
| LN316 | not mine | T3's mechanic; placed at T3 |
| LN317 | not mine | T3's mechanic; placed at T3 |
| LN318 | not mine | T3's mechanic; placed at T3 |
| LN319 | not mine | T3's mechanic; placed at T3 |
| LN320 | not mine | T3's mechanic; placed at T3 |
| LN321 | not mine | T3's mechanic; placed at T3 |
| LN322 | not mine | T3's mechanic; placed at T3 |
| LN323 | not mine | T3's mechanic; placed at T3 |
| LN326 | not mine | T3's mechanic; placed at T3 |
| LN324 | not mine | T3's mechanic; placed at T3 |
| LN325 | not mine | T3's mechanic; placed at T3 |
| LN327 | not mine | T3's mechanic; placed at T3 |
| LN329 | not mine | T7's 3D stage; the treatment's theatre.tsx plugs into the shell's stage as beast's does |
| LN331 | not mine | T7's beats; the treatment's poses are named in code (poses.ts) for its pose table |
| LN343 | not mine | T7's |
| LN344 | not mine | T4's pack; placed at T4 |
| LN345 | not mine | T4's pack; placed at T4 |
| LN346 | not mine | T5's tuning; placed at T5 |
| LN347 | not mine | T5's tuning; placed at T5 |
| LN348 | not mine | T5's tuning; placed at T5 |
| LN349 | not mine | T5's tuning; placed at T5 |
| LN350 | not mine | T5's tuning; placed at T5 |
| LN351 | not mine | T5's tuning; placed at T5 |
| LN352 | not mine | T5's tuning; placed at T5 |
| LN353 | not mine | T5's tuning; placed at T5 |
| LN358 | not mine | T7's slice; placed at T7 |
| LN361 | not mine | A1's; placed at A1 |
| LN369 | not mine | T7's |
| LN372 | not mine | T7's hand-off of the slice to Codex |
| LN373 | not mine | T5's tuning; placed at T5 |
| LN391 | not mine | A3's pool; placed at A3 |
| LN392 | not mine | A6's; placed at A6 |
| LN393 | not mine | A1's; placed at A1 |
| LN396 | not mine | A6's; placed at A6 |
| LN397 | not mine | F3's; placed at F3 |
| LN398 | not mine | A6's; placed at A6 |
| LN404 | not mine | T7's slice; placed at T7 |
| LN406 | not mine | G2's; placed at G2 |
| LN407 | not mine | G1's; placed at G1 |
| LN410 | not mine | J2's; placed at J2 |
| LN492 | taken | The renders ran on the Mac in the browser slot; nothing on Boat was touched |
| LN493 | taken | The look was drawn by the Codex agent from the seat's briefs; the seat drew nothing itself |
| LN494 | not mine | T2's story and words; placed at T2 |
| LN505 | not mine | T2's story and words; placed at T2 |
| LN506 | not mine | T2's story and words; placed at T2 |
| LN495 | not mine | T4's pack; placed at T4 |
| LN496 | not mine | T7's tooltips and wiki links |
| LN497 | not mine | T3's mechanic; placed at T3 |
| LN498 | not mine | T3's mechanic; placed at T3 |
| LN499 | not mine | T3's mechanic; placed at T3 |
| LN500 | not mine | T3's mechanic; placed at T3 |
| LN507 | not mine | T3's mechanic; placed at T3 |
| LN501 | not mine | T3's mechanic; placed at T3 |
| LN502 | not mine | T3's mechanic; placed at T3 |
| LN503 | not mine | T7's gesture for Pressure Flip |
| LN508 | not mine | T7's slice; placed at T7 |
| LN504 | not mine | A3's pool; placed at A3 |
| LN509 | not mine | T3's mechanic; placed at T3 |
| LN510 | not mine | T3's mechanic; placed at T3 |
| LN511 | not mine | T3's mechanic; placed at T3 |
| LN512 | not mine | T3's mechanic; placed at T3 |
| LN514 | not mine | T3's mechanic; placed at T3 |
| LN513 | not mine | T3's mechanic; placed at T3 |
| LN515 | not mine | T3's mechanic; placed at T3 |
| LN516 | not mine | The hosted ask's model: not the look's |
| LN517 | taken | The seat drove a Codex agent on gpt-6.3-astra itself (three rounds at most) |
| LN518 | taken | Dark, heavy, worn and menacing: a slate world under a rose war sky, soot and mud, figures as dark masses rimmed in rose |
| LN519 | taken | Each party's trope at a glance with weight and menace: giant knights, gaunt metal skeletons, brutes, conscripts in ranks; gothic city at vast scale; no Games Workshop name, insignia or design |
| LN520 | taken | Every weapon drawn as a weapon of its kind: bayonets, bell hammers, lit-core blades, cleavers and hooks, hooked blades |
| LN524 | taken | The Attendants carry long staves ending in long blades with a cold white lit core, never green and never a household thing |
| LN521 | not mine | T3's mechanic; placed at T3 |
| LN522 | not mine | T3's mechanic; placed at T3 |
| LN523 | taken | Card pictures for every kind of trick (spin, flip, grab, grind), not the 720 alone |
| LN525 | not mine | T1's research; placed at T1 |
| LN526 | taken | Drawn in three.js and SVG by Codex in yard/games/only-skating/look/draft-2/, rendered by the render script with the SOFTWARE flags into art-runs/yard-only-skating/style/draft-2/render/ (not committed), measured beside the references and the yard's looks |
| LN527 | not mine | T7's: the slice makes no flat picture; this treatment is code it can import |
| LN528 | not mine | T7's slice; placed at T7 |
| LN529 | not mine | T3's mechanic; placed at T3 |
| LN531 | not mine | T3's mechanic; placed at T3 |
| LN530 | not mine | T3's mechanic; placed at T3 |
| LN532 | not mine | T3's mechanic; placed at T3 |
| LN533 | not mine | T3's mechanic; placed at T3 |
| LN534 | not mine | T2's story and words; placed at T2 |
| LN543 | not mine | T2's story and words; placed at T2 |
| LN535 | not mine | T2's story and words; placed at T2 |
| LN536 | not mine | T7's slice; placed at T7 |
| LN537 | not mine | T7's slice; placed at T7 |
| LN538 | not mine | T3's mechanic; placed at T3 |
| LN539 | not mine | T7's slice; placed at T7 |
| LN540 | not mine | T3's mechanic; placed at T3 |
| LN541 | not mine | T1's research; placed at T1 |
| LN542 | not mine | T3's mechanic; placed at T3 |
| LN544 | not mine | T3's mechanic; placed at T3 |
| LN545 | not mine | T3's: the home screen draws three stash things and the wrapped gift, as the pack will show them |
| LN546 | not mine | T3's mechanic; placed at T3 |
| LN547 | not mine | T4's pack; placed at T4 |
| LN548 | not mine | T4's pack; placed at T4 |
| LN549 | not mine | T4's pack; placed at T4 |
| LN550 | not mine | T4's pack; placed at T4 |
| LN551 | not mine | T3's mechanic; placed at T3 |
| LN552 | not mine | T3's mechanic; placed at T3 |
| LN553 | taken | The knights drawn massive (their bulk is the trope's weight); the Wrights' robe colour and the Huntsman's cues set in the document's glance table for the stages that draw them |
| LN554 | not mine | T7's slice; placed at T7 |
| LN555 | not mine | T7's slice; placed at T7 |
| LN556 | not mine | T7's slice; placed at T7 |
| LN557 | not mine | T5's tuning; placed at T5 |
| LN558 | not mine | T3's mechanic; placed at T3 |
| LN581 | not mine | T3's mechanic; placed at T3 |
| LN559 | not mine | T3's mechanic; placed at T3 |
| LN560 | not mine | T3's mechanic; placed at T3 |
| LN582 | not mine | T3's mechanic; placed at T3 |
| LN561 | not mine | T3's mechanic; placed at T3 |
| LN583 | not mine | T3's mechanic; placed at T3 |
| LN562 | not mine | T3's mechanic; placed at T3 |
| LN584 | not mine | T3's mechanic; placed at T3 |
| LN563 | not mine | T3's mechanic; placed at T3 |
| LN564 | not mine | T2's story and words; placed at T2 |
| LN565 | not mine | T3's mechanic; placed at T3 |
| LN585 | not mine | T3's mechanic; placed at T3 |
| LN586 | not mine | T3's mechanic; placed at T3 |
| LN566 | not mine | T3's mechanic; placed at T3 |
| LN587 | not mine | T3's mechanic; placed at T3 |
| LN567 | not mine | T2's story and words; placed at T2 |
| LN568 | not mine | T3's mechanic; placed at T3 |
| LN569 | not mine | T3's mechanic; placed at T3 |
| LN570 | not mine | The session's reading of the owner's runs |
| LN571 | not mine | T5's tuning; placed at T5 |
| LN572 | not mine | T3's mechanic; placed at T3 |
| LN588 | not mine | T3's mechanic; placed at T3 |
| LN573 | not mine | T3's mechanic; placed at T3 |
| LN589 | not mine | T3's mechanic; placed at T3 |
| LN574 | not mine | T3's mechanic; placed at T3 |
| LN590 | not mine | T3's mechanic; placed at T3 |
| LN575 | not mine | T5's tuning; placed at T5 |
| LN591 | not mine | T5's tuning; placed at T5 |
| LN576 | not mine | T3's mechanic; placed at T3 |
| LN577 | taken | Its look: the gift drawn as gaunt hands reaching out of the dark with the cracked bearing, and the Bailiff tall, dark and hooked |
| LN578 | not mine | T2's story and words; placed at T2 |
| LN592 | not mine | T2's story and words; placed at T2 |
| LN579 | not mine | T2's story and words; placed at T2 |
| LN580 | not mine | T2's story and words; placed at T2 |
| LN593 | not mine | T7's: a control the game offers is one the page shows |
| LN596 | not mine | T7's instance of LN593 (Walk on) |
| LN594 | not mine | T3's: the gods' offer and its Walk on, since withdrawn by LN597 |
| LN595 | not mine | A question on the reading of the owner's play: the session's, not the look's |
| LN597 | not mine | T3's: Walk on stays as built |

## Done

- One treatment, *Vigil*, drawn in three.js and SVG by Codex from the seat's briefs over three rounds, in
  `yard/games/only-skating/look/draft-2/`, with the client's plug (`theatre.tsx`) and a pose plan in code.
- Rendered headless in software GL into `art-runs/yard-only-skating/style/draft-2/render/`: 55 shots and 10 masks,
  every one opened and looked at.
- Measured with the art check beside the references (every line passes but coverage) and beside the yard's looks.
- The document `docs/yard/only-skating/style/draft-2.md`; one ask filed.

## Open

- The Levy's coats render bright lime green since round 3, near the brutes' green; the brief asked a muddy olive drab.
- On my readings the look sits near beast's gloss by hue mix and near the muted looks by absolute shares; the line is
  the pick's to read when `T6-look-near` is answered.
- Faces and hands show their primitives; the ranks repeat; the hand's card pictures lose their trick detail at
  1024 x 768; the knight's hammer crowds the sergeant's intent on the Act 1 fight at 1024 x 768.
- Twelve parties are plain stand-ins; the pool's other cards, relics and places are not drawn.
- Not mounted in the client; the shell's stage fights the look until `T6-cinema-colours` is answered.
