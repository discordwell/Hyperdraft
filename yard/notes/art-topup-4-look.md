# Art top-up 4: an independent look (2026-12-07)

Task: look again at the 76 pictures top-up 4 delivered (qa/B/topup4.json), generate nothing, change nothing but this
file. Set: `art-runs/yard-noir/final/B` (528 files).

Method. Every delivered picture was opened with Read, from final/B. Each new pose was laid over its character's idle
on the character's canvas, with the manifest's baseline and anchor drawn in, and each matte was put on a band colour.
Figures were stood on their plates at game scale from the manifest's stage (feet at 0.82, canvas scaled by plate
height / spritePxPerUnit). Item 1's contact frames were set against Augie's hurt pose. Cards were laid at hand size
(138 px) in rows by archetype. Districts were set beside their frozen-hub versions, with hub-station figures stood on
them (`stations` in content-noir's city: feet 0.82, height 0.38). The trunk's measure.py (read-only) gave band edges and
face likeness. All of that went to a scratch folder and was not kept.

## The art check (the trunk's tool, read-only)

`pnpm yard art check --game four-dollars`, run from the yard-trunk worktree with `YARD_ART_RUNS` pointing at this
worktree's `art-runs/yard-noir`. Verdict: **FAIL** (2 parts).

- hue spread: red plus orange 25.3% of the cast's pixels, against the references' 34.2% (40 pulp detective covers,
  1928-36): pass. Dominant hue orange (18.2%); bands over 1%: red 7.1, orange 18.2, azure 3.1, magenta 1.4, rose 3.4.
- vibrancy: chroma 20.5 (references 15.2 to 39.7), strong colour 35.4% (floor 33.1%): pass.
- busyness: the busiest plate's band 10.4% (bg.district.crown_hill), against the accepted screens' 6.6%; 1 of 51 over:
  **fail**.
- coverage: 341 keys (40 enemies, 26 people, 112 cards, 56 relics, 99 places, 8 panels); 1 without a picture of its
  own: **fail**. `enemy/benny_lusk`: shown with `char.benny.idle`, another's painting.
- consistency: 217 figures, 0 faults: pass (14 in several pieces, listed; the new ones are the Debtor's, the Runner's
  and the Shadow's hits and the Peacoat's fall, each throwing something off the body or with a cap on the floor).
- weather: rain in 5 of 51 places (9.8%): the Narrows district and four Act 1 case plates.
- likeness: 110 faces, 5969 pairs of different people; 6 listed at or over the same-person median (0.647):
  debtor_june/person june 0.831, bust june/debtor_june 0.791, person/dot and person/dot_league 0.710, bust
  ostrow/person inspector 0.684, bust leon/debtor_leon 0.679, bust bridget/bust rosa 0.670. Only the Dot pair touches
  this run: it is one person (dot_league retires in story v2). None of the new figures (Runner, Debtor, Nell, the
  sandhogs, the strikers, the laundry driver) is listed against anyone.

Band edge share per district (measure.py, rows 430 to 880 of 1080), frozen-hub to now: Flats 2.9 to 3.6, Narrows 1.2
to 2.9, Lantern Row 0.9 to 1.5, the Cut 1.9 to 2.4, **Crown Hill 2.0 to 10.4**. Down Number Nine 0.7.

Face likeness of new pictures against the same person's others (the check's bar is 0.647): bust/person Nell 0.875,
char/person Dunne 0.849, bust/person Dot 0.715, bust Benny/char Benny 0.885. Ashworth's idle against person.ashworth
reads 0.145 (hat on against bare head, so the face box differs); by eye they are one man.

## Failures, worst first

1. **bg/district/crown_hill fails busyness and the hub's calm strip.** Band edge share 10.4%, over the accepted 6.6%
   and five times its old 2.0%; every other plate in the set is at 6.5% or under. The repaint fills 0.44 to 0.82, the
   band where the hub's station figures stand, with railings drawn bar by bar, gate piers and a wrought gate, the
   club's rusticated ground floor and a pair of lit bronze-ochre doors. It puts a balustrade of single balusters at
   0.74 to 0.82, inside the 0.70 to 0.88 strip the ask (art-hub-asks §1) wants calm and evenly lit. Stood at the
   stations, six figures sit on bars and balusters. The ask named only "the plaza's paving and the balustrade". Brief
   change: keep the top to 0.44 as it is. Below the buildings' feet, paint one long plain dressed-stone garden wall in
   the band's plum, unlit, in a few broad strokes, with no railings, gates, steps or doors in 0.40 to 0.82. Paint the
   plaza's flagstones from 0.82 to the bottom edge. Put the balustrade low, from 0.90 to the bottom edge, as a few broad
   shapes, or leave it out. Gate: band edge share under 6.6%, about 3% like the other districts.

