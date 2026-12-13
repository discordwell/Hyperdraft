# T6 r1 p0, judge-buildable: the three drafts, through one lens

Lens: can it be built in this engine and proved by its checks. Written 2026-12-13. Line numbers are lines of each
draft's document in `docs/yard/only-skating/style/` in the graphics lane. Every measure here is my own run of the art
check's tools on the drafts' folders; the outputs are in this seat's scratch folder (`check.*.txt`, `cast.txt`,
`screens.txt`).

## The ranking

1. **draft-2, ink and a hot rose.** Its look is made of parts the shell already has, and its measures hold when the
   cast grows. It needs one step the finals tool lacks.
2. **draft-1, Arc Haze.** It needs nothing new from the tools. Its cast falls out of the vibrancy band as the parties
   are painted, and three of its drawn parts are not the shell's.
3. **draft-codex, Counterlight.** The art check fails its folders as left, and its screens prove one foe and almost no
   colour.

The first two are close. What decides it is where each one's proof comes from: draft-2's from a token and a print step
that are the same for every picture, draft-1's from what the image tool returns each time.

## By eye, first

All 30 composed screens were opened at both sizes, with draft-1's four scenes and draft-2's two panels.

- **draft-1** is the finish the owner asked for (LN267), and it reads as a game at a glance. Every screen is one blue.
- **draft-2** has the clearest figures of the three and the only screens that hold apart hues. Its places, drawn in
  code, are plainer than its own painted panels.
- **draft-codex** is grey. Each fight shows one foe. Its controls are flat panels.

One thing for the referee, outside my lens: draft-codex's brute (green, black hair, torn grey shorts) is a known film
giant's twin, and draft-1's brute carries tusks, which draft-2's prompt bars (line 116). draft-codex loses a place by
the brief's rule; it was third without it.

## What the engine and the checks ask

Read in the lane at its head: `yard/packages/shell/src/game.ts`, `stage/actors.ts`, `stage/director.ts`, `ui/hand.ts`,
`ui/plate/`, `yard/tools/art/finals.py`, `yard/tools/art/check/rules.ts` and `check/game.ts`.

| A treatment wants | The engine has | Cost |
|---|---|---|
| A line round every figure | `ShellTokens.stage.keyline`, drawn by the stage round every pose | none |
| A hit printed as bare paper for a frame | `HitLook` `flash`, toward `stage.flash` | none |
| A defeat out of register, or into haze | `DefeatLook` `split`, `fade` | none |
| A defeat that tips and slides off | no such look | drop, or an ask to the harness |
| A place drawn in code | `StageTable.backdrop` `drawn`, SVG made for the stage's size | a port from Pillow to SVG, M; or baked as a plate |
| A painted place with a ground drawn over it | a backdrop is one picture or one drawing | bake the two into one plate, S |
| Figures standing in the place, not in the fight | `StageFigure.kind` `bystander`, and `dark` for a figure past the light | none |
| A cost mark, a rarity mark, a band on a card | `CardSlots` `cost`, `rarity`, `band`, `frame` | none |
| A hand tilted and fanned | `ui/hand.ts` lays a straight row of whole cards, down to 80 px, then spines | redraw as a row |
| A name on a plate | the plate carries none; the name is its tooltip | drop |
| Energy and End turn drawn as things | the fight view is the game's own | none |
| The run page as a drawn page | the run view is the game's own, on `MapFacts` | client M, the same for all three |
| A road a party closed; a stop lifted out | `MapFacts` holds taken, passed and next only | an ask to gameplay, or drop |
| A party's face on each stop ahead | a stop holds its kind, not its party | an ask to gameplay |
| A tone step between the raw picture and the final | `finals.py` crops, resizes and pastes | an ask to the harness, S |
| A pose painted in the air | the finals stand every pose's lowest row on its baseline | an ask to the harness, S |
| A mark drawn on the hero's board in every pose | `StageFigure` holds no overlay | an ask, or keep the mark on her plate |
| A chip with its own edge colour | one chip ink (`--chip`, `--chip-frame`) | an ask, or colour the glyph |
| A part of a figure that turns alone (wheels) | a figure is one picture a pose | drop |
| A wind-up, a contact, a recover and a defeat frame | the director shows `raise`, `contact`, `recover`, `defeat` where a figure has them | pictures only |
| A drawn effect at a moment (a burst, spin-lines) | the `hold` beat gives the game's view the time | client S |

