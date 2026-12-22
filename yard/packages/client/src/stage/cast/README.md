# Making a person

Everyone who fights in Harrow is a 3D body made from his own paintings, and so is everyone who only stands by. This page is
all you need to make one. The owner's rule (2026-12-12) is that a painting never stands in for a person in a fight.

A painting is cut into parts. Each part becomes a closed, rounded solid with the painter's own pixels on its front. The
parts hang on sixteen joints, and the stage moves the joints. Every pose has a painting, so every pose has a body, and the
stage carries one into the next. You write one file, `<id>.json` here, and no code.

## The steps

Set `WORKSHOP` to the folder with the Python environment, the readings and the models (`tools/relief/person.sh` says what is
in it). Work from `packages/client`.

1. **Draft.** `tools/relief/person.sh draft goon` cuts every pose by itself into `src/stage/cast/goon.json`. It finds the
   head, both arms and, in `idle`, both legs. It does not find what he holds or a coat hung over his shoulders.
2. **Look at the cuts.** `tools/relief/person.sh cuts goon` puts every pose on one sheet, `/tmp/cuts/_all.png`: the painting,
   and beside it the parts in colour with the joints drawn on. What has no colour is `body`. The grid is in the painting's
   pixels, which are the numbers the file uses.
3. **Mend the file.** Usually this is a sleeve cut short, a leg with a bite in it, a weapon to add, or the order of the parts.
   Look at the cuts again. A cut takes seconds and a bake takes ten, so get the cuts right first.
4. **Bake.** `tools/relief/person.sh bake goon` writes `public/bodies/char.goon.<pose>.bin` and `.webp`. The build finds
   them; there is no list to add him to.
5. **Draw his sheets.** `node packages/client/scripts/person-sheet.ts <out folder> goon`, from `yard/`, after one
   `pnpm client:build --game four-dollars`:
   - `goon.png`: his paintings, and under them his body in the same moments. They should look like the same picture.
   - `film-goon.png`: a stride of his walk, then every change of pose frame by frame. This is where faults show.
   - `turn-goon.png`: him turned as far as the fight ever turns him.
6. **Look at him in a fight**, once, then land. `node packages/client/scripts/person-fight.ts <out folder> goon`, from `yard/`
   after a build, finds the first case he fights in and photographs him there at rest and as his blow lands. One look and one mend for each person; then the next.

Someone who only stands by has one painting, `person.<id>`. Name him so in every command (`person.sh draft person.tuesday`);
his file is `tuesday.json` with the one pose `stands`, and he has one sheet. He needs no legs cut.

## The file

```json
{
  "idle": {
    "parts": {
      "armA": {"in": [[121, 219], [151, 318]], "out": [[175, 260]], "near": 55},
      "head": {"in": [[246, 93]], "out": [[188, 167]]},
      "body": {},
      "coatA": {"in": [[230, 300]], "out": [[320, 300]]}
    },
    "joints": {"hip": [142, 368], "chest": [175, 260], "neck": [208, 153], "crown": [257, 19],
               "A": [[122, 162], [120, 287], [196, 365], [280, 384]], "B": [[255, 171], [266, 280], [290, 340], [366, 364]]}
  }
}
```

**Parts**, front to back. The order matters: a pixel belongs to the first part that claims it, and each part runs on hidden
under the ones before it. What comes after `body` hangs behind him.