2. **enemy/benny_lusk has no picture named for its own id (coverage fails).** No painting is needed. `char.benny.*` is
   Benny Lusk himself, painted from bust.benny (likeness 0.885). The art tool names the figure for the person id
   (`benny`), not the enemy id (`benny_lusk`), so the check reads it as another's painting. Row change, not brief: give
   the figure the enemy's name, so the finals write `char.benny_lusk.{idle,attack,hit,contact}` (the same pixels; keep
   `char.benny.*` beside them until the client's ART_OF benny_lusk -> benny goes). The person `benny` keeps bust.benny
   as its own. This run's `char/benny/contact` needs the same name, or the client's benny_lusk never finds it.

3. **The contact frames land low: the Yard Bull worst, then the Sandhog and Benny.** Each brief put the weapon's end
   "at the height of a man's shoulder" (the Sandhog's "a man's chest"). The motion study puts the impact mark at 55%
   and 70% of the victim's height. The leading end of each contact, as a share of that character's idle height above
   the baseline: Yard Bull 35% (his thigh), Sandhog 43%, Benny 44%, Picket Captain 47%, Deep Shift 47%, Flatfoot 50%,
   Hale 57%, Bootlegger 68% (his empty hand). Against Augie's hurt pose, the club and the pick strike his thigh and the
   flash would show at his chest.
   - `char/yard_bull/contact`: the club out low at hip height, barely past his coat. Brief change: "the club's end level
     with his own chest, at the other man's chin, his arm straight out ahead at shoulder height".
   - `char/benny/contact`: the revolver gripped normally at hip height, its muzzle pointing forward and down, so it
     reads as aiming at a leg, not a pistol-whip. Brief change: "the revolver held flat in his fist like a club, its
     butt foremost and striking at the height of the other man's jaw, its muzzle pointing back past his own wrist and
     at no one".
   - `char/sandhog/contact`: the pick's point at hip height, not chest. Brief change: "the point struck home at the
     height of the other man's chest, the handle near level".
   - Gate for every contact: the weapon's end at 55% or more of the idle's height above the baseline. The Captain,
     Flatfoot and Deep Shift (47 to 50%) read as blows in place and can stay.

4. **panel/a2.home: Dot looks away from the man.** The beat is "looking back over her shoulder at the man below". She
   stands at the right of the door glaring off to screen-right, out of the picture, so the panel reads as a cold
   shoulder. The painter saw this and passed it. Brief change: "her head turned back toward screen-left and down to the
   man on the step, her eyes on him", and put her at the left of the doorway, nearer him than her mother.

5. **panel/a1.hill: the missing reflection does not read.** Ashworth stands beside the mirror facing the wall, not
   before it, so the glass would not hold his reflection anyway, and "the man himself is not reflected" is lost. Brief
   change: "stands close in front of the middle of the mirror, his back to us, his shoulders across its lower half;
   the glass where his reflection should be shows only the long dark corridor and the small burning book".

6. **panel/a3.carbon: the hand is not plainly a young woman's.** It is a long adult hand with whole, shaped nails, not
   "a young woman's small hand with bitten nails". The painter saw this and passed it. Brief change: "a small, thin
   young woman's hand, its nails bitten short, the cuff of a grey tweed sleeve at the wrist", which also ties it to
   Dot's one coat.

7. **bg/case/down_number_nine: the chalked doors are missing.** The brief marks each timber with "a small chalked
   door"; none can be seen at any size, and the chalked door is the story's sign (the laundry driver's palms,
   piece.chalk). Brief change: "on the lit face of each upright post, above 38% of the height, a chalked door as big as
   a hand: a plain pale yellow rectangle with a small stick figure in it". The hard band edge at 0.41 is the set's way
   on every case plate (Sluice Gate Nine, Section Four, Under Crown Hill), so it is not a fault here.

## Weak spots, passed

- `char/debtor/*`: the mulberry cardigan is in the Ledger Cage's plum band's family, ΔE about 14 (cardigan L* 23 against
  band L* 13). He reads by his grey trousers, face and tag. If he stands on plum plates often, a cardigan clear of plum,
  such as a faded slate blue or bottle green, would read better.
- `panel/a3.clerk`: the young woman's sleeve is mauve, not her grey tweed. The brief named no sleeve, so the brief is
  met; the fix in 6 would serve here too.
- `char/hales_shadow/*`: a pale waistcoat, shirt front and white tie show besides the sash and carnation the brief
  names. They help it read as Hale on the Act 3 plum band, so keep them. On Under Crown Hill it reads by being darker
  than the band and by Hale's tailcoat outline.
- `bg/district/flats`: under the arch, the middle third from 0.50 to 0.82 is still a near-flat dark wall with two
  lean-tos. The sky ends on a ruler-straight line at 0.50, the old seam, now read as a wall top. The stoops, the cellar
  door and the cobbles below fix most of the ask.
