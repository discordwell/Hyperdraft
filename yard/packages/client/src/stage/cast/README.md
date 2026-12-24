# Making a person

Everyone who fights in Harrow is a 3D body made from his own paintings, and so is everyone who only stands by. This page is
all you need to make one. The owner's rule (2026-12-12) is that a painting never stands in for a person in a fight.

A painting is cut into parts. Each part becomes a closed, rounded solid with the painter's own pixels on its front. The
parts hang on sixteen joints, and the stage moves the joints. Every painting is a body, and the stage carries one into the
next. A blow, a flinch or a fall that has no painting is made of the body he stands in (*One painting*, below). You write
one file, `<id>.json` here, and no code.

## The steps

Set `WORKSHOP` to the folder with the Python environment, the readings and the models (`tools/relief/person.sh` says what is
in it). Work from `packages/client`.

0. **Read**, for a painting that is new: `tools/relief/person.sh read char.goon.idle` finds how deep it is.
1. **Draft.** `tools/relief/person.sh draft goon` cuts every pose by itself into `src/stage/cast/goon.json`. It finds the
   head, both arms and, in `idle`, both legs. It does not find what he holds or a coat hung over his shoulders.
2. **Look at the cuts.** `tools/relief/person.sh cuts goon` puts every pose on one sheet, `/tmp/cuts/_all.png`: the painting,
   and beside it the parts in colour with the joints drawn on. What has no colour is `body`. The grid is in the painting's
   pixels, which are the numbers the file uses.
3. **Mend the file.** Usually this is a sleeve cut short, a leg with a bite in it, a weapon to add, or the order of the parts.
   Look at the cuts again. The first cut of a painting takes a minute, and every later one takes seconds: what the model sees
   in it is kept in `WORKSHOP/seen`. So get the cuts right before you bake.
4. **Bake.** `tools/relief/person.sh bake goon` writes `public/bodies/char.goon.<pose>.bin` and `.webp`. The build finds
   them; there is no list to add him to.
5. **Draw his sheets.** `node packages/client/scripts/person-sheet.ts <out folder> goon`, from `yard/`, after one
   `pnpm client:build --game four-dollars`:
   - `goon.png`: his paintings, and under them his body in the same moments. They should look like the same picture.
   - `film-goon.png`: a stride of his walk, then every change of pose frame by frame. This is where faults show.
   - `turn-goon.png`: him turned as far as the fight ever turns him.
