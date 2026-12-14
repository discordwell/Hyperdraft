# T6 r1 p0 synthesis: the style, picked

Stage T6 (style) of `only-skating`, round 1, 2026-12-13. Work is in the graphics lane, uncommitted. Paths are from
that lane's root unless they start with `run/`.

**In one line.** The kept style is `hot-rose`: the second draft's 1980s comic-and-zine ink, painted again whole from
one packet through the art tool's own route. The stage's gate passes on it. The fan film's finish is shown beside it,
as drafted and one step beyond, and the owner is asked which he keeps (`T6-finish-pick`).

## The pick

**Draft-2, ink and a hot rose, is the base.** All three judges rank it first, draft-1 second, draft-codex third.
The owner's rows name two finishes (LN267, the fan film's; LN271 and LN272, the eighties) and no row says which
wins. His later words ask for the eighties, so it is kept, and the other is shown.

| | draft-2 as drafted | `hot-rose`, kept |
|---|---|---|
| Hues a fight holds (line 3.83) | 1.59 to 2.71 | 4.35 to 5.73 |
| A fight's figure band, 1024 wide (line 12.1%) | 14.7% to 20.7% | 10.0% to 10.4% |
| A fight's figure band, 2560 wide (line 10.7%) | 11.3% to 14.3% | 6.6% to 8.2% |
| Near-black, the cast | 35.8% as painted; 0.0% after its own key-plate script | 0.2% as painted, no step after |
| Chroma, the cast (6.6 to 22.9) | 21.6 | 15.8 |
| Strong colour, the cast | 28.7% | 21.2% (the floor it sets: 12.2%) |
| The places | drawn in code, one ink each | painted plates, three inks each |
| The armoured knights | small on a far wall | Act 1's hard fight, at size, in three poses |
| The Attendants | bone | riveted metal |

## What is new, from no draft

- **The key ink is asked for, not made after.** The core block asks for one slate key ink and no black. A probe of
  two figures read 0.0% near-black, so no picture needs a second step, and none of draft-2's 28 pictures is carried.
- **Each place prints three inks of its own on pale grey stone.** Cobalt haze, verdigris roofs and cold lemon windows
  in the city; lemon smoke and a verdigris wreck at the front; plum ropes, lemon posts and cyan tiles in the dome. No
  one hue leads a screen.
- **The place stands in the top of each plate; the rest is calm ground.** The art check reads rows 39.8% to 81.5%
  as the band where figures stand. Four plates were painted again until the place stood above it.
- **The hand, Energy and End turn sit under that band at both sizes.** Only the plates and their chips stand in it
  under the feet, and a plate has no box.
- **Type is League Gothic and Courier Prime,** which the yard already ships.

## What I took from each draft, and what I dropped

**From draft-2 (the base).**

- Took: the look and its words; rose for the hero and ultraviolet for the gods; faces and hands left paper; Energy
  as a wheel, End turn as a kicktail sticker, the hand as taped cut-outs with stars; intents as the parties' wants;
  the run page's grammar; the bell-helmed knights and the conscript; the hit printed in bare paper, the 720's
  spin-lines; its `frame.py`, from which the kept one is made.
- Dropped: places drawn in code; the key-plate script; its own `jobs.py` and `finals.py`; the knights as dressing on
  a wall; the bone Attendants; its `poses.json`, which the harness's parser refused; the tipped defeat; a crack drawn
  over her board; chips edged in two colours; the star on her deck; peaked caps on the Levy in the intro; the
  machine's own fonts.

**From draft-1, *Arc Haze*.**

- Took: the hard light from behind, drawn as an inker draws it (shade in a few flat shapes, a rim of bare paper);
  the Unbending as Act 1's hard fight; the intro's staging, a row of giants on the wall and the hero small above;
  the Attendant's palm up for "stop"; the attack painted at its contact frame; the scenes composed at both sizes; a
  skateboard named only in the skaters' own lines. Its Act 1 fight is screen 8, the candidate shown beside.
- Dropped: one blue on every screen; the muted cast; the fanned hand; names on plates; painted defeats; the brute's
  tusks; clouds in a cloudless noon.