- `bg/district/narrows`: the rain is painted in, so the hub's Narrows rains in every act. The ask asked for it ("it rains
  there in Act 1"). Packet B's prose still says no district plate rains and that 4 of 27 plates rain; it is now 5 of 51.
- `bg/district/cut` is 1671 px wide; the other four and its old file are 1672.
- Not part of this run's items: the finals re-rendered the four door-glass visitors (`office.glass.*`). final/B now holds
  the raised, frosted versions; B-frozen-hub keeps the small sharp ones. That matches art-hub's notes ("frosted by
  hub.py into the measured pane"), but the hub's owner should know that final/B changed.

## Passed, by item

Every matte: real alpha, one body (pieces only where something is thrown or fallen), no white fringe, and no raw matte
touching its canvas edge, so nothing is cropped. Every figure faces as its manifest entry says: enemies left, Augie
right, old_sandhog right, Dot and Nell right, the rest of the people left. No ink outline, no frame, no writing: the
banknotes, the watch face, the notices, the poster, the carbon and the ledgers are blank or marks only. Every light is
white or cream; the flames (a1.lighter, the drums, the candle) are white and pale lemon.

- **Item 1** (12 with the Deep Shift's contact). Each is the same person as its idle: face, clothes, prop and colours.
  Feet sit on the baseline (bottoms within 1 px), and head size matches the idle on the overlay. Augie's guard (forearms
  up by the brim) and stagger (one knee, hand flat) read at game size. Big Sal's fall (on his knees, camel coat behind,
  hat down) and the Peacoat's (one knee, fist down, cap fallen) pass. Hale's gavel at the end of its swing, the
  Flatfoot's nightstick, the Captain's board, the Bootlegger's empty hand and the Deep Shift's pick pass, with the low
  ones noted in failure 3.
- **Item 2** (13). The Runner: a wine patched coat, rope belt, satchel of slips, bare-headed. He is the same man in his
  three poses and plainly not the Pickpocket (jade coat, cap, scarf); in Sorkin's back room he stands out on the bottle
  green band. The Debtor: grey beard, black cap, mulberry cardigan, pockets out, tag. He is one man in three poses, unlike
  the seven yard-man and named debtor figures and the Mugger. Hale's Shadow: five poses, Hale's stretched outline in
  plum-black, the wine sash, the white carnation, one shape throughout. The old sandhog: the old miner's face, tin cup
  over the drum, coffee pot, facing right. The trapped sandhog: pinned under the beam in the plate's own lemon clay, head
  to screen-left, spanner on the air line; on Section Four it sits at the floor of the fall.
- **Item 3** (6). Each shows its brief and reads at 138 px beside its archetype's cards: Airtight Case (the file in a
  vise, cobalt), Dead to Rights (burglar, beam, safe, plum), Method (the four large, violet), On the Payroll (paymaster,
  brass bars, sealed envelopes, emerald), Rub Salt In (salt into the shot glass, rose), Throw the Book (the green book
  to the head, fedora flying, lemon chrome yellow).
- **Item 4** (5). Every top is kept as it was. No people, and the street level is painted to the bottom edge. Lantern
  Row (shopfronts, barber's pole, setts), the Cut (shores, ladder, plank walk) and the Narrows (bollards, rope, the side
  door, wet planks) keep a calm floor strip. The Flats' cellar door stands where it stood. Crown Hill fails (1).
- **Item 5** (41). Dot's one look matches her bust (0.715) in the grey tweed, green jumper, grey skirt, strap shoes and
  tin. The doorstep changes only her coat; the lamp-gold tie is right, since it plays at the ending. a1.book, a1.pages,
  a1.lighter, a2.office, a2.pithead, a2.under, a2.dawn, a2.dawn_walt (one moment with a2.dawn, Nell holding the ink-black
  hand), a3.office (the tie lamp gold), a3.clerk (hands only), a3.road, mirror_open, end.windows (adults only) and
  end.court pass. The Deep Shift (4 poses) and the Diver (3, no face, hose) are each one figure throughout, and both read
  on Down Number Nine's sea-green band. Ashworth's attack2 (the glass up, reciting) and defeat (kneeling, coat off one
  shoulder, silver oval, dust at the cuffs, homburg down) pass. bust.nell and person.nell are one face (0.875). The
  strikers are four men, arms linked, soaked to the chest. The old miner is the old sandhog's man facing left; the
  laundry driver has a chalked door on each palm; Ashworth at the ball and Dunne at the rally are each his figure's
  man. The five pieces are each one object in Act 3's pastels with no lettering.

## Count

76 delivered. 68 pass and 8 fail by eye: crown_hill, the Yard Bull's, the Sandhog's and Benny's contacts, a2.home,
a1.hill, a3.carbon and down_number_nine. The set's check fails on 2 parts: Crown Hill's busyness, and Benny Lusk's
coverage, which needs a file name, not a painting.
