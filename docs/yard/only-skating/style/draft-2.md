# Ink and a hot rose: style draft-2 for *Only Skating*

Stage T6 (style), round 1, draft-2, written 2026-12-13. Direction B of `docs/yard/only-skating/research/look.md`
(section 7, "Paper and one hot rose: the eighties"), the candidate of the 1980s that the owner allowed (LN271, read
under LN272: drawn from the punk-gothic science fiction and skate-zine ink of 1980s Britain, with no Games Workshop
picture or design copied). No late note assigns the seats, so this seat took the second direction, as the second
seat did on the earlier games. The places and the people are the story's own (`docs/yard/only-skating/story/synthesis.md`
5.2, 5.3, 6.1, 7 and 12; `yard/games/only-skating/bible/story.ts`). Paths are from the graphics lane's root; the
treatment is under `art-runs/yard-only-skating/style/draft-2/`.

| Folder | Holds |
|---|---|
| `raw/` | The pictures the image tool made and this draft keeps, each with its provenance (`<picture>.png.json`) |
| `final/` | What the check reads and the screens are built from: figures matted and trimmed, sheets, cards, panels, relics, all printed through the key plate (section 2), the four places drawn in code, and `manifest.json` |
| `screens/` | Five composed screens at 2560 x 1440 and 1024 x 768, their figure masks in `screens/masks/`, and `screens.json` |
| `compose/` | The scripts: `jobs.py` (every prompt, and the packet below), `finals.py`, `grounds.py` (the places), `frame.py` (the drawn parts), `zine.py` (the run page), `screens.py`, `measures.py` |
| `jobs/` | The five stages of image jobs as asked; each is the record of what ran |
| `measure/` | The art check's output on the finals and the screens, and `table.md`, every picture's and screen's measures |
| `poses.json` | The pose plan (section 9) |

## On one page

- **The look.** A 1980s British comic page crossed with a photocopied punk skate zine. A bold brush-and-pen line,
  grotesque and full of character; shadow drawn in ink as a few spotted darks and short hatching; colour printed
  flat inside the line, one ink a part, never painted. The ground is cool white paper. Faces and hands are left the
  white of the paper, as a two-colour comic leaves them. The key ink is a photocopier graphite, never true black.
- **One hot rose, and it is the skaters'.** A dayglo magenta-pink, the punk sleeve's spot colour, marks skating and
  nothing else: Scuff's parka, Wheels's wheels and scarf, her pen line on the zine, the cost rings and End turn. A
  player learns in one fight that pink is hers.
- **Ultraviolet is the dark gods' alone.** Their "dark light" is drawn literally: a black crack with electric violet
  at its edges. It is in Velvet's coat and under his board, in every debt on her plate, on the Pay Wagon's armour, on
  the DON'T page at the stash. Nothing else on any screen is violet.
- **Each place prints its own ink.** Holy Ground in cobalt haze with paper searchlights; No Man's Land in the bare
  paper of a white overcast and grey concrete, so the brutes' green is the loudest thing in it; the Deep End under the
  dome's painted noon, one flat azure. Every place is drawn in code, flat where the figures stand.
- **The knights are on a picture every run sees** (LN281). The Unbending, faceless giants in pillar-plate with
  bell-shaped helms and bell-headed hammers, stand on the city wall in the intro's first picture and on the wall of
  every Act 1 fight. Nothing of the setting's armoured knight is in them (section 3).
- **The controls are the skater's** (L61). Energy is a skate wheel seen face-on, its count on the rose hub. End turn
  is a rose sticker cut like a board's kicktail. Both keep their plain words. The hand is five cut-outs of photocopied
  paper, taped down, with rarity as one, two or three stars.
- **The run is the zine's page** (B5.27). A hand-drawn double page of the act in many skaters' inks: her rose pen
  line behind her, dotted pencil roads ahead, roads struck out in marker, BUST across a road a party has closed, a
  square hole cut where the lord lifted a spot, and the Pay Wagon drawn big at the far edge.
- **Measured.** On the cast (17 figures and sheets): red plus orange 0.0% against the references' 9.8%, near-black
  0.0% against their 32.2%, rose the lead hue, chroma 21.6 inside their 6.6 to 22.9. Every fight and the home keep
  their figures' outlines (weakest median difference 47.5, at most 4.2% of an edge under 10); the figure band reads
  11% to 21% edges.
- **Cost.** 35 asks of the image tool for 28 kept pictures, about 74 s each, three at once; the places, the zine, the
  frames and every token cost no picture. The whole game is about 360 asks, two and a half hours of the tool alone
  (section 12).

## 1. The direction, and why

