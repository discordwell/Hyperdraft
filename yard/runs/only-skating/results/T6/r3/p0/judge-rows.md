# T6 r3 p0 judge-rows: the three treatments, read against the owner's rows

Stage T6 (style) of `only-skating`, round 3, 2026-12-19. Lens: the owner's rows this stage carries and the stage's
checks, nothing else. I changed no code and drew nothing. Paths are from the graphics lane's root unless they start
with `run/`. A draft's line is cited as `draft-N:line` of its report in `run/results/T6/r3/p0/`.

**In one line.** Keep draft-2 (*Vigil*) as the base, darken it with draft-1's (*Iron Haze*) grade, and take the
run page and the staging from draft-codex (*Bell Brass*). Rank: draft-2, draft-1, draft-codex.

## What I opened and ran

- Every composed screen of each draft at both sizes (30), every scene at both sizes (12), every figure in every
  pose, every card picture, gift, relic and place.
- `pnpm yard art check` on each draft's pictures and on its screens, with `--game only-skating`. Every part that
  read anything passes for all three. draft-codex's `r3/` reads as four sheets because its pictures sit in
  subfolders; read as `r3/figures` its cast passes.
- The stage's gate, verdicts written to my scratch: `art.public-paths` passes (197 examined). `art.hue-spread` and
  `art.vibrancy-and-busyness` fail on count (18 and 22 examined, under the plan's least). They read round 1's kept
  finals. That is the base's fault and no draft's; the pick replaces those finals.

## The rank, row by row

| Row | draft-2 *Vigil* | draft-1 *Iron Haze* | draft-codex *Bell Brass* |
|---|---|---|---|
| `LN518` dark, heavy, menacing | Heavy and menacing: best. Dark in Acts 1 and 2; Act 3 is pale | Darkest and most even of the three | Not met: bright toys on a paper stage |
| `LN519` the setting called to mind, trope at a glance | Best: a giant in gothic plate in the fight itself, gaunt skeletons, a horned collector | Second: knights read as stone golems, the metal dead are navy on navy | Third: a squat barrel knight, a doll skater |
| `LN520`, `LN524` weapons read as weapons | Clearest: tall glaives with a white core | Pass: curved glaive, pale core | Pass: lit glaive |
| `LN267` the fan film's finish | Its weight and rim light, under a rose sky | Nearest: cold backlit haze, grit | Far: flat planes, plastic |
| `LN269`, `LN553` each party known, the knights' bulk | Best; but the Levy's lime sits beside the brutes' green | All known; the knights stand behind the fight | Known, as toys |
| `L57` vibrant, not busy | Most vibrant; under every busy line | One blue leads every screen; under every busy line | Murky; least strong colour in the fights |
| `L58` no hue carries both light and clothes | Holds: rose is the light only | Breaks by eye: azure is the haze and four parties' cloth and plate | Holds on the screens |
| `L61` controls in the game's character | Energy a wheel; End turn reads as a ticket | Best: a wheel and a kicktail plate | A wheel; End turn a plain slanted plate |
| `B5.27-run-page` | Good: taken, open and shut ways, every stop named | Weakest: a pale page, the lightest screen of its set | Best: a city with roads, a river and the boss drawn large |
| `LN577` the bargain's look | Sinister: hands out of the dark | A cheerful parcel | A paper note |
| `LN526` (5) nearness to the yard's looks | Under the line to one look on its own hue reading | Clear on its own reading | Clear on its own reading |
| `LN281`, `LN266`, `B5.26-send-up` nothing taken | Clear | Clear; the slab shoulders are large | The brute's spiked iron jaw is near a cue |

What the check prints, for the eye's rank:

| Measure | draft-2 | draft-1 | draft-codex |
|---|---|---|---|
| Hues held on the fights (the accepted screens' least is the line) | 5.01 to 6.48 | 4.05 to 4.83 | 4.04 to 5.19 |
| Strong colour on the fights | 6.2% to 9.5% | 6.4% to 10.0% | 5.6% to 6.7% |
| The cast: dominant hue, red plus orange | rose, 1.0% | yellow, 0.6% | azure, 2.6% |
| The cast's near-black (the references' is 32.2%; printed, deciding nothing) | 19.0% | 40.1% | 41.1% |
| Weakest figure outline | 25.5 | 24.5 | 27.8 |
| Stage lightness of the 2560 screens (my scratch reading) | 38 to 41; Act 3 57 | 29 to 34 | 28 to 39 |

Cost, last: draft-2 is the only one with the client's plug (`look/draft-2/theatre.tsx`, draft-2:12) and the most code
(3,431 lines); it renders slowest (121.6 s). draft-1 has `poses.json` (57 poses) and renders in about 30 s.
draft-codex is plain modules with a pose plan in prose only.

## 1. draft-2, *Vigil*: the base

It is the one that looks like its own game. A rose war sky over slate is no other yard game's screen, it is not
orange on black, and nothing on it is busy.

**Take.**
- The Unbending as built: "1.70 times a trooper's height, 2.56 times his width" (draft-2:26), in the fight and at the
  wagon gate. This is `LN519` and `LN553` answered in one figure, with none of `LN281`'s cues.
- "Rose is the light only" (draft-2:23): the rim on every back edge, the sky, never a coat. `L58` holds, and the cast
  spreads over rose, azure, cyan and lime.
- The Attendants' tall glaives with a white core, and the Bailiff's violet-edged hooked blades (`LN520`, `LN524`).
- The gift "as gaunt hands reaching out of the dark with the cracked bearing" (draft-2:230). The only gift of the
  three that is sinister (`LN577`).
- The run page: way taken solid, ways open dotted with arrows, a way shut crossed, every stop named (`B5.27-run-page`).
- `theatre.tsx` and the poses in code (draft-2:244).

**Drop or mend.**
- "The Levy's coats render bright lime green since round 3" (draft-2:252). Lime beside the brutes' green blurs two
  tropes, and it is the brightest thing in a grimdark fight. Take draft-1's muddy grey-green greatcoats.
- Act 3 is pale: the stage reads about 57 in lightness where its other fights read 38. `LN518` asks dark. Take
  draft-1's dome, black ribs over dark water-stained concrete, and keep the pale only as the painted noon.
- The cast is lighter than the references (near-black 19.0% against their 32.2%, draft-2:43). Darken the figures'
  shadow side toward draft-1's.
- The Attendants read as bone, in pale bronze, with short torn coats. The bible asks "dark, ancient metal in long
  museum guards' coats", and the last round's referee found the same fault (`LN314`). Take draft-1's dark metal and
  long coats; keep draft-2's ribs and blade.
- End turn "a battered board's deck" (draft-2 document, section 5) reads as a paper ticket. Take draft-1's kicktail
  plate (`L61`).
- "the hand's card pictures lose their trick detail at 1024 x 768" (draft-2:255). `LN526` (5) asks that every card
  reads at the smallest size. Take draft-1's framing, the skater large in the picture.
- The plates carry a word and a number under each figure (Rattled 1, Loot 3). Take draft-codex's icon and number.
- "the knight's hammer crowds the sergeant's intent on the Act 1 fight at 1024 x 768" (draft-2:255): move the intent.
- Nearness (`LN526` (5)): "farther than delve's voxel is from beast's gloss (1.046) from every look but beast's
  (0.988)" (draft-2:51). On its own hue reading it is just under the line to one look; on its other reading the
  result reverses. No harness measure exists (`T6-look-near`, open). The share it has in common with that look is
  Scuff's verdigris, the Attendants' slate-blue and the dome's sky; the Levy and Act 3 mends above move two of the
  three. The synthesis measures again after them.

## 2. draft-1, *Iron Haze*: the grade and the film pictures

The most grimdark by lightness and the nearest to the fan film. It loses first place on colour: "azure leading every
screen" (draft-1:51) is the fault round 1's film candidate was set aside for, and the art check's own list of
discarded palettes says so of that candidate.

**Take.**
- The grade: "hard cold backlight through haze, a rim on every figure, warm light only as candle and furnace points"
  (draft-1:33 to 34), as the level of dark for Vigil's shadows and for Act 3.
- The two scenes, the intro's city and the Lift: ranks on a wall, chains, searchlights through falling stone. They
  are the best story pictures of the round (`LN267`).
- "Energy is a skate wheel, End turn and Continue a kicktail iron plate" (draft-1:39 to 40). Best of the three on `L61`.
- The Levy: masked, in long mud-heavy greatcoats with sacks at the belt.
- The card pictures, the skater large and the trick readable in the hand.
- `poses.json` (draft-1 report's table of parts), which `LN526` (6) asks of the pick.

**Drop.**
- One blue for the haze, the Unbending's plate, the Attendants' and Lord Alabaster's coats and the brutes' armour.
  `L58` breaks by eye, though the check passes on Scuff's yellow. The draft half says so: "the metal figures alone
  lead with near-black" (draft-1:86).
- The Unbending as "pillars of stone-cut plate" (draft-1:37): they read as stone golems standing behind the fight,
  not as knights in it. Their slab shoulders are the largest in the round; no `LN281` cue, but Vigil's is further off.
- Lord Alabaster in navy: his name asks a pale coat, as Vigil gives him.
- The run page: a pale grey page, the lightest screen of its set, with rest drawn as a DON'T tag.
- The gift as a purple parcel with a lit crack, and the flat-ink relics (`LN577`, and `LN518`'s "no longer the bright
  1980s ink").
- Velvet's wine coat: the story gives him black velvet.

## 3. draft-codex, *Bell Brass*: two ideas, not the look

It does not meet `LN518` or `LN267`. The seat's own first send-back names it, "a bright toy cartoon, not grimdark"
(draft-codex:81), and three rounds later the figures are still toys: a big-headed skater, a Levy in bright green
under a blue helmet, a doll-faced Velvet. Brass haze on near-black also sits closest of the three to the orange on
black the owner set aside, though the check reads it as yellow.

**Take.**
- The run page. It is a map of the city: roads through it, a river, the pay wagon drawn large at the end, the way
  taken in yellow and a shut way struck through. Best of the three on `B5.27-run-page`. Redraw it in Vigil's inks.
- The staging: the skater mid-trick on a rail or a coping, foes on ground at different heights. It answers the
  fault the seat sent back, "every fight a row on a flat floor" (draft-codex:85), which the other two still have.
- The line bar over the hand (LINE, the count, 540 / 720, Ultimate) and the plates as icon and number.

**Drop.**
- The cast, the brass palette and the paper-plane places.
- The brute's spiked iron jaw plate: the nearest thing in the round to a cue of that setting's green brutes
  (`LN266`, `B5.26-send-up`). Round 1 set this seat's brute aside for a like reason.
- Velvet with his feet on the bench at home (`LN579`).

## Carried over from round 1, and dropped

Carried by all three, and I mark none down for it: the cast and their wants, the three grounds, a wheel for Energy,
a board for End turn, the zine page as the run page, a rarity mark on each card. Dropped by all three, as `LN518` and
`LN526` ask: the pale ground, the hot rose ink, painted outlines, the tools that read as household things. The
eighties candidate (`LN271`) is in no draft; `LN518` retires it and I count that against none.

## Late notes

Read at the start, at each append to my notes and before this report: 169 rows, `LN257` to `LN597`.

| Row | Status | How, or why |
|---|---|---|
| LN257 | not mine | T0's: the run's start; no draft's look is judged by it |
| LN258 | taken | Each draft read for a grim dark far future in which she skates: all three show her on the board in every fight, card and scene |
| LN259 | taken | Read on the Levy: empty sacks and a sack intent in draft-1 and draft-2; draft-codex draws the sack on the figure and a bayonet intent |
| LN260 | taken | Read on the brutes: a jaw intent, cleaver and hook in all three |
| LN261 | taken | Read on the keeper and his Attendants: each draft gives the lord a design of its own at the dome |
| LN262 | not mine | T2's story and words; no draft's look is judged by it |
| LN263 | not mine | T3's mechanic; no draft's look is judged by it |
| LN264 | not mine | T2's story and words; no draft's look is judged by it |
| LN265 | not mine | a verdict on a risk; it changes no picture |
| LN266 | taken | Each draft read for a name, design or look taken from that setting: none copies one; draft-codex brute's spiked iron jaw is the nearest to a cue and is dropped in my takes |
| LN267 | taken | Ranked on the finish: draft-1 nearest the fan film's cold backlit haze, draft-2 has its weight and rim light under a rose sky, draft-codex is a paper stage of toys |
| LN268 | not mine | T2's words; no draft carries a notice, and none is a picture's to carry |
| LN269 | taken | Ranked on each trope at a glance: draft-2 first (giant knight, gaunt skeletons, horned Bailiff), draft-1 second, draft-codex third |
| LN270 | taken | Read on the collector: no draft names him or copies a character; draft-2 alone gives him the pale coat his name asks |
| LN271 | taken | Read with LN518: no draft builds the eighties candidate, and none is marked down for it |
| LN272 | taken | Read with LN518 and LN271: nothing of that studio's pictures or designs is copied in any draft |
| LN273 | taken | Read on the parties drawn: six in each draft, each the game's own; the rest are written, not drawn, in all three |
| LN274 | taken | Each draft read as roles and wants under the game's own names: all three hold |
| LN281 | taken | Each draft's knights read against the row's cues: none carries one; draft-1's slab shoulders are the largest and are noted |
| LN282 | not mine | T7's slice; no draft's look is judged by it |
| LN283 | not mine | A4's; no draft's look is judged by it |
| LN314 | taken | The last round's referee's findings read on each draft: dark fights (all three now dark, draft-2's Act 3 pale), the run page as a place, the metal dead as metal (draft-2's read as bone) |
| LN315 | not mine | T3's mechanic; no draft's look is judged by it |
| LN316 | not mine | T3's mechanic; no draft's look is judged by it |
| LN317 | not mine | T3's mechanic; no draft's look is judged by it |
| LN318 | not mine | T3's mechanic; no draft's look is judged by it |
| LN319 | not mine | T3's mechanic; no draft's look is judged by it |
| LN320 | not mine | T3's mechanic; no draft's look is judged by it |
| LN321 | not mine | T3's mechanic; no draft's look is judged by it |
| LN322 | not mine | T3's mechanic; no draft's look is judged by it |
| LN323 | not mine | T3's mechanic; no draft's look is judged by it |
| LN326 | not mine | T3's mechanic; no draft's look is judged by it |
| LN324 | not mine | T3's mechanic; no draft's look is judged by it |
| LN325 | not mine | T3's mechanic; no draft's look is judged by it |
| LN327 | not mine | T3's mechanic; no draft's look is judged by it |
| LN329 | not mine | T7's slice; no draft's look is judged by it |
| LN331 | not mine | T7's slice; no draft's look is judged by it |
| LN343 | not mine | T7's slice; no draft's look is judged by it |
| LN344 | not mine | T4's pack; no draft's look is judged by it |
| LN345 | not mine | T4's pack; no draft's look is judged by it |
| LN346 | not mine | T5's tuning; no draft's look is judged by it |
| LN347 | not mine | T5's tuning; no draft's look is judged by it |
| LN348 | not mine | T5's tuning; no draft's look is judged by it |
| LN349 | not mine | T5's tuning; no draft's look is judged by it |
| LN350 | not mine | T5's tuning; no draft's look is judged by it |
| LN351 | not mine | T5's tuning; no draft's look is judged by it |
| LN352 | not mine | T5's tuning; no draft's look is judged by it |
| LN353 | not mine | T5's tuning; no draft's look is judged by it |
| LN358 | not mine | T7's slice; no draft's look is judged by it |
| LN361 | not mine | A1's; no draft's look is judged by it |
| LN369 | not mine | T7's slice; no draft's look is judged by it |
| LN372 | not mine | T7's slice; no draft's look is judged by it |
| LN373 | not mine | T5's tuning; no draft's look is judged by it |
| LN391 | not mine | A3's pool; no draft's look is judged by it |
| LN392 | not mine | A6's; no draft's look is judged by it |
| LN393 | not mine | A1's; no draft's look is judged by it |
| LN396 | not mine | A6's; no draft's look is judged by it |
| LN397 | not mine | F3's; no draft's look is judged by it |
| LN398 | not mine | A6's; no draft's look is judged by it |
| LN404 | not mine | T7's slice; no draft's look is judged by it |
| LN406 | not mine | G2's; no draft's look is judged by it |
| LN407 | not mine | G1's; no draft's look is judged by it |
| LN410 | not mine | J2's; no draft's look is judged by it |
| LN492 | not mine | a direction on which machine builds; I built nothing |
| LN493 | taken | Checked from each report and its code folder that Codex drew the look and the seat did not |
| LN494 | not mine | T2's story and words; no draft's look is judged by it |
| LN505 | not mine | T2's story and words; no draft's look is judged by it |
| LN506 | not mine | T2's story and words; no draft's look is judged by it |
| LN495 | not mine | T4's pack; no draft's look is judged by it |
| LN496 | not mine | T7's slice; no draft's look is judged by it |
| LN497 | not mine | T3's mechanic; no draft's look is judged by it |
| LN498 | not mine | T3's mechanic; no draft's look is judged by it |
| LN499 | not mine | T3's mechanic; no draft's look is judged by it |
| LN500 | not mine | T3's mechanic; no draft's look is judged by it |
| LN507 | not mine | T3's mechanic; no draft's look is judged by it |
| LN501 | not mine | T3's mechanic; no draft's look is judged by it |
| LN502 | not mine | T3's mechanic; no draft's look is judged by it |
| LN503 | not mine | T7's slice; no draft's look is judged by it |
| LN508 | not mine | T7's slice; no draft's look is judged by it |
| LN504 | not mine | A3's pool; no draft's look is judged by it |
| LN509 | not mine | T3's mechanic; no draft's look is judged by it |
| LN510 | not mine | T3's mechanic; no draft's look is judged by it |
| LN511 | not mine | T3's mechanic; no draft's look is judged by it |
| LN512 | not mine | T3's mechanic; no draft's look is judged by it |
| LN514 | not mine | T3's mechanic; no draft's look is judged by it |
| LN513 | not mine | T3's mechanic; no draft's look is judged by it |
| LN515 | not mine | T3's mechanic; no draft's look is judged by it |
| LN516 | not mine | the hosted ask's model; not the look's |
| LN517 | taken | Checked that each seat drove the Codex agent itself, on the model the row names, three rounds at most |
| LN518 | taken | The first row of the ranking: dark, heavy and menacing read on every screen at both sizes, with each stage's lightness measured |
| LN519 | taken | Ranked on how directly each calls the setting to mind in designs of its own: draft-2, draft-1, draft-codex |
| LN520 | taken | Every held thing read at the smallest size: bayonets, bell hammers, glaives, cleavers, hooks all read as weapons in all three |
| LN524 | taken | The metal dead's weapons read in each draft: long lit-core glaives in all three, clearest in draft-2 |
| LN521 | not mine | T3's mechanic; no draft's look is judged by it |
| LN522 | not mine | T3's mechanic; no draft's look is judged by it |
| LN523 | taken | Checked a card picture for each kind of trick: four kinds in draft-1 and draft-2, eight cards in draft-codex |
| LN525 | not mine | T1's research; no draft's look is judged by it |
| LN526 | taken | Each draft read against the row's six points: code and renders in place, the grimdark words, three rounds, both sizes, the measures and the nearness line (draft-2 is under it to one look on its own reading), poses in code |
| LN527 | not mine | T7's slice; no draft's look is judged by it |
| LN528 | not mine | T7's slice; no draft's look is judged by it |
| LN529 | not mine | T3's mechanic; no draft's look is judged by it |
| LN531 | not mine | T3's mechanic; no draft's look is judged by it |
| LN530 | not mine | T3's mechanic; no draft's look is judged by it |
| LN532 | not mine | T3's mechanic; no draft's look is judged by it |
| LN533 | not mine | T3's mechanic; no draft's look is judged by it |
| LN534 | not mine | T2's story and words; no draft's look is judged by it |
| LN543 | not mine | T2's story and words; no draft's look is judged by it |
| LN535 | not mine | T2's story and words; no draft's look is judged by it |
| LN536 | not mine | T7's slice; no draft's look is judged by it |
| LN537 | not mine | T7's slice; no draft's look is judged by it |
| LN538 | not mine | T3's mechanic; no draft's look is judged by it |
| LN539 | not mine | T7's slice; no draft's look is judged by it |
| LN540 | not mine | T3's mechanic; no draft's look is judged by it |
| LN541 | not mine | T1's research; no draft's look is judged by it |
| LN542 | not mine | T3's mechanic; no draft's look is judged by it |
| LN544 | not mine | T3's mechanic; no draft's look is judged by it |
| LN545 | not mine | T3's mechanic; no draft's look is judged by it |
| LN546 | not mine | T3's mechanic; no draft's look is judged by it |
| LN547 | not mine | T4's pack; no draft's look is judged by it |
| LN548 | not mine | T4's pack; no draft's look is judged by it |
| LN549 | not mine | T4's pack; no draft's look is judged by it |
| LN550 | not mine | T4's pack; no draft's look is judged by it |
| LN551 | not mine | T3's mechanic; no draft's look is judged by it |
| LN552 | not mine | T3's mechanic; no draft's look is judged by it |
| LN553 | taken | Read on the knights' bulk (draft-2 best, in the fight itself) and on the Wrights' and Huntsman's cues, which draft-1 and draft-2 write and draft-codex lists |
| LN554 | not mine | T7's slice; no draft's look is judged by it |
| LN555 | not mine | T7's slice; no draft's look is judged by it |
| LN556 | not mine | T7's slice; no draft's look is judged by it |
| LN557 | not mine | T5's tuning; no draft's look is judged by it |
| LN558 | not mine | T3's mechanic; no draft's look is judged by it |
| LN581 | not mine | T3's mechanic; no draft's look is judged by it |
| LN559 | not mine | T3's mechanic; no draft's look is judged by it |
| LN560 | not mine | T3's mechanic; no draft's look is judged by it |
| LN582 | not mine | T3's mechanic; no draft's look is judged by it |
| LN561 | not mine | T3's mechanic; no draft's look is judged by it |
| LN583 | not mine | T3's mechanic; no draft's look is judged by it |
| LN562 | not mine | T3's mechanic; no draft's look is judged by it |
| LN584 | not mine | T3's mechanic; no draft's look is judged by it |
| LN563 | not mine | T3's mechanic; no draft's look is judged by it |
| LN564 | not mine | T2's story and words; no draft's look is judged by it |
| LN565 | not mine | T3's mechanic; no draft's look is judged by it |
| LN585 | not mine | T3's mechanic; no draft's look is judged by it |
| LN586 | not mine | T3's mechanic; no draft's look is judged by it |
| LN566 | not mine | T3's mechanic; no draft's look is judged by it |
| LN587 | not mine | T3's mechanic; no draft's look is judged by it |
| LN567 | not mine | T2's story and words; no draft's look is judged by it |
| LN568 | not mine | T3's mechanic; no draft's look is judged by it |
| LN569 | not mine | T3's mechanic; no draft's look is judged by it |
| LN570 | not mine | the session's reading of the owner's runs |
| LN571 | not mine | T5's tuning; no draft's look is judged by it |
| LN572 | not mine | T3's mechanic; no draft's look is judged by it |
| LN588 | not mine | T3's mechanic; no draft's look is judged by it |
| LN573 | not mine | T3's mechanic; no draft's look is judged by it |
| LN589 | not mine | T3's mechanic; no draft's look is judged by it |
| LN574 | not mine | T3's mechanic; no draft's look is judged by it |
| LN590 | not mine | T3's mechanic; no draft's look is judged by it |
| LN575 | not mine | T5's tuning; no draft's look is judged by it |
| LN591 | not mine | T5's tuning; no draft's look is judged by it |
| LN576 | not mine | T3's mechanic; no draft's look is judged by it |
| LN577 | taken | The gift's and the Bailiff's look read in each: draft-2's reaching hands are sinister, draft-1's parcel and draft-codex's note are not |
| LN578 | not mine | T2's story and words; no draft's look is judged by it |
| LN592 | not mine | T2's story and words; no draft's look is judged by it |
| LN579 | taken | Read on Velvet in each home screen: off the ground in draft-1 and draft-2, feet on the bench in draft-codex |
| LN580 | not mine | T2's story and words; no draft's look is judged by it |
| LN593 | not mine | T7's slice; no draft's look is judged by it |
| LN596 | not mine | T7's slice; no draft's look is judged by it |
| LN594 | not mine | T3's mechanic; no draft's look is judged by it |
| LN595 | not mine | a question on the reading of the owner's play |
| LN597 | not mine | T3's mechanic; no draft's look is judged by it |

## Done

- The three drafts opened whole, measured with the art check, and ranked through the rows: draft-2, draft-1,
  draft-codex, with what to take and drop from each.

## Open

- Whether *Vigil* clears `LN526` (5)'s nearness line. Its own two readings disagree, and no harness tool measures it
  (`T6-look-near`, open).
- The stage's two bands fail on count at the base: they read round 1's kept finals until the pick replaces them.
- I did not compare any draft by eye with the Beast's kept screens: they are not on disk as pictures in the
  checkouts I can read.