| Part | What it is |
| --- | --- |
| `head` | Hat and hair with it, down to the collar |
| `armA`, `armB` | A whole arm with its hand. `A` is the arm on the left of a man who faces you, `B` the other |
| `handA`, `handB` | Only the hand, where the arm is hidden or lies too close on him to cut |
| `propA`, `propB` | What that hand holds. It never bends |
| `coatA`, `coatB` | Halves of a coat that hangs loose from the shoulders |
| `legA`, `legB` | In `idle` only: he walks in no other pose |
| `body` | `{}`: what is left. `polys` here outline what stays his though a limb closes round it (a jacket's flap under his hand) |

**How a part is cut.** Use whichever is quickest:

| Key | What it does |
| --- | --- |
| `in`, `out` | Clicks on the part, and clicks on what is not the part |
| `more` | A list of further `{in, out, within}` pieces to add (a hand the first clicks missed) |
| `within` | An outline: this piece counts only inside it. The cure for a sleeve that takes the coat with it |
| `polys` | Outlines drawn by hand and added whole. The cure for a sleeve or leg that comes out short |
| `snap` | `true` moves the edge of hand-drawn `polys` onto the painted edge beside it, as a clicked cut's edge is |
| `near` | How far from the limb's line of joints it may reach, in pixels. It trims `polys` too, so raise it for a wide leg |

**Joints.** `A` and `B` are shoulder, elbow, wrist, fingertips. `legA` and `legB` are hip, knee, ankle. `coatA` and `coatB`
are where that half hangs from. Naming a part here hangs it whole on another joint: `"propB": "chest"` is a book under his
arm, and `"propB": "root"` is a thing standing on the floor beside him, which keeps still (Old Tuesday's barrel).

**For the whole pose**, when needed:

- `"holds": "A"` names the hand with the weapon, or the fist that strikes. A blow then comes out of where the weapon was.
- `"clasp": true` says both hands hold one thing.
- `"strike": {"wound": …, "past": …}` is a blow of his own, where the common one does not suit (types in `../body.ts`).

## What makes a body good, and what made one fail

- **Cut a sleeve at its own edge.** If the cut takes coat from below the hand, that coat swings off with the arm and leaves a
  hole. Use `within`, along the sleeve (the detective in `lips` and `hurt`).
- **Take a sleeve all the way to the shoulder's seam.** Half a sleeve bends in the middle of the cloth. Use `polys` (the Goon).
- **Legs meet at the crotch.** Any trouser left on `body` stays behind as a wedge or a thread when he walks. Give one leg a
  `polys` across the gap; the other leg, named first, keeps its own (Big Sal, the Goon).
- **Clicks on a robe take the whole robe.** Click the hand, and hold the sleeve with `within` (the chorister).
- **Put a thing he holds before the arm that holds it.** Behind it, the stick breaks off at the hand (Vail's baton).
- **A thing in both hands needs `clasp`**, or it leaves one of them on the way home (the chorister's book).
- **Name `body` before the legs under a coat or a gown.** They then go on up behind the cloth, and the cloth goes with them as
  he walks (the Runner, the Nightbird, the Yard Bull). Of legs in trousers up to a short jacket, the same (the Mugger).
- **Cut hands and hems along the painted line**, on a crop at three or four times the size. A few pixels of jacket in a leg's
  cut make a ragged hem.
- **A strap, a satchel, a sack hangs on him, not on a hand**: `"propB": "chest"` (the Runner), or `coatB` with its joint where
  it is slung (the Ragpicker's sack).
- **Everyone strikes in his own way.** Give each blow a `strike` of its own: the Mugger brings his pipe down with his whole
  back, the Pickpocket's fingers go in and close, the Yard Bull's lantern swings on after his arm.
- **Do not cut what never moves.** A hidden arm, or arms folded over each other (the Bouncer), stay with him.
- A frame or two of plain cloth in the middle of a fast change is fine. At rest and at the end of a blow it is not.

The tool does the rest: the backs, the cloth hidden under a limb, planted feet, the shadow. If one fault turns up on several
people, mend `tools/relief/bodies.py` and rebake everyone it touches; do not work round it in each file.

## Who is done, and the order for the rest

Done: `augie`, `big_sal`, `ragman`, `vail`, `chorister`, `goon`, and of those who stand by, `tuesday` and `dot_cage`.

Each list starts with whoever a player meets first or most often. Take a list from the top and land every few people. The
last line of each is those who only stand by.

1. **The first fights.** `debtor_yard_man_1`, `debtor_yard_man_2`, `debtor_yard_man_3`, `pickpocket`, `mugger`,
   `jungle_buzzard`, `mack`, `yard_bull`, `runner`, `debtor_june`, `debtor_stanley`, `debtor_haller`, `debtor_leon`.
   Then `dot`, `landlady`, `desk_sergeant`, `june`, `drifter`, `brakeman`, `sorkin`, `lottie`, `bridget`, `dot_vault`, `dot_loft`.
2. **The rest of Act 1, and the street of Act 2.** `ragpicker`, `nightbird`, `debtor`, `sewer_rat`, `professor`, `butler`,
   `peacoat`, `torpedo`, `precinct_dick`, `flatfoot`, `bouncer`, `bootlegger`.
   Then `driver`, `rosa`, `inspector`, `coffee_wagon`, `old_miner`.
3. **Act 2.** `sandhog`, `picket_captain`, `bookkeeper`, `deep_shift`, `pale_crawler`, `pale_crawler_act2`, `hale`, `gus`,
   `diver`, `coyle`, `benny`, `benny_lusk`, `dunne`.
   Then `nell`, `strand`, `company_guard`, `trapped_sandhog`, `dunne`, `chairman_seated`, `dot_clerk`, `strikers`, `men_in_the_forms`.
4. **Act 3.** `usher`, `guest_from_below`, `lamplighter`, `masked_guest`, `hollow_man`, `penhallow`, `mayor_hale`, `ashworth`,
   `ashworths_reflection`, `hales_shadow`, `graves`.
   Then `forty_first`, `ashworth_lectern`, `hale_crepe`, `dot_ledgers`, `foreman`, `black_candle`, `laundry_driver`, `marked_man`.

A person painted both ways (`dunne`, `hale`, `ashworth`) keeps both in one file: the fighting poses by name, and `stands`.
The `person.` paintings not named here belong to nobody a fight stands today; leave them to last.