The research offered five directions, none led by orange or near-black (`look.md` 7), and names A and B as the two
candidates the owner is shown (A the fan film's finish, B the eighties). This seat takes B and works it out inside the
story's own places. Three facts decided how.

- **The story's own thing is a zine.** The run is a page of an old skaters' zine (synthesis 6.1), the intro opens it,
  and the last picture is its last page. Under this candidate "its page is the screen". So the whole game is drawn as
  that zine and the comics beside it would print it: ink on paper, flat inks, cut letters, tape.
- **The eighties candidate's risks are black, red and busy** (`style.md` 4). Black: punk and photocopy pull to black
  masses, and the image tool painted them (section 12). Here black is a graphite key ink and paper stays the ground.
  Red: the dayglo red-and-yellow sleeve leans to the barred red-orange, so the spot ink is a cool rose, held off red.
  Busy: collage and hatching are the zine's texture, so hatching is kept to a figure's shade, and every place keeps
  its busy drawing above the band where figures stand.
- **The places keep their story's light.** The story sets a cold blue haze in the city, a flat white overcast at the
  front and a painted azure noon in the dome (synthesis 5.2, 12). Each is one printed ink here. One change: the story
  gives the naves violet windows, and this treatment keeps violet for the gods' light alone, so the city's glass is
  cobalt and paper (section 13).

No one hue carries both the light and the clothes (L58): the light is paper white and each act's ink (cobalt, the
overcast's grey, azure); the clothes are rose (the skaters), plum (the lord's servants), grey-olive (the conscripts),
cyan (Wheels's jacket), stone grey (the knights); violet is a power's light and no one's clothes.

## 2. The style paragraph

An ink drawing printed in flat colour, like a page of a cheap 1980s science-fiction comic crossed with a photocopied
punk skate zine. A bold, confident brush-and-pen line of varied weight, a little rough at its ends, draws everything
grotesque, gothic and full of character. Shadow is drawn in ink, never painted: a few spotted darks and a little short
hatching on a figure's shade side. Colour is printed: each part is one flat area of clear ink inside the line, with at
most one flat second tone for its shade, and no gradients, airbrush, glow or texture. The ground is cool white paper.
Faces and hands are the paper itself, drawn in line only. The hot rose is the skaters' spot ink; ultraviolet is the
gods' dark light; the world's light is cold and white. Nothing is orange, red, gold, brown or warm, and nothing is lit
by fire. Creatures are described by silhouette: a giant shaped like a cathedral pillar under a bell, a brute as wide as
he is tall with a jaw like a letterbox, a silver skeleton thin as a broom handle in a guard's long coat.

**The key plate.** The image tool's black is printed in the game's key ink, a photocopier graphite with a cool cast
(CIELAB L* 21 at its darkest), as a riso print's dark ink is never true black. `finals.py` (`key_plate`) spreads every
tone under L* 32 between that ink and its own, so a black coat keeps the drawing inside it, and every drawn part uses
the same ink (`frame.INK`). Nothing in the game is near-black.

No word in any prompt names a game, a studio, a comic, a magazine, a band or an artist. The blocks are at the end of
this file in the packet format (`yard/tools/art/packets.ts`); `compose/jobs.py` builds every prompt from them and
prints them (`python3 compose/jobs.py packet`), so the file and the jobs cannot differ. `python3
yard/tools/research/belongs.py check --dir docs/yard/only-skating/research` passes on the packet and on all five
stages' jobs.

## 3. What belongs to one work, and how each is held

A kind of look is anyone's: ink line on paper with a flat spot colour, cut-out ransom-note letters, a photocopied
zine, the skull or the grotesque on a board, a hero at the left facing foes at the right with a hand along the bottom.
From the research's lists (`docs/yard/only-skating/research/belongs/`), these are one work's own, and every prompt,
drawn part and model is held to the line beside each.

| Near | Rows | Held off by |
|---|---|---|
| Games Workshop's own 1980s look and its artists; Ratspike | `style-32` to `style-35`, `grimdark-2`, `grimdark-40` to `grimdark-42` | The decade is taken from its first-hand roots (punk sleeves, photocopied zines, British comic ink), never from Games Workshop's pictures; no prompt names an artist |
| 2000 AD, its judges, its Nemesis designs and its artists | `style-13` to `style-31`, `grimdark-85`, `grimdark-86` | The way of drawing only. No faceless lawman, no judge's helmet, no Terminator-hooded fanatic; the Unbending's helm is a bell, not a visor |
| The setting's armoured knight (Space Marine) | `grimdark-9`, `grimdark-10`, `grimdark-11` (LN281) | The Unbending: slim sloping shoulders like a steeple's slates, no big round shoulder plates, no backpack, no eagle, skull, wing, numeral or heraldry, a smooth bell helm with no grille, beak or eye slit, a bell-headed hammer and no rifle |
| The setting's conscript (and Krieg's gas masks) | `grimdark-12` to `grimdark-14` | A greatcoat too big, a dented pot helmet, a bolt-action rifle and an empty sack; no mask, no breathing hose, no goggles, no badge; drawn as history's trench conscript |
| The commissar's death's-head cap | `grimdark-16` | The Provosts (on the zine page) wear a plain peaked cap |
| The machine priest's cog-and-skull and rust-red robes | `grimdark-18` | The Wrights are a grey pointed hood with a dark face; no cog, no skull, no red |
| The warrior nun's fleur-de-lis crest | `grimdark-20` | The Sisters' sign on the page is a tall plain starched headdress |
| The skull as the empire's ornament | `grimdark-37` | No skull on the empire's walls, armour or banners; the city is spires, slate and bells |
| The setting's Ork; Warcraft's orc | `xenos-1` to `xenos-13`, `xenos-62` | Acid-green, round-bellied, wide-jawed brutes with flat square teeth, no tusks, no fungus, glyphs, checks, red paint or horned helmets; a cook's bib and a pitchfork |
| The setting's metal dead and its collector | `xenos-14` to `xenos-29`, `xenos-66` | The Attendants are silver skeletons in plum museum guards' coats with brooms, white gloves and lemon buttons; no glowing eyes, no green light, no ankh, no staff, no pyramid; Lord Alabaster is a thin silver gentleman with a lens on a chain |
| A board that rides above the ground as the setting's dark-elf gang draws it | `xenos-40` | Velvet's board is an old skateboard kept perfect, floating a finger's width on a thin violet line; no blades, no hooks, no trophies |
| The eight-arrow symbol of the dark gods | `chaos-27`, `chaos-38` to `chaos-41` | The gods' sign is a crack of ultraviolet and a blot of ink with DON'T; no star, no arrows from a centre, no god colours. The flare in No Man's Land is a jagged comic burst, and the griptape's pentagram the image tool drew was asked again (section 12) |
| The flaming-skulled rider | `chaos-31` | Nothing burns anywhere; nothing is lit by fire |
| Jamie Reid's Sex Pistols sleeves; the Crass logo | `style-43` to `style-47` | Cut-out letters are punk's and Dada's common device; no sleeve's layout, words, safety-pinned portrait or emblem; the safety pins are on Scuff's patches |
| Skate zines and magazines by name; Thrasher | `style-51` to `style-54`, `style-63` | The zine is the story's own, untitled; its pages are drawn in code |
| Santa Cruz's Screaming Hand and dot, Powell Peralta, Pushead's drawings | `style-55` to `style-62` | Scuff's deck carries a plain ink star; no hand, no skull of any maker's, no logo |
| MÖRK BORG's acid-yellow and black page | `look-12` | Rose on paper, never yellow on black; yellow is only the lord's brass buttons and labels |
| Lorelei and the Laser Eyes' one magenta on black and white | `look-14` | The spot colour sits on paper and flat inks, never on a black ground |
| Sable's thin line and flat pastels | `look-7` | A heavy brush line and hatching; no masked rider, no hoverbike, no desert |
| Skate Story, Jet Set Radio, Bomb Rush Cyberfunk, Rollerdrome, OlliOlli World | `look-17` to `look-22` | No glass body, no red moon, no cel-shaded graffiti crew, no police, no guns, no pastel cartoon land, no trick-combo meter; the line and the zine are this game's |
| Slay the Spire's fight screen | `look-23`, `look-24` | The shell's plates and hand, drawn as cut-outs of paper; the figures are this game's |