**From draft-codex, *Counterlight*.**

- Took: Velvet seated on the rail at home; contact by wheels or soles on one level line; a glance cue for every
  party, as a table of the eleven not yet painted (packet, section 3); its surface words, in the film step beyond.
- Dropped: the palette, the controls, the run page, the brute (two judges saw a comic's green giant), the
  box-headed knights, six frames a body, the trick-line meter (T3's).

## Where the judges disagreed, and what I decided

| Question | The judges | Decided | To overrule |
|---|---|---|---|
| Places | rows, bold: paint them. buildable: draw them flat in code | Painted plates, calm where figures stand | `drawn.place` in `yard/games/only-skating/art/tables.ts` |
| The knights | rows: intro only. buildable: bystanders on a wall. bold: at fighting size | Act 1's hard fight at size, and in the intro | `unbending` in the art tables |
| The key plate | bold: keep it. rows, buildable: a private pipeline, ask the harness | Neither: the key ink is in the core block | "Core block" in the packet |
| No Man's Land | bold: bare paper, only green and rose. | Pale grey with lemon smoke and a verdigris wreck: two hues cannot hold the hue line | `bg/front/trench` in the art tables |
| BUST, the lifted square, a stop's party | buildable: drop or ask. rows, bold: keep the page whole | Drawn on the composed page; asked (`T6-map-shut`, `T2-party-mark`) | `STOPS`, `BUST` in `compose/zine.py` |
| A trick line with marks toward a 720 | bold: take. rows, buildable: T3's | Not drawn | T3 |
| A beaten foe | draft-2: tips and slides off. buildable: no such look | Printed out of register, the stage's `split` | `code` in `poses.json` |
| Figures at 2560 wide | bold: scale them up | One stage at every size: a share of the plate's height | `finals.stage` in the art tables |

## The asked step and one step beyond, both shown (L138)

| Direction | As asked | One step beyond |
|---|---|---|
| LN271, LN272, the eighties | screens 1 to 5, the kept style | `6-one-beyond-the-eighties`: the Act 1 fight on a plate inked as densely as the story pictures. Its figure band reads 54% to 58% |
| LN267, the fan film's finish | `8-beside-the-film-finish`: draft-1's painted candidate, as drafted | `7-one-beyond-the-film-finish`: the kept designs in a film frame's finish |

Neither step beyond is kept, and no line is recorded from either.

## What I made

| Part | Where |
|---|---|
| The packet, in the one format | `docs/yard/only-skating/style/packet-hot-rose.md` |
| The manifest's art: run, style `hot-rose`, references, table | `yard/games/only-skating/game.json` |
| The art tables | `yard/games/only-skating/art/tables.ts` (and `tsconfig.json`) |
| The pose plan | `yard/games/only-skating/style/poses.json` |
| 33 kept finals and their manifest | `art-runs/yard-only-skating/final/hot-rose/` |
| Raw pictures, jobs, the pictures set aside | `art-runs/yard-only-skating/raw/hot-rose/`, `catalog/hot-rose/`, `rejected/hot-rose/` |
| 16 composed screens, 10 with masks; 4 scenes | `art-runs/yard-only-skating/style/hot-rose/screens/`, `scenes/` |
| The references file | `docs/yard/only-skating/style/references.json` |
| The scripts and the test | `art-runs/yard-only-skating/style/hot-rose/compose/` |

- **Figures:** Scuff (sheet; idle, attack, hit), Velvet (sheet; standing, seated on the rail), Wheels, a trooper of
  the Levy, one of the Unbending, a brute of the Greedyguts and an Attendant (idle, attack, hit each).
- **Places:** the Holy Stair, the Long Trench, a plaza of the dome, the stash. **Pictures:** the intro's first
  picture, Act 1's midpoint, six tricks, three board parts.
- **Screens** at 2560 x 1440 and 1024 x 768: a fight in each act's place, the run, the home, the two steps beyond,
  and the candidate beside. **Scenes:** the intro's picture and *The Lift*, each with its line.

**The route is the art tool's own (P13).** `pnpm art:catalog` wrote the jobs from the packet and the tables;
`codex_image.py batch` painted them; `pnpm art:finals` finished them. No prompt was written by hand.

**Cost.** 53 generations, three at once, 51 to 107 seconds each, none failed. 37 kept. 16 set aside: six for what
they drew (a pentagram for the deck's star, a brute with paper hands, an Attendant with no skull, the gods' violet on
a card, a lime brute, rose rags on the dense plate) and ten plates and story pictures painted again to be calm.

## Checked

- **The gate** (`pnpm yard check --stage T6 --game only-skating`): `art.hue-spread` pass (examined 18),
  `art.public-paths` pass (193), `art.vibrancy-and-busyness` pass (22).
- **The art check on the finals:** pass. Red plus orange 0.0% (references 9.8%). Chroma 15.8 (6.6 to 22.9). Strong
  colour 21.2% (floor 12.2%). Busiest plate 4.6% (line 6.6%). Consistency: 18 figures, 0 faults.
- **The art check on the kept screens:** 9 of 10 hold the screens line; the home at 1024 x 768 does not (Open, 1).
  Scenes: 4 of 4 pass. 22 figures keep their outline; the weakest reads median 23.7.
- **`compose/test_style.py`:** 16 tests pass.
- **Names:** `belongs.py check` exits 0 on the packet, the tables, the jobs and the scripts.
- **Types:** `tsc -p games/only-skating/art` is clean.
- I opened every kept picture and every screen.
- Not run here: `pnpm gfx` and `pnpm game`. The stage's end runs them.

## Asks

Filed: `T6-finish-pick` (owner: which finish), `T6-pose-lift` (harness: a pose's height off its baseline),
`T6-map-shut` (harness: a closed road and a lifted stop in the map's facts), `T6-stale-anchors` (harness: the
carried lines were measured by an older `screen.py`), `T6-belongs-giant` (words: a belongs row for the comic's
green giant; it names no stage yet).

No open ask is addressed to the graphics lane.

## Late notes

Read at the start, at each append to my notes and before this report: LN257 to LN274 and LN281 to LN283, 21 rows.

| Row | Status | How, or why |
|---|---|---|
| LN257 | not mine | T0's |
| LN258 | taken | Scuff is on her board in every picture; every place is a gothic far future at war |
| LN259 | taken | The trooper lunges with his empty sack held open; his intent is a sack |
| LN260 | taken | The brute's bib, drool and fork; his intent is a jaw of square teeth; nobody is shown eaten |
| LN261 | taken | The Attendant's palm up and broom; *The Lift*; the dome's ropes. The theme's name is nowhere |
| LN262 | taken | A debt is a violet-edged chip and a count on the run bar; the wrapped one at the stash says DON'T |
| LN263 | not mine | T3's rule. The 720 is painted as a card, and `spin` is in the pose plan |
| LN264 | taken | The 720 card shows two full turns; the gods' line is not printed on a picture |
| LN265 | not mine | A verdict; it changes nothing the session declined |
| LN266 | taken | The packet's belongs table; each figure's bars are in its look, and a test holds them in every prompt |
| LN267 | taken | Built as asked (screen 8) and one step beyond (screen 7), shown beside; its backlight is in the kept ink; the owner is asked (`T6-finish-pick`) |
| LN268 | taken | No notice on any screen |
| LN269 | taken | The conscripts, the knights, the metal dead and the brutes are painted and read by their trope; the gods are a crack of dark light |
| LN270 | taken | Lord Alabaster is drawn in his own design in *The Lift*; the theme's name is nowhere |
| LN271 | taken | The kept style is the eighties candidate, shown beside the fan film's finish |
| LN272 | taken | Drawn from punk sleeves, zines and British comic ink; no Games Workshop picture or design copied; no artist named |
| LN273 | taken | Four parties painted, six faces on the run page, a glance cue for the other eleven in the packet |
| LN274 | taken | Every party under its own name and design |
| LN281 | taken | The Unbending stand in the intro's first picture and are Act 1's hard fight, in three poses, with none of the row's cues; a test holds the bars |
| LN282 | not mine | T7's. No screen names the Cook |
| LN283 | not mine | A4's |

## Decisions the owner would have been asked

1. **The pick:** the eighties ink, kept as `hot-rose`; the fan film's finish shown beside. Other choice: draft-1.
   Evidence: three judges of three; LN272 is his later word; the hue and busy lines. To overrule: answer
   `T6-finish-pick`; draft-1 is on disk and screen 7 shows the kept designs in that finish.
2. **Every picture painted again; none carried from draft-2.** Other choice: carry 28 through its key plate.
   Evidence: P13; the probe. To overrule: nothing to gain; draft-2's pictures stay in `style/draft-2/`.
3. **The first game's accepted lines are carried** (plates, screens, scenes), as the earlier games carried them,
   until the owner accepts a screen of this game. To overrule: `compose/refs.mts`.
4. **Three inks a place,** where the story gives the city violet windows and the dome one azure noon. The windows
   are lemon, so violet is the gods' alone; the dome shows azure only between its ribs. Evidence: a fight on the
   first dome plate held 2.9 hues. To overrule: `PLACES` in the art tables.
5. **Rose is Scuff's,** with Wheels's wheels and scarf. Velvet has none. Other choice: draft-2's "the skaters'".
6. **Her deck carries a marker arrow,** not a star. Evidence: the tool drew the star as a pentagram.
7. **Her attack is painted as the pop,** the tail on the ground, and the air is made in code. Evidence: the finals
   stand a pose's lowest row on the baseline. To overrule: answer `T6-pose-lift`, then paint the air.
8. **The stage's line is at 0.62 of the plate's height,** foes 1.12 to 1.45 of the hero. Evidence: a plate and its
   chips must fit over the hand on a 4:3 screen.
9. **No defeat is painted for a regular foe.** A boss gets a second contact frame and a defeat.
10. **The intro's picture and *The Lift* were painted again plainer.** Evidence: the first intro read 28.3% in the
    middle band against the carried scenes' 22.2%. The first paintings are in `rejected/hot-rose/`.
11. **The eleven unpainted parties' cues are a table, not pictures.** T4 and A3 paint from it.

## Done

- Picked one treatment and grafted from the other two.
- Wrote the packet, the manifest's art, the art tables, the pose plan and the references file.
- Painted 37 pictures through the art tool, finished 33 finals, composed 16 screens and 4 scenes.
- Built each of the owner's two directions as asked and one step beyond, and showed both.
- Measured with the art check, ran the gate, wrote a test of the style's files, filed five asks.

## Open, worst first

1. **The home at 1024 x 768 is over the busy line:** 13.2% against 12.1%. Three figures with props stand in it;
   Wheels and her cart add 3.6 points, Velvet on his rail 3.4. At 2560 wide it reads 9.0%.
2. **Which finish is kept is the owner's** (`T6-finish-pick`). The run goes on in the ink if he says nothing.
3. **Wide fights hold little strong colour:** 7.8% to 9.6% at 2560 wide, since the calm ground is grey. The
   screens' floor is the home's 5.1%, which holds little.
4. **The hero cannot leave the ground in a painted pose** (`T6-pose-lift`).
5. **The dome is paler than the story's azure noon:** the sky shows only between the ribs.
6. **One face, one person rests on the eye.** The art check finds no face in any figure of this style.
7. **The carried lines are stale by the check's own word** (`T6-stale-anchors`).
8. **The run page is plainer than draft-2's,** which two judges liked best of the three.
9. **Small:** the six cards came back 16:9 and are kept whole; the brute's idle touches its canvas's bottom edge;
   Velvet's idle is in two pieces, his board's line apart.

## Left

- Eleven of the fifteen parties, the three bosses, Nibs, Sergeant Tolley and Lord Alabaster as figures.
- The intro's second and third pictures, the seams, the ending's pictures and the three losses.
- Homes and fight grounds of Acts 2 and 3 beyond one plate each.
- No screen is composed into `final/hot-rose/screens/`: T7 photographs the client's own there.
- The skin and the client are T7's. Every number, card word and stop on a screen is a stand-in for T3 and T4.
- The three drafts stay in `art-runs/yard-only-skating/style/` (377 MB) as what the pick was made from.