What the checks hold a picked style to, which the drafts' measures did not follow through:

- **The vibrancy floor is the picked cast's own:** its mean share of strong colour less two standard errors. Each
  later batch is read with the kept cast. The cast's mean chroma must also stay inside the references' band, which
  fails with no pick at all.
- **The screens' and the outline's lines are the picked style's own least.** A screen's hues, its strong colour and
  each figure's outline are held to the weakest screen recorded. A weak proof sets a weak line.
- **A scene is never passed unread.** The picked style records its scenes' hues from composed scenes.
- **A picture whose name the catalogue cannot place fails its batch.**

## What each would record, and whether its full cast holds it

The proof casts are a quarter hero. The full cast is fifteen parties (LN273), so the hero falls to a twentieth or a
tenth of it. The last three rows weigh each painted kind once and the hero at that share. They are arithmetic on the
painted kinds, not new pictures.

| Reading | draft-1 | draft-2 | draft-codex |
|---|---|---|---|
| Cast, pictures read | 16 | 17 | 13 (its mattes, the kept ones) |
| Red plus orange, the cast | 1.6% | 0.0% | 4.9% |
| Red plus orange, the hero alone | 6.2% | 0.0% | 12.4% |
| Chroma, the cast (the check prints the references' band as 6.6 to 22.9) | 8.4 | 21.6 | 8.4 |
| Strong colour, the cast | 9.6% | 28.7% | 8.3% |
| The floor it would record | 5.0% | 18.1% | 4.3% |
| Kinds other than the hero: strong colour | 3.9% | 26.2% | 5.9% |
| Kinds other than the hero: chroma | 6.3 | 19.4 | 6.9 |
| The cast with the hero at a twentieth: strong colour, chroma | 4.8%, 6.6 | 26.2%, 19.5 | 6.3%, 7.1 |
| Screens: hues at the least | 1.08 | 1.59 | 1.41 |
| Fights: strong colour at the least | 33.6% | 7.8% | 2.6% |
| Fights: figure band at 1024 wide, the busiest | 17.5% | 20.7% | 11.0% (one foe) |
| Outline: least median, most of an edge under 10 | 21.2, 12.5% | 47.5, 7.0% | 20.8, 14.3% |
| Art check on its folders as left | undecided, nothing failed | undecided, nothing failed | fail |

- **draft-1 fails its own floor as it grows.** Its knight reads chroma 3.4, its conscript 4.2, Velvet and Wheels 5.4.
  A cast of such kinds reads 4.8% strong colour against a floor of 5.0%, with its chroma on the band's lower edge.
- **draft-2 holds with room.** Its risk is the band's upper edge: its brutes read chroma 41.1 and its Attendants 28.9,
  and the grey parties (the knight 3.0, the troopers 6.6) hold the mean down.
- **draft-codex holds its floor because the floor is low.** Its chroma has half a point of room.

## 1. draft-2

**Take.**

- **The silhouette line under each figure** (lines 293 to 296). It is `stage.keyline`: the stage draws it round every
  pose, so the outline is the engine's and not the image tool's. It is why the least median is 47.5.
- **Faces and hands left paper** (lines 25 to 26, 361). It keeps skin out of the orange band by construction. The cast
  reads 0.0% red plus orange on every picture.
- **Places drawn flat in code, the busy drawing above the figure band** (lines 132 to 135). They are `drawn`
  backdrops, which scale with the screen. The plates read 0% to 4.9% in the band.
- **The hand as a row of whole cut-outs, with a cost ring and rarity stars** (lines 167 to 170). It is the shell's row
  with `CardSlots.cost` and `rarity`. At 1024 wide its cards are 100 px, a size the row draws whole.
- **Plates with no names** (lines 171 to 173). That is the shell's plate as built.
- **The hit printed one frame in bare paper** (line 223). It is the `flash` look with the paper as `stage.flash`.
- **The knights on the wall of every Act 1 fight** (lines 213 to 214, 358 to 360; LN281). They are four `bystander`
  figures, `dark`, standing on the wall's line. Nothing new is needed, and every Act 1 fight shows them.
- **The run page** (lines 184 to 204). It is all line and flat ink, so it is SVG as it stands. Her pen line is
  `been: taken`, the scribble is `passed`, the dots are what can be reached from `at`. Its stops are about 40 px at
  1024 wide, the largest of the three.
- **Velvet's hover painted into his picture as a violet line under the board** (lines 150, 226). The finals stand his
  lowest row on the baseline, and that row is the line, so the gap needs nothing from the stage.
- **The packet printed from the jobs' own blocks** (lines 93 to 97, 373 to 376), so the document and the jobs cannot
  differ.

**Drop, or mend.**

- **The key plate as a script of the draft's own** (lines 88 to 91, 322 to 326). The finals tool has no tone step, so
  at production this is a second pipeline (P13). Without it the cast reads 35.8% near-black. It is an ask to the
  harness: a tone step a game names for `pnpm art:finals`.
- **`poses.json`.** The harness's parser throws on it: `contact-hold` and `swept-off` are not pose names, and its
  `code` list holds moves, where the plan wants poses (line 217; `yard/tools/art/check/game.ts` `parsePosePlan`).
- **The story pictures kept out of `scenes/`** (lines 244 to 246, 365 to 366). The picked style's scenes' line is
  recorded from composed scenes, and `rules.ts` names this move as the fault the line was made for. Compose both.
- **The defeat that tips and slides off** (line 225). No such look. `split`, two copies out of register, is this
  print's own fault and is built.
- **A crack drawn over her board in every pose** (line 227). The stage holds no overlay. Keep the chip on her plate and
  the count on the run bar (line 177).
- **Chips edged rose or violet** (line 172). One chip ink. Put the colour in the glyph.
- **BUST across a closed road, and the square hole** (lines 193 to 195). `MapFacts` holds neither. The lift is true as
  the drawing of its scene's stop; BUST waits on a fact from gameplay.
- **"At most 4.2% of any figure's edge under 10"** (lines 47, 292 to 293). `screen.py` reads 7.0% for the third figure
  of `5-the-home` at 2560 wide.
- **The attack "lifted off the ground"** (line 222). See the shared section.

**Left unproved.** The likeness list finds no face in any of its seven people, so one face to one person rests on a
reader alone in this style. Its screens' floor of strong colour must be recorded on the fights, or the run page's 1.7%
sets it. Its places take a port to SVG, or four plates.

## 2. draft-1

**Take.**

- **Every picture through the tools as they are** (lines 119 to 121). `finish.py` does what `pnpm art:finals` does and
  no more: matte, crop, stand. Its names are the catalogue's, its manifest passes consistency, its pose plan parses.
- **The scenes composed at both sizes** (lines 169 to 170, 256 to 259). It is the only draft that gives the synthesis
  scenes to record.
- **Light and clothes held apart in the prompt blocks** (lines 91 to 96): one block for a figure's light, one for a
  place's. The places read 0% red plus orange.
- **The prompt fixes with their cause** (lines 363 to 364): the board named only in the skaters' blocks, and the
  coat's colour held in shade.
- **Rarity as notches counted, cost on a wheel** (line 148). They are `CardSlots`.
- **The run page's roads shut worked out from reach** (line 167, `zine.py`). That is all `MapFacts` needs.
- **The Unbending as Act 1's hard fight** (lines 127, 164; LN281), on a screen and in the intro.

**Drop, or mend.**

- **The muted cast** (lines 232 to 237). This is the draft's largest fault through this lens. Its Open list names
  another pick's floor as the risk (report lines 66 to 67); its own floor fails this cast. Each party needs a colour
  that reads strong, as the brutes' moss does at 13.6%; ivory, olive and black velvet read 0.0% to 0.4%.
- **The near ground drawn over a painted place** (lines 70 to 73, 143). A backdrop is one picture or one drawing.
  Bake each pair into one plate.
- **The fanned hand** (screens). The shell lays a straight row of whole cards. As drawn, the cards are tilted, lie
  over one another and run off the screen's bottom edge at both sizes.
- **Names on the plates** (line 144). The shell's plate has none.
- **The crack along her board** (line 147) and the violet-edged chip (line 146). As draft-2's.
- **`roll` with the wheels turning** (line 294). A figure is one picture a pose. The drift is the stage's sway.
- **A painted defeat for every enemy** (lines 290, 298). It adds a picture a kind where `fade` costs none.
- **Two brutes at 1024 wide overlap** (`2-No-Mans-Land-fight.1024x768`). A third foe of that width has no room.
- **BUST and the lifted spot** (line 167). As draft-2's.

**Left unproved.** Its screens hold 1.08 hues at the least, so the hue line it records passes any screen. The hero's
coat took three repaints to stay out of the orange band, and her idle still reads 10.2% red plus orange (lines 219,
364); she is in about a hundred more pictures.

## 3. draft-codex

**Take.**

- **Contact keyed by the wheels or soles that meet the surface, one facing and one scale for sheet and frames**
  (line 200). It is the rule the finals' baseline needs.
- **The fifteen parties' glance table** (lines 229 to 247): a silhouette and a prop each. It is the list T4 and A3
  paint from under any pick.
- **The batches' replay order and Python run without bytecode** (line 19).
- **The trick line's strip above the hand** (line 57), as a question for T3. It is not a style's to add.

**Drop.**

- **The folders as left.** No `final/`, no manifest, no pose plan, three names the check cannot place, `-v2` beside
  the first tries, relics painted on a ground, Wheels painted as a scene. The art check fails `raw/` and `matte/`.
- **A matte mended by hand** (line 347): the Attendant's coping cut out with a traced edge.
- **Six painted frames and a sheet for every body** (lines 215, 311). Seven pictures a kind, on a count of one body a
  party.
- **Scuff's three poses** (line 221). Idle, contact and hit are one crouch; the document says the tool copied the
  sheet's lean.
- **One foe a fight.** Its figure band and its outline are unproved for two.
- **The run page as a tilted book** (line 54). At 1024 wide the page takes a little over half the screen's height
  and its stops are about 20 px across.
- **Mulberry and wine as the clothes' colours** (lines 6, 307). They measure red and orange: the hero 12.4%, the
  Attendants 6.6%.
- **Screens at 2.6% to 4.6% strong colour.** The floor they record holds nothing.

## Shared by all three

- **The hero's attack cannot leave the ground.** The finals stand every pose's lowest row on its baseline, so a
  painted ollie lands with its wheels on the floor. draft-2's own Act 2 screen shows it. This is the game's verb
  (B5.25-kind, LN258). It is an ask to the harness: a pose's height off its baseline, with the shadow kept on the
  floor, which the stage already does when it lifts a figure itself.
- **The comps' type is the machine's own** (draft-1 `kit.py`, draft-2 line 160 to 162, draft-codex `compose.py`). The
  skin's faces must be ones the repository may ship.
- **A party's face on a stop ahead** needs the map to hold each stop's party.
- **`art.hue-spread` and `art.vibrancy-and-busyness` read nothing** until the synthesis writes the manifest's art
  block. All three reports say so.

## Asks for the synthesis to file with its pick

None is filed: each depends on the pick.

| To | What | Needed by |
|---|---|---|
| harness | a pose's height off its baseline in the finals and the stage | any pick |
| harness | a tone step a game names for `pnpm art:finals` | draft-2 |
| harness | a mark on a figure that follows its pose, or the crack kept to the plate | any pick that keeps the crack on the board |
| harness | a chip's own edge ink | draft-1, draft-2, unless the glyph carries the colour |
| gameplay | a closed road and a lifted stop in the map's facts; a stop's party | any pick that keeps BUST or the faces |

## Done

Read the three reports, documents and seats' notes. Opened every composed screen at both sizes. Ran the art check on
every folder, and its `measure.py` and `screen.py` on each cast by kind and on all 30 screens. Read the shell's
contract, the stage, the hand, the plate, the finals tool and the art check's rules, and ran the harness's pose-plan
parser on the two plans. Ranked the drafts and named what to take and drop, by line.

## Open

- The asks above are named and not filed.
- No draft was drawn by the shell. The ranking rests on the seats' Pillow comps and the engine's source.
- The full-cast rows are arithmetic on the painted kinds.