## 4. The places

Each place takes its ink from the story's own ground, sky, light and dark (synthesis 5.2 and 12). Every place is drawn
in code (`compose/grounds.py`) as a printed page: flat inks, a graphite line, halftone only in the sky. The busy
drawing (spires, crenels, wire, plinths) is kept above the band where figures stand, and what is in the band (the
balusters, the stair's steps, the trench's curve, the plaza's joints) is drawn in near tones that make no edge.

| Place | Ground | Sky | Light | What stands there | Dark |
|---|---|---|---|---|---|
| Act 1, *Holy Ground* (`bg.city.stair`) | a landing of wet grey slate on the Holy Stair, a low balustrade, the stair falling away right under its iron handrail | a cold haze printed in cobalt, a halftone fading to pale blue | three searchlight beams in bare paper | a cathedral's west front with a round window, needle spires with crockets, smoke from the city's chimneys, the city wall with the Unbending on it | cobalt, never black |
| Act 2, *No Man's Land* (`bg.front.trench`) | the concrete floor of the Long Trench, its far wall curving down like a half-pipe's in near tones, grey-green mud at its foot | a flat white overcast that is the paper itself, torn bands of a photocopy's grey | a white flare drawn as a jagged ink burst | the flyover that ends in the air with its rebar, a wrecked tank, the Greedyguts' pot as big as a house far off, a crater hanging in the sky on chains, sandbags and wire on the lip | grey concrete; the brutes' green is the loudest thing |
| Act 3, *The Deep End* (`bg.dome.plinth`) | a kept plaza on a plinth, pale concrete, a lemon brass label | the dome's painted noon in one flat azure, its panel seams a near tone | even, shadowless | exhibits on plinths (a stair set, a ditch, a fountain), plum velvet ropes on lemon posts, a lifted square going in on its chains | only the lord's plum and the gods' cracks |
| Home, Act 1 (`bg.city.rail`) | the old wall under the oldest rail in the city | the city's cobalt haze | searchlights | the rail on four posts, the stash's niche with the wrapped one glowing violet in it, DON'T in marker beside a blot of ink, "the stash" written in a skater's rose | cobalt in the niche |
| The zine (the run) | a photocopied double page with its gutter | | | drawn in code (`compose/zine.py`, section 7) | the key ink only |

## 5. The cast, one face to one person

| Who | Pictures (`final/`) | How the style draws them |
|---|---|---|
| Scuff, the hero | `sheet.player`, `char.player.idle`, `.attack`, `.hit`; in every card, `panel.intro_1` and `panel.act1_lift` | A small, thin fourteen-year-old on her board in every picture. Messy short black hair with a blunt fringe, a plaster on her chin, freckles, scabbed elbows; an oversized hot rose parka worn open, sleeves shoved up, square black and white patches held on with safety pins; a white T-shirt, black leggings ripped at both knees, white high-tops; a grey bag across her back with the zine sticking out. Her deck is painted white, chipped, with a plain ink star. Every later picture of her was asked with her sheet passed by path, and the fringe, plaster, parka, patches and star hold across all of them |
| Velvet, the villain | `sheet.villain`, `char.villain.idle` | Tall and thin, a young face with old, heavy-lidded eyes and an easy smile, long straight black hair; a long coat of black velvet to his shins whose worn shine is printed in flat violet; a white shirt open at the neck. His old black board floats a finger's width over every ground on a thin violet line. His idle was asked from his sheet: the hair, coat, shine and board hold |
| Wheels, the bystander | `char.wheels.idle` | Old, sharp and wiry, short spiky white hair, a cyan-teal mechanic's jacket stuffed with spanners, a long rose scarf; below each knee a steel strut on a skate truck with two rose wheels; she pulls a cart of decks |
| Act 1: a trooper of the Levy | `char.trooper.idle`, `.attack`, `.hit` | A thin, hungry young conscript lost in a grey-olive greatcoat, a dented pot helmet, puttees, a bolt-action rifle with a long bayonet, an empty sack at his belt that he holds open when he lunges |
| Act 1: one of the Unbending | `char.knight.idle`; four on the wall of every Act 1 fight; in `panel.intro_1` | A giant in narrow pale stone-grey plate like a cathedral pillar, a long plain grey surplice, a smooth bell-shaped helm with no face, a hammer whose head is a small church bell. Stiff, as if he cannot bend |
| Act 2: a brute of the Greedyguts | `char.brute.idle`, `.attack`, `.hit` | Round-bellied, as wide as he is tall, acid-green with a darker green shade; a small bald head sunk in huge shoulders, tiny eyes, a jaw like a letterbox full of flat square teeth, drooling; a white cook's bib, grey scrap plates roped to his arms, a long iron pitchfork |
| Act 3: an Attendant | `char.attendant.idle`, `.attack`, `.hit`; in `card.drop_in`, `panel.act1_lift` | A tall, very thin silver skeleton in a plum museum guard's coat buttoned to the throat with lemon buttons, a plum peaked cap with a lemon band, white gloves, a long soft broom and a polishing cloth; always polite |
| Lord Alabaster | in `panel.act1_lift` | A very tall thin silver skeleton in a dark plum frock coat with a high collar, white cravat and gloves, a lens on a chain; drawn from his own lines in the panel's prompt (synthesis 12: white gloves are dress, never his sign) |

## 6. The controls, the frame and the drawn parts (L61)

Everything here is drawn in code (`compose/frame.py`), flat, as things cut out and taped onto the page. Type: Impact
for cut-out letters (each on its own scrap of paper, a ransom-note title), American Typewriter for a zine's typed lines,
Marker Felt for what a skater wrote by hand.

- **Energy** is a skate wheel seen face-on: white urethane in a graphite line, six bearing balls round a rose hub,
  the count on the hub ("3/3"), and the word Energy under it.
- **End turn** is a rose sticker slapped on, cut like a board's kicktail with two truck bolts, lettered End turn.
- **The hand** is five cut-outs of photocopied paper, each taped at the top: the cost in an inked rose ring, the
  picture, the name in typed capitals, one typed line, and the rarity stars in the frame's top corner.
- **Rarity** is stars: one paper star for common, two cyan for uncommon, three rose for rare. The count carries it for
  a player who cannot tell the inks.
- **Plates** sit under the feet as the shell lays them: health as numbers and a bar (rose for Scuff, graphite for a
  foe), Block as a cyan shield with its number, status chips under it (rose-edged when they help her, violet-edged
  when they are the gods' or hurt). No names: the picture says who it is.
- **Intents** stand over a foe's head: an inked oval stamp with a symbol and a number. The symbols are the parties'
  own wants (synthesis 12): an empty sack for the Levy taking coin, a jaw of square teeth for a bite, a broom for
  sweeping her off the ground, a jagged burst for a hit, a violet crack for a debt the gods collect.
- **Debts** are cracks of ultraviolet: a chip on her plate with the count, and a count on the run bar.
- **The run bar** is a strip of zine paper across the top: the act in cut letters and the place in marker, her skin,
  coin, cans, the board parts fitted (their own pictures), and at the right her debts, the deck and the zine.
- **The speech strip** is a typed line on a taped strip of paper, the speaker's name in rose cut capitals.

## 7. The run between fights (B5.27-run-page)

`screens/4-the-run.*`. The zine's double page for Act 1, the page itself filling the screen under the run bar, its
gutter down the middle. The city is drawn faint on it in old pencil: streets, a row of spires along the top, the city
wall in black ink near the right edge. The title is cut letters, HOLY GROUND, with "the city. get out through the
gate." in an old skater's blue biro. Rows run left to right as story 6.3 counts them, from Wheels's shop to the boss.

- **Where she is:** a little drawing of Scuff on her board in her rose pen, at the stop she is on.
- **The way taken:** her rose pen line, solid, from the shop through her first fight, the stash under the rail and
  two fights since.
- **The ways open:** every road ahead in dotted pencil, each stop drawn by its kind.
- **The ways shut:** a road she can no longer take is struck through with black marker, and a stop behind her is
  scribbled out; one road ahead has BUST across it; one spot ahead is a square hole cut in the page with a chain drawn
  up from it, where the lord lifted it.
- **Each fight** is the party's face in an inked ring (a pot helmet, a starched headdress, a hood, a bell helm, a
  peaked cap, a skull in a plum cap) over the spot's shape (stairs, rail, ledges, ramp, floor, gap); a hard fight is
  bigger and ringed twice. A Stash is a marker X, a Rest a sleeping bag under DON'T and a blot, a Shop a rose wheel.
  The scenes every road crosses are drawn as what they are: the rail and its X, the square going up on its chain, the
  only gate.
- **The boss** at the far edge, drawn big: the Pay Wagon, a strongbox on tracks with a cannon on top, a violet crack in
  its armour (Velvet has sold there), labelled "the Pay Wagon" by hand.
- **The key** along the bottom margin in plain words: Fight, Hard fight, Stash, Rest, Shop, Boss, and in her rose
  pen: "my line in pink. dots: still open. scribbled: gone."

The stops are a stand-in for T4's map, with the story's own parties and spots (synthesis 7.1).

## 8. Painted, drawn in code, built

- **Painted** (`yard/tools/art/codex_image.py batch`, no other route): the two model sheets, every figure, the cards,
  the relics and the two story pictures, then printed through the key plate (`finals.py`).
- **Drawn in code**: the four places (`grounds.py`), the zine's page (`zine.py`), every frame, plate, intent, chip,
  icon, the wheel, the sticker, the cut letters, the tape (`frame.py`), and the knights' rank on the wall, placed from
  the painted knight and printed into the haze.
- **Built**: nothing. The theme's kind of game is not made of blocks.

## 9. The pose plan for motion (`poses.json`)

| Pose | How |
|---|---|
| idle | Painted, on her board. Code rolls her a few pixels back and forth: she is never still (her fear is standing still) |
| attack | Painted as the contact frame, the top of the trick. Code drops the idle 6% for 80 ms (the crouch), cuts to the attack frame lifted off the ground, holds it three frames with a rose ink burst where the trick lands, and drops her back. A spin draws one ink spin-line a half turn; a 720 draws four |
| hit | Painted. Code shoves the figure 4% away from the blow and prints it one frame in bare paper, as if the colour plate missed |
| recover | Code: from the hit back to the idle in about 220 ms, with a small overshoot |
| defeat | Code. A beaten foe's hit frame tips and slides off on the ground's line, left behind as she leaves a spot. Scuff's is a bail: her hit frame, the board skidding on without her, then the act's loss picture |
| Velvet | His board floats a finger's width over every ground and bobs 2 px on its violet line. It touches only in the ending's *Other People* |
| debts | Each debt is a violet crack drawn over her board in every pose until it is paid or let off |
| a boss | idle, two attacks, hit and defeat, painted from its own idle (`yard/tools/art/people.ts`) |

## 10. The screens

Each at 2560 x 1440 and 1024 x 768 (the size grid's largest and smallest), with its figure mask (`screens/masks/`).
The furniture is a stand-in for T3's mechanic and T7's client: the cards are skating's common words, and every number
is invented.

| Screen | What it shows |
|---|---|
| `1-holy-ground-fight` | Act 1, *Boots on the Stair*. Scuff rolling on the Holy Stair's landing; two troopers of the Levy, one lunging with his bayonet and his sack open (intent: take 3 coin), one waiting (a hit of 6). Four of the Unbending stand on the city wall in the haze. Sergeant Tolley's line from the story |
| `2-no-mans-land-fight` | Act 2, *The Long Trench*. Scuff at the top of an ollie, one debt cracked on her plate; two of the Greedyguts, one lunging to bite (9), one with Block waiting with his fork (a hit of 7). A brute's line from the story |
| `3-the-deep-end-fight` | Act 3, *Attendants*. Scuff knocked back on a kept plaza, two debts on her plate; two Attendants, one sweeping her off the exhibit (8), one with Block waiting with its broom (a hit of 5). An Attendant's line from the story |
| `4-the-run` | Section 7 |
| `5-the-home` | Act 1's home, *The Stash*: Velvet floating on the oldest rail, arms folded; Wheels with her cart; Scuff on her board; the niche with the wrapped one glowing violet; DON'T on the wall. Velvet's line from the story. One button, To the zine |

The intro's first picture (`final/panel.intro_1`) and the Act 1 midpoint (`final/panel.act1_lift`, *The Lift*) are
panels, read with the finals. They are not composed into `scenes/`: the game's references hold no line for scenes
yet, and the check fails a scene it cannot read.

## 11. The measures

`pnpm yard art check <folder> --game only-skating`, on the finals and on the screens; the outputs are
`measure/check.final.txt` and `measure/check.screens.txt`. Every picture's and screen's own numbers, by the check's own
`measure.py` and `screen.py`, are in `measure/table.md` (`compose/measures.py`). The references are the game's 52
(`yard/tools/art/check/references/only-skating.json`, the research's): red plus orange 9.8%, chroma 6.6 to 22.9,
near-black 32.2%, figure-band edges 7.8% to 42.0% (research `look.md` 9).

**The verdicts.** On the finals: hue spread passes (red plus orange 0.0% of the cast's pixels against 9.8%); vibrancy
and busyness are undecided, since the game has no picked style and no accepted screens recorded yet; coverage and
consistency pass (15 matted figures, the manifest; three hit frames are listed in pieces, each with its prop flying: the
trooper's helmet and rifle, the brute's fork, the Attendant's broom). On the screens: both parts are undecided for the
same reason. The stage gate (`pnpm yard check --stage T6 --game only-skating`) passes `art.public-paths` (96 files)
and cannot read the two band checks until the synthesis names the kept art run in the manifest.

**The cast** (17 pictures: every `char.*` and the two sheets): lead hue rose, 14.2% of all pixels, then lime 7.8% (the
brutes), magenta 3.8% (the Attendants' plum), violet 1.7% (Velvet), cyan 1.1% (Wheels); red plus orange 0.0%;
near-black 0.0% (the references 32.2%); chroma 21.6 (the references 6.6 to 22.9); strong colour 28.7%. Before the key
plate the same cast read 35.8% near-black (Velvet's coat 72%, Scuff 42%, an Attendant 50%): section 12. The rose lead
is Scuff's and also the Attendants': their dark plum measures in the rose band where the coat turns red-violet, though
by eye it is plum beside her hot pink. The Unbending and the troopers hold no strong colour at all (grey-olive and
stone grey), as conscripts and statues should.

**The screens**, by the check's own `screen.py` (outline: the CIE76 difference across each figure's edge):

| Screen | Red + orange | Near-black | Strong colour | Lead hue | Hues held | Figure band edges | Figures: outline median (weakest), share of edge under 10 |
|---|---|---|---|---|---|---|---|
| `1-holy-ground-fight.1024x768.png` | 0.0% | 0.2% | 24.2% | blue | 1.63 | 16.7% | 3: 47.7, 0.0% |
| `1-holy-ground-fight.2560x1440.png` | 0.0% | 0.0% | 22.8% | blue | 1.59 | 13.7% | 3: 51.0, 0.0% |
| `2-no-mans-land-fight.1024x768.png` | 0.0% | 0.3% | 9.1% | lime | 2.67 | 20.7% | 3: 52.7, 0.0% |
| `2-no-mans-land-fight.2560x1440.png` | 0.0% | 0.0% | 7.8% | lime | 2.71 | 14.3% | 3: 56.4, 0.1% |
| `3-the-deep-end-fight.1024x768.png` | 0.0% | 0.2% | 42.2% | azure | 1.62 | 14.7% | 3: 54.3, 0.0% |
| `3-the-deep-end-fight.2560x1440.png` | 0.0% | 0.0% | 41.0% | azure | 1.60 | 11.3% | 3: 65.6, 0.0% |
| `4-the-run.1024x768.png` | 0.0% | 0.3% | 1.9% | rose | 4.02 | 14.9% | none |
| `4-the-run.2560x1440.png` | 0.0% | 0.0% | 1.7% | rose | 3.85 | 11.6% | none |
| `5-the-home.1024x768.png` | 0.0% | 0.4% | 18.7% | blue | 1.81 | 12.8% | 3: 47.5, 0.0% |
| `5-the-home.2560x1440.png` | 0.0% | 0.0% | 17.8% | blue | 1.88 | 11.8% | 3: 50.9, 4.2% |

What they say:

- **Never orange, never black.** No screen holds red or orange; the most near-black on any is 0.4%.
- **The lead hue follows the place**: blue for Holy Ground's haze, lime for No Man's Land (the brutes are the only
  strong colour on its grey), azure under the dome. The run page is paper, led by her rose pen, and holds the most
  hues of any screen.
- **Every figure keeps its outline**: the weakest median difference is 47.5 (Wheels on the home screen at 1024 wide),
  and at most 4.2% of any figure's edge is under 10. Before the silhouette line Scuff read 23.7 with 17.6% under 10 on
  the Act 1 fight at 1024 wide, and 28.0 with 35.4% on Act 2: a small figure of thin limbs on a light grey ground. The
  silhouette's line (`screens.py`, an inker's heaviest line, laid under each fighting figure) and a larger figure on
  the narrow screen mended it (section 12).
- **Busyness.** The figure band reads 11% to 21% edges, inside the references' 7.8% to 42.0%. Most of it is the
  figures' own ink and the hand's cut-outs; the places drawn in code read 0% to 4.9% in the band.
- **Vibrancy by screen.** Holy Ground holds 23% strong colour and the dome 41%. No Man's Land holds 8%: the story's
  front is a white overcast on grey concrete, and this treatment keeps it so, so the brutes' green and her rose carry
  the whole screen. It is the plainest fight, by the story's choice; a judge who wants it louder can print its mud in
  the brutes' green second tone.

## 12. What it costs, and what the image tool did badly

**This treatment.** 35 asks of the image tool in five stages: 28 pictures kept, 7 asked again. Wall time per ask 74 s
on average (median 71 s, the longest 147 s), 49 s of it the tool itself; three at once, so about 15 minutes of the tool
for the whole treatment, plus waiting on the other drafts' batches for the lock (stage 3 waited about half an hour). On
disk: 49 MB raw, 43 MB final, 6 MB of screens. The places, the zine, the frames, the tokens and the knights' rank on
the wall cost no picture.

**The whole game, at this treatment's rate.** A pool of about 100 cards (100 card pictures), 50 to 60 relics (55),
fifteen parties at about two foes each and three poses (90), three bosses at five poses (15), Scuff's sheet and poses
(4), Velvet's sheet and poses with the ending's two tellings (5), the recurring cast's sheets and idles (Wheels, Nibs,
Tolley, Grimshaw, Gristle, Alabaster: 12), and about 20 story pictures (the intro's three, two seams of three, the
ending's five and its two tellings, three losses). About 300 asks, and about 360 with this treatment's re-ask rate of
20% (most of it the core block's first wording, mended). At 74 s each and three at once that is about two and a half
hours of the tool alone, and about 1 GB on disk raw and final. The places and the zine stay free.

**What the image tool did badly.**

- **It painted black as a mass.** Asked for black only as line, it gave Velvet a solid black coat (72% near-black),
  Scuff black leggings and hair (42%) and the Attendants a plum so dark it read as black (50%): the cast was 35.8%
  near-black, a treatment led by near-black. The cause is in the print, so the print mends it: the key plate prints
  every dark in a graphite ink at L* 21 and up (`finals.py`), as a riso's dark ink is never true black. The cast now
  reads 0.0% near-black and keeps the drawing inside its darks.
- **It drew the gods' light where nobody asked.** With the dark light described in the core block, four of the first
  six cards and both story pictures came back with a violet crack: crackling round a flare, in a crater, down a
  buttress, across the dome's sky. The core block now says the dark light is drawn only where a picture's own lines ask
  for it (`CORE` against `CORE_V1` in `jobs.py`); the five cards and the Lift were asked again with it and came back
  clean. The intro's first picture was kept with its one small crack low on the city wall: the gods wait in the city's
  dark from the first picture, as Wheels warns in the third.
- **It added hooded skeleton statues as ornament**, on three cards, one of them a skeleton seated on a throne under a
  violet crack, which is too near the setting's enthroned emperor (`grimdark-6`) and its skull ornament
  (`grimdark-37`). The core block now forbids a skull, skeleton or hooded statue as ornament; the three were asked
  again.
- **It turned a star into a pentagram.** The griptape's "rose star drawn in marker" came back a pentagram, an occult
  mark of the dark gods' kind; it was asked again as an arrow. Flares came back as eight-pointed bursts twice, which
  `chaos-27` warns of: the drawn flare is a jagged round burst, and the re-asked cards carry a small round flare.
- **It put a guard's cap on the lord**, so he read as one of his own Attendants; asked again bare-headed.
- **It kept one face.** Scuff was asked from her sheet every time, and the fringe, the plaster, the parka's patches and
  the star on her deck hold across her three poses, six cards and two panels. Velvet's idle holds his sheet's hair,
  coat, violet shine and floating board.
- **Transparent figures came back with a faint white glow** round the alpha; the matte drops it under alpha 16, and the
  silhouette's line covers what is left.

## 13. Decisions and what is open

- **The seat's direction is B, the eighties.** The research names A and B as the two candidates the owner is shown
  (`look.md` 7) and no late note assigns seats; draft-2 took B on the earlier games. Overrule: the synthesis picks.
- **The hot rose is the skaters', and the gods have ultraviolet.** The research's B gives the rose as the one spot
  colour; this draft gives it to the people who skate, so the hero leads the cast in rose, and draws the story's "dark
  light" in ultraviolet, which the story's own words suggest. Overrule: swap the two lines in the core block.
- **The key ink is graphite, not black** (the key plate), so no picture is near-black. Overrule: set `KEY_L` to 0 in
  `finals.py`, and the cast returns to 35.8% near-black.
- **The naves' violet windows are cobalt here**, so violet is the gods' alone (synthesis 5.2 gives the naves violet).
  Overrule: give the naves violet glass in `grounds.py` and accept that the gods' sign shares its hue.
- **The Unbending stand on the wall of every Act 1 fight and in the intro's first picture** (LN281, T2 referee
  finding 4), drawn from the painted knight into the place, not as a foe. Overrule: put them on the spine as a fight,
  which is T4's and A3's.
- **Faces and hands are left paper**, as a two-colour comic leaves them; this also keeps skin out of the orange band.
- **Fights stand on a spot of the place, not on the act's showpiece**: Act 3's fight is on a kept plaza, since the
  Deep End's floor is the boss's (synthesis 7.3).
- **Foes stand at their own scale**: a conscript a head over Scuff, a brute and a knight about twice her height.
- **The story pictures are panels**, read with the finals; nothing is composed into `scenes/`, which the check fails
  while the game's references hold no line for scenes.
- **Open, and the synthesis's to settle**: the four places are drawn in code and read plainer than the painted cards
  beside them; a judge who wants the places as rich as the cards can paint them as plates at one ask each. The
  brutes' green measures lime, as the tool's acid green leans yellow; the story says green.

## The packet

The blocks every request carries, word for word, in the one packet format (`yard/tools/art/packets.ts`), printed by
`python3 art-runs/yard-only-skating/style/draft-2/compose/jobs.py packet`. Stages 1 to 3 were asked with the earlier
core block (`CORE_V1` in `jobs.py`), which lacks the last clause of the dark light's sentence and the sentence on skulls;
everything asked again in stages 4 and 5 was asked with the one below.

### Core block

```
Style: an ink drawing printed in flat colour, like a page of a cheap 1980s science-fiction comic crossed with a photocopied punk skate zine: a bold, confident black brush-and-pen line of varied weight, a little rough at its ends, drawing everything grotesque, gothic and full of character. Shadow is drawn in ink, never painted: a few spotted solid blacks and a little short black hatching on the shade side of a figure, and nowhere else. Colour is printed, not painted: each part is one flat area of clear ink inside the black line, with at most one flat second tone of the same ink for its shade, no gradients, no airbrush, no soft modelling, no glow and no texture but the line. The ground of the print is cool white paper, and faces and hands are left the white of the paper, drawn in black line only, as a two-colour comic leaves them. The game's own spot ink is a hot fluorescent rose (a dayglo magenta-pink like a highlighter pen, never coral, never salmon, never red), and it belongs to the skaters. The dark gods' power is 'dark light': a jagged black crack glowing at its edges in electric ultraviolet (a deep violet, never pink, never blue), drawn only where this picture's own description asks for it, and nowhere else. The light of the world is cold and white: bare paper where a lamp or the sky falls. No orange, no red, no scarlet, no gold, no copper, no brown, no tan, no sepia and no warm light anywhere; nothing is lit by fire. No skull, skeleton or hooded statue is an ornament anywhere: the only skeletons are the lord's servants, where a picture names them.
```

### Figure closing

```
Big clear shapes: a silhouette that reads at a glance from across a room, one flat ink on each large part, black line round everything, hatching only in the shade and never over the whole figure. A figure's own inks are the ones its description names; nothing else is coloured.
```

### Card closing

```
A few large flat shapes, wide calm areas of paper and of one flat ink for the sky and the ground, and the figure big and clear in front of them; hatching only in the shade; nothing small and busy across the picture. The place takes its ink from its own ground, sky and stone, as its line says.
```

### Object closing

```
One object alone, drawn whole and centred, seen slightly from above and to the side, in black line with flat ink and a little hatching in its shade; no hands, no figure and no scenery.
```

### Frame line for sprites

```
One 2D game sprite of one full-length figure, the whole figure in frame with clear margins on every side, filling about 85% of the canvas height.
```

### Frame line for cards

```
A card picture for a grim far-future skateboarding card game, wider than it is tall (3:2). The scene:
```

### Frame line for story pictures

```
A full story picture for a grim far-future skateboarding game, wide (16:9), seen like a comic's big opening panel. The scene:
```

### Frame line for relics

```
A board part for a grim far-future skateboarding card game, an object drawn for its card. Object:
```

### Background line for sprites

```
Background: fully transparent. Only the figure, with no backdrop, floor, ground line, cast shadow, reflection, glow, smoke, dust, speed lines or motion lines.
```

### Background line for objects

```
Background: fully transparent. Only the object, with no backdrop, table, shadow, reflection, glow or smoke.
```

### Background line for model sheets

```
Background: a perfectly flat solid light grey (#C4C4C4), one uniform colour edge to edge, with nothing else in frame: no floor, ground line, cast shadow, reflection, vignette, labels, text or letters.
```

### No-text line for pictures

```
The picture fills the whole frame edge to edge: no border, no frame, no panel lines, no speech balloons, no captions, no text, no letters, no numbers, no signs with writing, no signature.
```

## Character inks

- **Scuff**: Scuff, the hero: a small, thin teenage girl skater of about fourteen, wiry and quick, always on her skateboard. Messy short black hair with a straight blunt fringe; a narrow, cheerful, stubborn face left white paper, a small sticking plaster on her chin, a few freckles; scabs on both elbows. She wears an oversized parka in the hot fluorescent rose ink, worn open with its sleeves shoved up past her elbows, patched all over with square patches of black and of white held on with big safety pins; a plain white T-shirt under it; black leggings ripped at both knees; white high-top sneakers. A grey canvas bag hangs across her back on a strap, and a fat, battered paper zine sticks out of it. Her skateboard: a battered deck painted white, its edges chipped, with a crude black ink star drawn on it, pale grey trucks and four plain white wheels.
- **Velvet**: Velvet, the dark gods' salesman: a tall, thin, elegant skater, a young unlined face left white paper with old, tired, heavy-lidded eyes and a small easy smile; long straight black hair to his shoulders. He wears a long coat of black velvet to his shins, drawn as a solid black mass whose worn shine at the elbows, shoulders and folds is picked out in flat pale violet; a white shirt open at the neck; narrow black trousers; old black sneakers. His board is old and beautifully kept: a black deck with pale grey trucks and four white wheels, and it never touches the ground: it floats a finger's width above it on a thin line of ultraviolet light.
- **Wheels**: Wheels, an old woman skater and trader: small, sharp and wiry, a lined, shrewd face left white paper, short spiky white hair, a long scarf. She wears a cyan-teal mechanic's jacket with the sleeves rolled up over strong forearms, pockets stuffed with spanners, and grey work trousers cut off at the knee. Below each knee her legs are two thin steel struts ending in a skate truck with two hot rose wheels, so she stands and rolls on four wheels like a skate. She pulls a small two-wheeled cart behind her, stacked with skateboard decks.
- **A trooper of the Levy**: A trooper of the Levy, the empire's conscript infantry: a thin, tired young conscript in a long grey-olive greatcoat far too big for him, its hem dragging, a dented round steel helmet that does not match his coat, puttees and huge boots; an empty canvas sack tied to his belt; a long plain bolt-action rifle with a long bayonet. His face is left white paper, thin and hungry, with a hopeful grin. No mask, no breathing hose, no goggles, no badge, no emblem and no skull anywhere on him; his coat and his steel are dull grey and grey-olive, never brown.
- **One of the Unbending**: One of the Unbending, the empire's armoured knights: a giant twice a man's height in tall, narrow plate armour of pale stone-grey steel, shaped like a cathedral pillar, all long vertical plates; slim sloping shoulders like a steeple's slates, with no big round shoulder plates; a tall smooth helm shaped like an upturned church bell that covers the whole head, with no eyes, no eye slit, no grille and no beak; a long plain grey surplice hanging to the knees with no badge, emblem, skull, eagle, wing, numeral or heraldry on it, and nothing on his back. He holds a long two-handed hammer whose head is a small iron church bell. He stands bolt upright and stiff, as if he cannot bend.
- **A brute of the Greedyguts**: A brute of the Greedyguts, the green brutes of No Man's Land: huge, round-bellied, twice a man's height and nearly as wide, with skin of flat acid-green ink and a darker green second tone in its shade; a small bald head sunk into huge hunched shoulders, tiny hungry eyes, and a very wide jaw like a letterbox full of square flat teeth, with no tusks; a white cook's bib tied round its neck, a few plates of pale grey scrap iron strapped to its arms with rope, grey patched trousers and bare green feet. It carries a long iron fork like a pitchfork with three prongs. No fungus, no horns, no glyphs, no checks, no paint marks, no rust and no red anywhere on it.
- **An Attendant**: An Attendant, one of the lord's servants: a tall, very thin skeleton made of polished silver metal, its skull smooth with two small round dark eyeholes and a calm, polite tilt; it wears a long museum guard's coat in a deep plum ink, buttoned to the throat with small pale lemon-yellow buttons, a plum peaked cap with a pale lemon band, and white cotton gloves. It carries a long soft broom and a folded polishing cloth. No glowing eyes, no green light, no weapons and no symbols anywhere on it; its silver is pale grey ink with bare paper for its shine.
- **Lord Alabaster**: Lord Alabaster, the collector: a very tall, very thin silver skeleton, polished pale silver-grey with bare paper for its shine, in a long dark plum frock coat with a high stiff collar, a white cravat and white cotton gloves; a small round lens on a fine chain held up to one eyehole; upright, fastidious and calm. No crown, no glowing eyes, no green light, no symbols.

## Place lines

- **city**: Holy Ground, the cathedral city: black gothic spires and buttresses and stairs a mile long of wet grey slate, iron handrails and bell towers, under a cold haze printed in flat cobalt-blue ink with a pale blue second tone; searchlight beams through the haze are bare white paper; the stone is grey ink and black line; no orange lamps
- **front**: No Man's Land, the front: trenches as deep as half-pipes and shell craters like bowls in pale grey concrete and dried grey mud, coils of wire, a wrecked tank, under a flat white overcast that is bare paper; a white flare hangs in the sky as a black ink star burst on white; the concrete is a pale grey ink and the mud a grey-green second tone; the brutes' acid green is the loudest thing in it
- **dome**: The Deep End, Lord Alabaster's dome: a painted noon sky inside the dome in one flat clear azure-blue ink, cloudless and shadowless, over sun-bleached pale concrete left as white paper with a pale grey second tone; pools, plazas and stair sets stand on grey stone plinths behind ropes of plum velvet on lemon-yellow posts