6. **Look at him in a fight**, once, then land. `node packages/client/scripts/person-fight.ts <out folder> goon`, from `yard/`
   after a build, finds the first case he fights in (or stands by in, for `person.<id>`) and photographs him there at rest;
   with `BLOW=yes` also as his blow lands, which takes minutes. One look and one mend for each person; then the next.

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
| `pack` | What he carries on his back and what trails from it (Penhallow's desk, the diver's hose). Name it after `body` |
| `body` | What is left. Usually `{}`; it may take `in` and `unlike`, below, and `polys` to outline what stays his though a limb closes round it (a jacket's flap under his hand) |

**How a part is cut.** Use whichever is quickest:

| Key | What it does |
| --- | --- |
| `in`, `out` | Clicks on the part, and clicks on what is not the part |
| `more` | A list of further `{in, out, within}` pieces to add (a hand the first clicks missed) |
| `within` | An outline: this piece counts only inside it. The cure for a sleeve that takes the coat with it |
| `polys` | Outlines drawn by hand and added whole. The cure for a sleeve or leg that comes out short |
| `snap` | `true` moves the edge of hand-drawn `polys` onto the painted edge beside it, as a clicked cut's edge is |
| `under` | Outlines where the part goes on hidden behind what lies over it, for the rare one that the tool ends too soon (a coat's edge behind a hand, Ashworth in `idle`). `body` takes this key too |
| `near` | How far from the limb's line of joints it may reach, in pixels. It trims `polys` too, so raise it for a wide leg |
| `unlike` | Outlines whose pixels the hidden cloth is not made from: a belt, a strap, a corselet that would smear down a leg |
| `only` | `true`: the part goes on hidden where its `under` is drawn and nowhere else. A thing in the hand (`propA`, `propB`) then also keeps one straight line, leaning back from the hand behind what lies over it: a mallet across his shoulders swings out unbent. The third joint of that arm is then the middle of the fist |

With `"in": []` and `polys`, a part is what you draw and nothing else: the cure for a thin pole, or a sleeve the clicks never
find. `"body": {"in": [[x, y]]}` keeps the small loose piece under each click on him (a coat's tail between his legs, a collar
beside his arm), where it would else go with the nearest limb.

**Joints.** `A` and `B` are shoulder, elbow, wrist, fingertips. `legA` and `legB` are hip, knee, ankle. `coatA` and `coatB`
are where that half hangs from. Naming a part here hangs it whole on another joint: `"propB": "chest"` is a book under his
arm, and `"propB": "root"` is a thing standing on the floor beside him, which keeps still (Old Tuesday's barrel).

**For the whole pose**, when needed:

- `"holds": "A"` names the hand with the weapon, or the fist that strikes. A blow then comes out of where the weapon was.
- `"clasp": true` says both hands hold one thing. The hand in `holds` moves it, and the other stays where it is painted on it.
  A man who has it on his shoulder in one hand has no `clasp` in that pose (the sandhog in `idle`).
- `"strike": {"wound": …, "past": …}` is a blow of his own, where the common one does not suit (types in `../body.ts`).

## One painting

Who has only been painted standing fights all the same: his standing body strikes, flinches and falls by its joints. Beside
`joints`, in `idle`:

```json
"acts": {
  "attack": {
    "wound": {"chest": {"z": -0.06, "y": 0.14}, "upB": {"z": 2.3}, "loB": {"z": 0.5}},
    "lands": {"hips": {"across": -30, "up": -6}, "chest": {"z": 0.22, "y": -0.16}, "upB": {"z": 4.2, "y": 0.4}, "loB": {"z": 1.0}},
    "past": {"chest": {"z": 0.05}, "upB": {"z": 0.2}}
  }
}
```

- `wound` is how he is drawn back while he winds up, `lands` how he stands as the blow lands, `past` how much further he
  goes before he settles. Each is turns from the painting, in radians: `z` positive turns to the screen's left (against the
  clock), `y` brings a side of him forward, and `across` and `up` are pixels of the painting.
- The poses are the fight's: `attack` (a boss has `attack1` and `attack2`; with one of them written, both are that), `hit`,
  `defeat`. Anyone's flinch is there already, so write `hit` only where it does not suit him. How he falls and lies is found
  from his own body (`lying.ts`): write `defeat` only for one who does not lie down (a dog on her feet, a man in his car).
- **An arm that hangs goes over his head** to strike: `z` of 4.2 to 4.5 on `upA` or `upB`, never the short way through his
  coat, and a `y` of about 0.4 so that it passes in front of him. It comes home the short way by itself.
- **An arm half behind his side is a strip of cloth**, and raised it is a string. Name it after `body`, cut at the edge you see,
  and give it an `under` as wide as a sleeve is (Royce).
- Any other pose of the fight that has no painting is his standing body's too once it is written here (the detective's `guard`,
  `lens` or `lips` in his diving dress, `augie_diver`). `takes` is how many seconds he needs to get there, where a blow's 0.07
  is too quick for him.
- `move` is for one who strikes nobody, and is what he does on his turn: he goes between `wound` and `lands`, `beats` times a
  second (the bandsman claps, the well-wisher waves his flag).
- After a change to `acts`, `tools/relief/person.sh acts goon` writes it into the baked body at once. His film shows each act.
- What the detective has in his hand is no part of a body: `tools/relief/things.py` makes each thing by itself, cut from its
  card's painting or drawn there, with its grip at nought (`things.json`), and `stage/things.ts` puts it into the hand of the
  body he stands in and says how he carries it, draws it back and brings it down.
- When a blow of his is painted later, cut and bake it like any other: a painting comes before an act of the same name.
  How he is drawn back for it stays the act's `wound`. With no `acts` of his own his fist goes back from where it is painted
  (`../body.ts` `cocked`), so write one only where that does not suit him (the bookkeeper, whose ledger hides his chest).
  One who strikes nobody shows his painted `attack` as his `move`. A blow painted drawn back strikes by `past`: his arm swings
  from the painting out to where it lands (Royce). Give `body` an `under` over the whole breadth such an arm covers.

## The second of a trade

A trade that comes back in a fight can be painted as several people: `ragpicker_2` beside `ragpicker`. `mates` in
`src/assets/acts/act1.ts` to `act3.ts` names them by the first one's painting. From the day `char.<name>.idle` has a body he is
the next of his trade to come in, where he waits, where he fights, on the door's sign and on the wiki's page; before that nobody
sees him. Make him like anybody else. Begin with the first one's cuts: he holds the same things in the same hands. Where a fight
has more of the trade than there are people, he comes round again and needs a coat of his own in `../coats.ts`
(`test/stage/next-man.test.ts` names whom it misses).

## One painted beaten

He goes down on the legs of his standing body and ends in his `defeat` painting. That entry then says where the two meet:

```json
"falls": {"feet": [[399, 803], [521, 861]], "knees": "back", "floor": 896}
```

`feet` are his ankles there, `legA`'s first; `[]` where a gown hides them. `knees` is `"back"` where they are bent away from
whom he faces. `floor` is the height he himself lies at, where something painted before him lies lower. `person.sh acts` writes
it into the baked body.

## One who is no living man

Everybody breathes and shifts his weight of himself. What frightens does not: it has one idea of its own, small and slow, and
is still but for that. Three keys say what moves on such a one at rest, in every pose of his (`person.sh acts` writes them into
the baked body, so they are tried in seconds):

| Key | What it does |
| --- | --- |
| `rest` | `[]`: he is dead still (the mannequins). Or moves he goes over into and back by turns: every `every` seconds, `at` seconds in, `takes` seconds for it all, `to` a pose (the crawler's hand feels the floor ahead) |
| `stirs` | Up to four strands of cloth or hair that drift with no wind: from where it hangs (`from`) to its free end (`to`), as far as `wide` from that line, `sway` pixels to each side in `every` seconds (the Dead Man's coat) |
| `runs` | Up to four boxes (left, top, right, bottom) whose paint runs down him, `falls` pixels in `every` seconds; `hangs` lets its lower end hang lower by turns, and `light` lets only paint brighter than that run: the water and not the shirt (the drowned miner; Hale's unfinished legs) |

In `acts`, a `hit` with `"rocks": true` tips him over about his feet and back in one piece, less each time. How such a one gets
about, how far a blow moves him and whether he goes down through the floor is in `../manner.ts`, by his id.

## What makes a body good, and what made one fail

- **Cut a sleeve at its own edge.** If the cut takes coat from below the hand, that coat swings off with the arm and leaves a
  hole. Use `within`, along the sleeve (the detective in `lips` and `hurt`).
- **Take a sleeve all the way to the shoulder's seam.** Half a sleeve bends in the middle of the cloth. Use `polys` (the Goon).
- **Legs meet at the crotch.** Any trouser left on `body` stays behind as a wedge or a thread when he walks. Give one leg a
  `polys` across the gap; the other leg, named first, keeps its own (Big Sal, the Goon).
- **A jacket hangs over the legs.** Put `body` before `legA` and `legB` in the file, draw each leg from the jacket's hem down
  with `polys`, and set the hip joint well up under the jacket. The leg then runs on up behind it. The tool gives him a seat
  behind the tops of his legs, so a stride opens nothing at the hips.
- **Outlines by hand are quickest where cloth lies on cloth.** Look at the painting at three times its size with a grid over
  it, and give the whole arm as one `polys`; what lies outside him is cut away for you. Keep the clicks for an open hand.
- **A coat that hangs open over its own lining goes after the legs** (Augie): the lining then runs on behind them. With `body`
  before them his stride opens a hole at the crotch.
- **A bag is cut without its handle.** Give the handle to the hand that holds it: the tool fills a bag out behind the fingers,
  and with the handle on it fills the air as well (June).
- **Raised fists need `clasp` too**, in `idle`: an arm folded on itself does not unfold well on the way home (Stanley).
- **Clicks on a robe take the whole robe.** Click the hand, and hold the sleeve with `within` (the chorister).
- **Put a thing he holds before the arm that holds it.** Behind it, the stick breaks off at the hand (Vail's baton). A long
  pole goes on straight behind the hands by itself (the lamplighter).
- **Put an arm that hangs in front of a leg before that leg.** Else the leg takes the hand.
- **In an open gown the near leg goes before `body` and the other after it.** The near one stands in front of the gown's
  inside, and the gown's front hangs over the other. Draw each trouser just inside its own edge, or it takes a dark thread of
  the gown along (the Professor).
- **A fist held up beside his own shoulder is two pieces**: `handA` is the forearm with its fist, hung on the elbow
  (`"joints": {"handA": "loA"}`), and `armA` is what is above it, with an `under` round the elbow. In one piece the skin
  between forearm and shoulder stretches like a wing when he strikes (Little Pat, Roy Dolan, Halfhand Rusk).
- **A forearm that comes out from under a bib or a cape** is one `armA`, hung whole on the elbow (`"joints": {"armA": "loA"}`), after
  `body`, with an `under` behind the cloth. Turn only `loA`: his upper arm is not painted, and a sleeve that leaves the cloth floats
  beside him (Bishop Carrow). A side with no `armA` or `armB` at all keeps still, whatever `acts` says.
- **A club in a fist close by its own elbow** turns only when it hangs whole on the hand: `"handB": "handB"` (Perley Hoyt).
- **A gun's hand is `handA`, then the gun, then `armA`.** The fingers stay in front of it and the sleeve goes on behind it (the
  Torpedo).
- **A long coat walks with him** when both legs are cut, however little of them shows: each side of the skirt goes with its
  own leg (the usher, Hale).
- **One who lies or crawls bends along his spine.** Put `hip` and `chest` where they are in the painting, and the tool sees
  that he lies (the pale crawler).
- **A hand that shows only under a chin goes with the head**: `"armA": "head"` among the joints. Alone, it floats when the
  head lifts.
- **Name `body` before the legs under a coat or a gown.** They then go on up behind the cloth, and the cloth goes with them as
  he walks (the Runner, the Nightbird, the Yard Bull). Of legs in trousers up to a short jacket, the same (the Mugger).
- **Cut hands and hems along the painted line**, on a crop at three or four times the size. A few pixels of jacket in a leg's
  cut make a ragged hem.
- **A strap, a satchel, a sack hangs on him, not on a hand**: `"propB": "chest"` (the Runner), or `coatB` with its joint where
  it is slung (the Ragpicker's sack). What hangs on a coat's half holds nobody up as he lies:
  a hose or a sack that hung on his hips would keep him off the floor (the Diver).
- **Everyone strikes in his own way.** Give each blow a `strike` of its own: the Mugger brings his pipe down with his whole
  back, the Pickpocket's fingers go in and close, the Yard Bull's lantern swings on after his arm.
- **A thing in both hands needs `clasp` in every pose that holds it so**, or it leaves one of them in a blow and on the way
  home (the chorister's book, the picket captain's sign).
- **What breaks a thing in two is what is cut after it.** A handle behind a fist or a head is carried on straight between its
  two ends, so give the ends as pieces of one prop and let the hand keep its fingers (the sandhog's pick).
- **A thing let go hangs on `root`** (`"joints": {"propA": "root"}`), or on `chest` where he falls with it: a book in the air,
  a sign in pieces, a cap knocked off.
- **A leg ends at the coat's own hem.** Draw its top along the hem; a straight line across it takes a strip of the coat along,
  and the hem comes out ragged (the flatfoot). Clicks with a `within` a few pixels above the hem find it exactly (Ashworth).
- **Keep the knee off a coat's hem.** Where the two meet the hem breaks into scallops, so put the knee some 40 pixels below it
  (Ashworth, Coyle).
- **A hand that lies on him all the time is no part** (the flatfoot's open palm, Dunne's folded arms, a hand in a pocket).
- **A beast's head is not cut.** Leave `head` out, and it nods in one piece with his neck and back; cut, it parts from the fur
  or shows its hidden neck (the sewer rat). His legs stay uncut too: thin ones break.
- **Someone who only stands by needs little cut**: the head, and a hand that touches something. A hand on a post, a bar or a
  door hangs on `root` and stays there while the rest breathes; a fist at a mouth hangs on `head` (Lottie, Dot in the vault).
- **Do not cut what never moves.** A gown whose feet never show has no legs. A hidden arm is no part, and stays still.
- A frame or two of plain cloth in the middle of a fast change is fine. At rest and at the end of a blow it is not.

The tool does the rest: the backs, the cloth hidden under a limb, planted feet, the shadow. If one fault turns up on several
people, mend `tools/relief/bodies.py` and rebake everyone it touches; do not work round it in each file.

## Who is done

Done: whoever has a file here. `node packages/client/scripts/person-fight.ts`, from `yard/`, lists everyone who fights or stands
by in a case and has none, and which of them are painted. Make whoever a player meets first or most often first, and land every
few people.

A person painted both ways (`dunne`, `hale`) keeps both in one file: the fighting poses by name, and `stands`. Ashworth stands
by as `ashworth_lectern`; nothing draws the painting `person.ashworth`.
The `person.` paintings with no file here belong to nobody a fight stands today; leave them to last.
