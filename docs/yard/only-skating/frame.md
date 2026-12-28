# Only Skating: the frame

What stands round this game: the strip, the settings, the hand, the reward and the page after a loss, each made of the
game's own things in its own order and place. Drawn once at 1728 by 934 on 23 December 2026, before anybody builds it. The
drawing is [frame.html](frame/frame.html): its cuts, plasters, board and letters can be taken over as they stand. It takes
the card pictures and fonts of a built game from a folder `a/` beside it.

**In one sentence: what she has lies on the kerb she skates along, what goes on is always the tail at the right, and her
deck is the deck of her board.** Only the four signs that open something hang at the page's top right.

| ![the fight](frame/fight.jpg) | ![the reward](frame/reward.jpg) |
| --- | --- |
| ![the settings](frame/settings.jpg) | ![after a loss](frame/lost.jpg) |

## A material means one thing

One sees from the stuff what a thing is. This holds for every box of the game, also those not drawn here.

| Stuff | Is | Never |
| --- | --- | --- |
| Stone (the kerb) | what she has, sprayed on it through a stencil, as the 720 stands on the pool's wall | a button |
| Iron (the kerb's edge) | the line, and her parts bolted on | words |
| Board: ply and grip tape | the way on, and her deck | a box round something |
| Sticker | a card, everywhere | anything else |
| Cream tape, dark letters | words: a place's rule, a tooltip, the small ways (RULES, TITLE) | a number of hers |
| The small radio | the settings | |
| Glass and brass | his: what the Lord has taken | anything of hers while she rides |
| Her spray | her own hand: the title, the stencilled numbers, DROP IN AGAIN | his words |
| Violet on black | the gods', as now | |

The page's inks stay as they are (`client/skin/inks.ts`): iron, slate, bone, her verdigris, rose for light alone. New are
tape and maple, both already on her board and on the sprayed plate of the title.

## 1. The strip: the kerb

**What it is.** The stone edge every spot has, with an iron rail along it. She rides along it, so the line runs there, and
what she has is written under her feet.

**What a player needs from it.** In a fight: how much health is left, all the time. Coin, deck, map and settings now and
then. So health is the largest number on the page, and it stands under her and nowhere else. What opens something is no
number to watch: those four stand together at the top right (The corner, below).

**In a fight** (the owner's drawn page of 24 December 2026; heights on a page 934 high, `LINES` in `client/table.tsx`):

- Iron, y 500 to 554: the coins at x 367 and nothing else of what the run owns. From the right end inwards her parts, 42 round, then what the crowd
  wants, what her board does and the gods' signs, each a sign and a number in bone on ink, the gods' in violet (`client/marks.tsx`).
- Stone, y 554 to 690. Everything on it stands on one line at y 640. **The left part is hers**: health, its plasters up to x 286, Block, and her line from
  x 352 on. The marks on her stand under her health.
- **The right part is theirs**: each foe's health and bar under his feet, what is stuck to him over the bar, and right below it LAND, a strip of paper
  with what landing on him costs her (What a turn costs her, below).
- The stone has joints as real blocks have: one between her part and theirs, one between two foes. No number lies on one.
- Grip, y 694 to 914: Energy as a wheel, the cards to draw, UNDO, the hand, the cards played. The tail stands at its right end.

**Her line** (`client/kerb-line.tsx`) sticks on a waxed stretch of the stone, small cards from the left, its total always at the same place at the right end, the
sum it comes from over it. Without a line only the wax is seen. Each shows its picture above a dark band with its number, never under it. Tricks lie over each other when they are many, each with sign and number in sight; a line too long
to read so lies as one pile that adds up. Dragged, the tricks and the total themselves go along under the pointer, on the iron under whoever would take
them. Where her part is too narrow for it (the Last Park) it stands on the iron's free left end.
With No Brakes under her board its wheel (`client/brakes.tsx`) lies at the left end of the line, before the first card and as high as one, and keeps that place
however close the cards lie, on a phone too. Until her first trick of the turn it is bare and still. Then its band has that kind's colour and signs, it turns, and
its hub says how often the next one of the kind counts (×2, ×3, ×4), faster and heard a step higher with each. A card of the kind in her hand has its real
numbers, and the wheel's sign with ×3 where a stamp stands. It does not glow, and with motion off it only changes.
When it goes round she rides past in front of all of them and home from the other side, and a ring is scratched there, once more with each round of the turn;
the first time in a fight NO BRAKES is sprayed over the stage. The landing counts by rounds, the wheel stands still for a quarter second, and its number is twice as large.

**Who is next in** (`client/next-in.tsx`) hangs at the top, left of the corner: one head for each who steps in, the blow of the way in as a red splash, whoever comes
later smaller behind a stroke. Where there is no room for a head each it counts them. What they hit for once they are in is under the pointer.

**On every other page** the kerb is the foot of the page (y 828 to 934; iron 16 px, stone 90). Her half reads the same, at the
same x. In the right half: act and place (960), her parts (leftwards from 1490), the tail (1520 to 1710).

**The tail is the way on**, on every page, where RIDE ON is today: a kicktail of grip tape with the ply showing at its edge.
RIDE ON, Skip, Leave, Walk on, Close, DROP IN AGAIN. One place to look, and the thumb's place on a phone. Undo stays beside it.

**Press.** Stone does nothing; its tooltips stay.

**The corner** (2026-12-24; the owner: "You should always have a map button that you can pull up because sometimes when you're taking a card, you
have to decide on the map"). `client/corner.tsx` draws it; the shell lays it on the page and has its keys (`views.corner`, ../shell/pages.md). At the top right of every page of a run four signs stand, desk and phone, in one order and one place:
deck, a folded map, a zine with a question on its cover, the radio. The zine is the wiki, and says so under the pointer; it opens at the page on what is before her
(her foe, the shop, the rest), its first page a step back. They are live over a scene (`bar` in `client/laid.tsx`) and over an open drawer: the press that opened
the map shuts it. D and M open and shut the deck and the map, each from the other's drawer too. On the map's own page its sign stands lit and M does nothing. The first lesson, the
introduction and the end of a run have none. `cornerSizes` in `client/margins.ts` says how large they are and where what is under them begins; a foe who
would have his intent up there has it lower (`clearOfSigns` in `client/table.tsx`), and who is next in stands before them. On a phone it
stands beside his head where there is no room over it (`intentAt` in `client/phone/table.ts`), and what pays a Bailiff's debt stands by the counter
then, by its god's mark.

**The map over a page.** The act's map lies over the whole page down to the kerb, where the map's own page has it (`views.full`, `client/map-over.tsx`), only looked at:
her stop, the ways open next lit, the boss at the end, everything saying what it is. The sign, M, Escape or a press on the kerb put it away, and the page
is as it was. A fight's kerb is higher up, so there the map brings the length of stone it ends on; on every other page the tail, which stands up over the kerb, is put away while the map is open (way-on.tsx `Tail`).

**The map is paper** (2026-12-24; the owner's sheet, section 11). `client/paper-map.tsx` draws the sheet and the bases, `client/grid.tsx` lays the act out on it.

- The sheet hangs on the wall that a reward hangs on, 26 px from either side of the page and 10 from the kerb. It is folded in eight, and the act's own ground is printed
  on it in grey: `thing.map_print<act>.webp`, 21 to 43 KB, made from the act's plate by `client/skin/render/prints.ts`.
- Each act has a paper of its own (`MAP.sheet` in `client/skin/palette.ts`): the city yellowed, the Front khaki, the Deep End a cold grey, the Last Park lilac.
- The piece under the corner's four signs is torn out, so they stand on the dark wall as on every page.
- Whoever stands at a stop stands on a black base. Its rim says what the stop is: bone where she can go now, verdigris where she is or was, red round a hard fight.
  A hard fight she can go to has both. A stop she went past is grey print and its base a dashed line.
- Every base lies whole on the paper, the boss's and the lowest row's too, with some 30 px of it (of a page 1728 wide) to be seen beside and under it. Who stands on a base may
  reach over the edge. `test/paper-map.test.ts` measures it.
- The roads are ink: dashes where she can go now, dots ahead, her colour cased in ink behind her, dark red down the hole. In the undercity's pocket the dots are light.
- Nothing on it moves but who is pointed at, who is picked up by a finger, and her as she rides along a road.

**Things and signs** (the owner, 2026-12-23: icons of one make). What she owns is the thing itself, a picture of a model (`client/skin/kerbshots.ts`): coins, board,
the radio; the map and the wiki are paper, drawn (`client/corner.tsx`). The two piles by her energy are stacks of
her cards, the count on the top one's strip (`client/pile.tsx`). They open as the deck does, by a press or by A and S, all three in the list
the upgrades are read in (`client/card-drawers.tsx`); the one she draws from lies by kind and name there, for nobody knows its order. Whatever stands for a rule, with a number beside it, is a sign: one flat cut shape,
no outline (`client/glyphs.tsx`). In one row stands one of the two makes.

**Debts** crack the small board that is the deck's sign. `debtBoard` draws those cracks already, on a second board beside
the deck; the two become one. Blessings keep their marks, right of the deck.

**Phone** (844 by 390): iron y 176 to 206, stone to 264, everything on it at y 245, the same order. The line has its total and not the
sum, which is under the pointer.

![the phone](frame/phone.jpg)

## 2. The settings: the radio

**What it is.** The small radio the music comes from. It stands at the top right of every page; a press brings it up
close, standing on the same kerb. What she has stays in sight under it.

Every setting is a part a radio has, so all are on one page and nothing scrolls:

| Today | On the radio |
| --- | --- |
| Music, Effects: low, medium, high | two tuning scales with a needle, x 618 to 1122; the needle can be drawn along (the bar asks for that) |
| Replay speed: normal, fast, instant | the keys play, wind on, skip to the end; the chosen one stays down |
| Record runs | the red key |
| Back to the title | the stop key |
| Sound, Names: on, off; Motion: four steps | three slide switches |
| Rules, Show the guide again, Credits | strips of tape stuck on its top |
| Close | the tail |

The words are today's, letter for letter, less the notes under them, which go into the tooltips. **Phone:** no speakers; the two scales side by
side, the switches in one row, the keys along its foot.

## 3. The hand: stickers

**What it is.** A trick is a sticker, cut out round its picture: bone edge, picture, name on black, the rule on cream.

- **The cut says the kind**: a dome is a spin, a slanted rail a grind, a round bite out of a corner a flip, knuckles a hand trick, a plain
  square has no kind. Mixing kinds is what a line lives from; now one sees it without reading.
  No cut comes down in the middle of the upper edge, for her head is there (`client/stickers.ts`, `HEAD`): every one takes what
  it takes from the corners, and a card of two kinds has the first at its left and the second at its right.
- **The dearer the trick, the taller its sticker**: 193, 204, 221, 238 px for a cost of 0, 1, 2, 3. So it is no row of equal boxes, and a 900
  stands out.
- **Order**: picture, then cost and name, then the rule. The cost is a wheel at the left edge, where a fanned hand shows it,
  and Energy is the same wheel, larger.
- Rarity is the edge's ink, as now: bone, brass, bright brass. A fixed card keeps its plus and its double edge.
- Each lies up to 1.2 degrees askew, always the same for the same card. Held, it straightens.
- **Names stand on one line** (the owner, 2026-12-23): in one hand, on one shelf, in one list, the strip with cost, name and number is at one height over
  every card's foot, whatever the card says. The room under it is the same on all, for the longest rule there is
  (`client/stickers.ts` `oneLine`); the picture has the rest. A card without words has its strip there too, and its picture goes on under it.
- **White and gold are the number's alone**: gold is multiplied by the line, white is added after. The name is grey, and the pointer says which is which.
- A card that lays two signs or more has them on a small plate in its picture's corner. Where the plate would lie on more than a seventh of the
  picture, as in a hand of ten, and the words show the same signs, it is gone (`client/signs.tsx`).
- **A card with no room for its words** says what it does by a sign and a number: before a colon what it waits for or counts,
  after it what comes of it (`client/deeds.ts`).
- The band: y 694 to 934, dark asphalt, 40 px more than today. Lifting, dragging and playing stay as they are.

The same sticker in the line, in the shop, in the deck, on the reward: one thing, one look.

## 4. The reward: peel one off the wall

**What it is.** Walls in this city are full of stickers. Three hang on the wall of the place she has just cleared. Under them
lies her board, turned over, with every card she owns on it.

- Three stickers, 316 by 424, at x 232, 706, 1180 and y 40 to 62. No headline: there is none today, and none is needed.
- Her board, x 199 to 1529, y 512 to 772: her cards 132 by 84, by kind. From 21 cards on they stand in three rows and overlap.
- **A dashed place on the board** is where the next one goes. Point at a sticker, and the place takes its cut.
- Taken: it flies there as it flies to the deck now, then the count goes up. Skip: the place stays bare wood.

**What is new for the player:** he sees his deck while he chooses. Today he has to open it. It is a picture, not a word or a button.

**Three parts to choose from** hang on the same wall from three bolts, each on its iron washer; the board below shows its trucks.
**Phone:** the same page; stickers 200 by 214, the board 500 wide.

## 5. After a loss: his glass (built, and since 24 December in the place of it the last page stands: "Where the stickers stand")

**What it is.** The rich man collects. Whoever falls ends in his museum: her board lies behind glass, with all her cards on it, on a plinth
with his brass plate. And she has sprayed across it.

- **DROP IN AGAIN** is the tail, at the right as on every page, only larger: x 1050 to 1710, y 744 to 886, its words sprayed on the grip in her
  can's letters, 70 px high, the difficulty small under them. A press starts the run, as now.
- **Her paint runs over his glass** in one line, from the left under the board down to the tail, and ends in an arrow. No word, no button.
- The brass plate, x 270 to 970, y 640 to 846: YOU LOST, then today's lines, no more: where she fell, what was left of a boss, what she was
  holding, "You still had Boneless".
- **Her road** is scratched into the plate and breaks off where she fell. (Taken from the other hand.)
- RULES, CHOOSE HOW HARD and TITLE at the lower left, on tape.

In the first drawing the words stood across the whole glass, without the tail. Fresh eyes (gpt-6.3-astra, shown nothing but the pictures) were
asked what starts the next run, and answered CHOOSE HOW HARD. So the tail holds here as well. The page as it is drawn now
has not been shown to fresh eyes again; whoever builds it does that once.

The board that rolls out alone as she falls is the one that lies there: it stays where it comes to rest, the place goes dark
behind it, the glass stands round it. Her fall, the board and the road are being built today on another branch;
this page takes them over. No kerb: she has nothing any more.

**A win keeps its page.** Nothing of his stands on it.

## What a turn costs her

Drawn on 24 December 2026 and built the same day at a desk and on a phone. Her hand lies on her board: grip, the ply along the
page's foot, and the tail at the right, which is RIDE ON.

**The law.** A player can add up both ways to end a turn with what stands on the page.

- **LAND** is the blows of those left standing, plus the price in the place's sign and on that strip, less her Block.
  While she points at him, what the landing does to him lies faintly on him, where the blow's own number stands a moment later and as large (`WillHit`): LAND's number is what she loses.
- **RIDE ON** is the blows over the foes, each with what the ride sign beside it makes of it, plus the parts on the tail, less her Block.
- **At The Deep Pool** every ride makes his blow another, so the number over Lord Alabaster is the ride's on every turn, with the ride sign beside it, and says how
  much Block the way down asks for. All that a landing costs stands on LAND: his hit, then the sand (`wholeOnLand` in `mechanics/line/spot-verbs.ts`).
  A number that is a landing's on one turn and a ride's on the next was read by nobody (2026-12-24).

`client/bill.ts` reads the bill of each end off the end itself, played out. `client/costs.ts` says which number stands where.
`client/cost.tsx` draws them (`Splash`, `Price`, `Deed`, `Strip`). `client/bill-words.ts` has the words. **LAND and RIDE ON have two sentences under the pointer:**
what it does to them, with the debt it lets go ("Trooper takes 6, and the Catch lets one go."), and what it costs her now. The splash on them says in one sentence what its number is made of, and each sign beside it says its own part
(`client/told.tsx`). What else a landing sets off is said by the sign it is about: the place's, the total's.
While one of them hides his move, RIDE ON's number is "?", and so is the one in the words of a card that counts what is coming (Duck!, Come At Me).
`client/test/bill.test.tsx` plays many random turns of every fight, adds up the page and the splash's words, and holds the two sentences to 190 letters.

| What costs or gives | Where it stands | How |
| --- | --- | --- |
| Their blows | over each foe | a red splash: all his blows of the turn together as a landing lets them through, before her Block |
| What riding makes of his blow | beside that splash | the ride sign and ×2, ×0, +3 or −1; where a landing leaves nothing of it, a struck splash and the ride's number |
| What a landing takes off it by felling one of them (the Levy) | the same | one who falls and −1; the splash keeps what comes while all of them stand, whichever end is pointed at |
| A move nobody has seen | over him, and on both controls | a splash with "?", a price of "−?" |
| They close in; she falls off; what Dead Hang holds back comes down | on the tail | its sign and a small splash |
| What falls leave of her next turn's energy | on the tail, and after the word on every LAND it is true of | the clock of that turn, the bolt and how much she begins with; where a strip has no room for it the price goes without its plaster, and then the bolt without the clock |
| The place, when she rides on | on the tail | the place's own thing and a small splash |
| The place, when she lands | in the place's sign where it is the same for every landing, else on that strip | a plaster and a splash; on a strip the thing |
| A hit back by the place or by the man she lands on | on that strip | the sign of a hit |
| A card or a part of hers that asks for it | on the tail, or on that strip | its picture, round |
| A blessing that asks for it | on that strip | its god's sign, in the violet it has on the kerb |
| A Grip that keeps her on | on the tail | she on her board, a minus and how many |
| Block that comes only with the end | on the tail, or on that strip | a mint shield and + |
| Block it costs her before their blows | the same | a shield and − |
| Health she gets back | the same | a whole plaster and +; the price is then green |

**How the numbers behave**

- At rest a splash has what a landing lets through: the most of it, where that hangs on whom she lands on, counting only the landings that leave him
  standing. What riding makes of it stands beside it only where it is another number. While an end is pointed at, every number is that end's, and what
  the other end has of its own lies pale. Whoever doesn't strike by it keeps his splash, pale: no sign goes from under the pointer.
  With a card looked at, held or dragged, every number is what it would be after that card, underlined.
- **Pale is what she does not lose.** Where her Block holds everything it meets, those splashes keep their numbers and lie at 35 %.
- One number stands on a control once. A part that is the whole price and stands there alone has its sign beside the price and no number of its own.
- A strip has room for one part beside its price: the largest of those that take something, and a pale one only after them. The others are under the pointer. The tail has all that riding adds, and nothing a
  landing costs; while a landing is pointed at, all of it lies pale.
- What a landing asks that is no health (coin, cards of her next hand, a card or a Fix for good) stands on the strip in ink. It stands in the place of the
  plaster where the landing takes no health.
- An end that would wipe her out has the falling skater in the plaster's place. Its number is the whole sum, more than she has: so it still adds up, and
  says how much Block she is short of. Where Bail Money pays, the price is the sign of getting up and the health she has then, in mint.
- A landing that wins the fight has the chequered flag on ink at the strip's left end. Every strip is as wide as the widest of them can be with what stands before its word (`landLook`); where four stand on a phone the price goes without its plaster for the flag. Each foe's bar shows what the landing on him scrapes off, and
  who falls has his scraped to its end with the sign of it on it, and one more beside that for each other foe the same landing takes.
- While she points at a landing or at RIDE ON the bars speak of that one alone, in the same way. A landing goes over them in the order it comes to them: the
  number of its blow lies faint on each. Who keeps his red is not touched. With no line to land the bars at rest speak of RIDE ON, and his words say that it is riding on.
- The sign on a bar says what does it: the falling skater is her blow, the place's own thing is its rule (the hole a Crawler goes with, the Ditch's flood, the one
  who leaves the Play, those who go home), the debt is a Bailiff who is paid. Where the place only hurts him its thing stands beside his number.
- While she cannot ride there is red and white tape over the tail with the sign of why.
- Where a strip gets too narrow the part beside its price goes first, then it is drawn smaller; its word goes last, against five and more. No price lies
  under the next man's strip, and nothing over a foe lies on another's number.

**Over a foe** stands his splash, what riding makes of it, and beside that at most two of his other deeds in ink. The rest is under the pointer. Every
sign there answers in its own words, two sentences for a blow: what it takes by each end ("5 damage, 10 if you ride"), and what sizes it. What
comes to nothing (Health for one who isn't hurt) has no sign beside what does something, and never a 0. On a phone it
stands beside his head where the page's corner leaves no room over it. A card that stands whole over a phone's hand lies under LAND: it is lifted for
what that says, and no LAND that lies on it takes a press. A desk's stands with its head under LAND's foot and reaches to the page's end (`HAND_HEAD`).

## An explanation

Every one is a slip of paper (`Skin.tips.slip` in `client/skin.tsx`, `SLIP` in `client/sheet.ts`): 268 wide, the name on a band of ink, one or two sentences under
it. It never lies on what it explains, and nothing on it speaks of the mouse's right button. Where it stands is said by the part of the page it belongs to (`TIP_STANDS` in the
shell's `Tip.tsx`):

- of a word on a card: beside the lifted card, towards the page's middle, above the names of the cards there, or as much lower as leaves LAND's strips and the bars in sight;
- of what is on the stone, the grip and the tail: with its foot at the iron's lower edge, over the stage;
- of a foe and what hangs over him: beside his head, on her side;
- on a phone, of a held card: on the stage at her side, its words left and the fixed card right.

## The numbers

The starting numbers are Slay the Spire's by intent ("for now", `content/index.ts`). What may change today is how one is written.

| Today | Then | When | Why |
| --- | --- | --- | --- |
| Heart, 70/70 | A plaster, 64, and seven plasters of ten beside it | today | The most is seen, not written: "70" is gone from the screen. The heart is HOLD FAST's. |
| Coin | Coin | today | The word stays, and its sign is two round coins, one behind the other. As brass nuts everybody read gears. |
| Brace | Board Up | today | Its picture shows just that: she crouches behind her board and the shots fly off it. |
| 99 coin | 96 coin | after Hard is set | A board takes a set of eight. |
| 75 to take a card out, 25 more each time | 72, and 24 more | after Hard is set | Three sets are the step. The burning barrel stays. |
| Cards 50, 75, 150; parts 200, 300, 400 | 48, 72, 144; 192, 288, 384 | after Hard is set | The same scale. |
| Fights 10 to 20, 25 to 35, 95 to 105 | 10 to 19, 24 to 34, 91 to 101 | after Hard is set | The same scale, to the nearest coin. |

**Why the scale leaves the balance alone.** Every price is a multiple of 25, and 25 becomes 24. So every price keeps its exact
proportion to every other. Only what is not a multiple of 25 is rounded: she starts with 96 where 95.04 would be exact, and a fight
pays 14.5 on average where 14.4 would. That is about one part in a hundred. It also ends the odd prices: a half price of 37 becomes 36, a fixed card
at 112 becomes 108. What a part counts in steps of 25 goes along (the
Pay to Play takes 24, the Strongbox counts over 144). The small sums cards and parts pay (3, 8, 15, 20, 30) stay as they are. It is still a
change of the rules, so it waits for whoever sets Hard, and then takes one run of the test players, before and after.

**Does not change:** 70 health in the rules, 3 energy, foes' health and blows, points. Rescaling health would touch every blow in the game for nothing.

## What it needs from yardkit

1. **The settings' page as a game's own**: `views.settings`, given the settings as data (name, choices, value, what a press
   does) and the ways out. Today `App.tsx` always draws the shell's drawer. The list of settings stays the shell's.
2. **`SettingsButton` exported, and both it and `RulesButton` with a drawing of the game's inside.** Then the kerb is the game's own bar
   and keeps the shell's buttons.
3. **`AgainButton` with `children`** in place of its label's letters, for the sprayed words. Its tooltip and name stay.
4. **`CardSlots.cut`**, the outline of a card's face by the face and its size, in place of the rounded box, and picture before name. With it every
   card becomes a sticker at once, the wiki's too. Without it the game wraps its own cards, and only the wiki's stay boxes.

Only the radio has to wait for its hook. Everything else can begin without.

## What must not get lost

- The bar's names on the page (`run-bar`, `parts`, the deck's and the coin's): what flies to the deck and the purse finds them by these.
- NOW on the parts, tooltips on everything, the terms that open the wiki.
- `turns.ts` keeps the bar still while a page turns under it: it cuts off the top now, and has to cut off the foot.
- No figure is drawn or changed. Each stands in its place on the stage.
- **One hand.** The drawing here is flat and only shows place and order. Kerb, tail, radio, plinth and plate are modelled and lit like the parts and printed
  by the same studio (`skin/partkit.ts`, which already has her board from below; `drawCutout`; `skin/render/parts.ts`). Numbers and words lie on them as live
  text. Models go to the other hand first, by the house's rule for what is seen.
- **Smooth.** A sticker's edge is a stroke of its cut and the spray a picture used as a mask. The live filters of the drawing are for the drawing alone.

## The order of building

One builder, one after the other. Each step can be landed alone and looks finished alone. The hours are measured on today's
points of this game, which took 15 to 30 minutes each on full machines, looking at them included.

1. **The kerb on every page but the fight, with the tail.** 0.9 h, its model among them. The most seen change, and all later steps stand on it. The shop's things
   fit above it (799 px of 828), the Stash's too; the map has no key.
2. **The kerb in the fight.** 0.7 h. Plates, line and strip become one; ten cards in hand and five foes looked at, and the phone.
3. **The stickers.** 0.6 h. Hand, line, shop, deck.
4. **The reward.** 0.4 h.
5. **After a loss.** 0.5 h, once the neighbour's page has landed.
6. **The radio.** 0.6 h, once yardkit has the first hook (about 0.3 h there).
7. **Nuts and Board Up.** 0.4 h. Board Up is one line. "Coin" stands in about 180 lines, code and words, the wiki's among them.
8. **The scale of 24.** 0.2 h and one run of the test players, after Hard is set.

Together 4.3 h for one. Steps 1 and 2 share files and belong to one builder. A second could take 3 and 4 beside step 2; then it is done in about 3 h.

### Where it stands

- **Step 1 is built** (2026-12-23): the kerb on every page but the fight, desk and phone, with the tail as the way on. `client/kerb.tsx`
  (stone, tail, plasters, signs), `client/kerb-bar.tsx` (what lies on it), `client/skin/kerbshots.ts` (its models), `kerb` in `client/sheet.ts`.
- **Otherwise than drawn,** each because the page asked for it: Back of a closer look is the tail too and lies over the page's own way on. On a
  reward with the gods' offer under it, the offer's Walk on stays in its band, since Skip is the tail. Debts crack the deck's board and
  keep their count in violet beside it: the cracks alone do not say how many. On a phone and
  on a page under 1300 px wide the act is left out, since the map says it; there her parts lie over each other, and from where they could not be told
  apart their number stands in their place.
- **The coins** are a sign alone, brass, her board struck on them: the same two wherever coin stands with a number.
- **Step 2 is built** (2026-12-23): the kerb in the fight. The stage starts at the page's top and keeps its height; the strip, the plates and the line's
  own row are gone. `client/kerb-fight.tsx` (`FightKerb`: the iron, her half, `StonePlate` for each foe), `client/table.tsx` (`KERB`, `THEIRS`, `layoutOf`)
  and `client/phone/table.ts` (`KERB`, `phoneKerb`, `foesPart`) say where everything lies.
- **Otherwise than drawn in the fight,** each because the page asked for it:
  - Her half ends at 0.48 of the width, not in the middle, so that the first of three foes has his health under his feet; under 1190 px at 0.44, and in
    the Last Park where its first perch stands. Whoever falls or comes in, it stays.
  - Where her half is too narrow for one row (a narrow page, the Last Park), what she owes and her blessings go up on the iron, before her parts.
  - A foe's health is his number and his bar; how much he had is in his tooltip. The bar says it already, and the number can be large.
  - No kind is counted beside the sum. What a debt still asks stands on the Bailiff who collects it. A card of hers that adds to the multiplier by its own
    words (Steeze, Let It Ride) is told with it under the pointer.
  - A trick's points are gold, on the card, on its sticker and in the sum, as the multiplier that takes them is; a plain card's are bone and stand after it,
    since they are added when the rest is multiplied.
  - What a card would bring to the multiplier stands on it in the hand as a piece, `+0.75×`, ink on the light of what a card would change, larger the more it is
    and in neither ink of a card's own number. The one that makes four of a kind has those four signs over the number. In the line a card has its piece while
    the multiplier is asked about. All of them are what lies between two reckonings of the rules (`client/brought.ts`), so they add up to the multiplier.
  - On a phone the place's rule hangs at the top left over Scuff, up to the foes' part; so does a choice the hand has to answer. Her Block stands after
    her plasters, the marks on her over the iron. A foe's marks stand over the iron before his feet, where nobody else stands: over his shins they hid his legs. What a debt asks stands over what his Bailiff will do, in one of two rows where Bailiffs stand close, or beside her just over the iron while he is not there or has no room (`asks.tsx` `pricesOver`).
  - By the last boss the place's words hang beside him: over him they hid what he is about to do.
  - A phone's card held up ends under the iron, so that what it makes of the line can be read over it.
  - A trick a foe has roped off has its picture out in the hand, with the
    rope's sign on it.
  - LAND stood at a foe's feet and hid him from the knee down. It hangs over the stone's foot under the number it changes, on a desk and on a phone.
    While a card held can be played on a foe, a press on his LAND plays the card on him: his part is ringed for it, and
    a landing pressed by mistake can't be taken back. The strip is dimmed then, so that it does not look like something to press.
  - A crowd's parts of the stone are narrower than a few foes' (`roomUnder` in `client/table.tsx`), so that each one's health and LAND stand under his own boots.
    What is left between him and it he steps most of the way after, as far as nobody comes to stand in another (`stepped` in `client/table.tsx`).
- **The grid** (2026-12-23) is `client/margins.ts`: one margin for every edge of every page (26 px; 16 under 1300 wide; 12 on a phone), one top line, and
  where the wall ends. The hand lies about the page's middle however few cards it is, a foe's number with his red bar beside it under his own, and all
  of them at one height; what is stuck to him stands over the bar and takes nothing from it. The sum is not
  on the page while no card is on the line. `client/test/margins.test.tsx` holds the edges and the middles.
- **What an end of the turn does is seen before it is pressed.** With the pointer on RIDE ON the line shows what Decay leaves of it, the cards that go stand
  grey, and a foe who loses his turn has a struck splash. On a LAND, a hit that runs on is seen on the next man's own number.
- **Stills:** `frame/built-kerb.jpg` is the reward with the kerb, `frame/built-fight-land.jpg` a fight of Act 1 and `frame/built-fight.jpg` the same moment
  while LAND still stood at their feet, `frame/built-fight-act-3.jpg` one of Act 3 with seven tricks in the line and seven parts.

### By thumb (2026-12-24, the lesson and Act 1 played on a phone held sideways)

A tap does what was meant or nothing, and no tap spends a card.

- **What she can take is chosen first.** The first tap on a reward's card, or on a part, lifts it; the second takes it, or TAKE IT on the tail
  (`client/raise.tsx`; Between fights, below). The close look opens over the thing that was tapped, so a second tap on the same place does it (`client/closer.tsx` `overIt`).
- **A card that is up has the whole stage.** The place's sign, who is next in, the line and LAND's own strip let the press through to it
  (`client/fight.tsx` `OverStage`; `taken` in `client/land.tsx`). Their words open by a hold.
- **LAND lands through an explanation that is open**, which closes with it (`LANDS_THROUGH`). RIDE ON does not: that tap only closes the words.
- **The hand waits for the thumb.** For a moment after a card is played a tap means the card that stood there as it began, and the others set out
  only once the finger has been off (`client/hand-on.ts` `KEPT_MS`, `SETS_OUT_MS`).
- **What she has skated is taken from behind her** (`client/roped.tsx`): on every map Lord Alabaster's rope stands across each stop she has ridden, his
  card with the carved hand on it, and one stop behind her an Attendant with his broom has just done that one; as she rides off he comes on. Her line
  stays whole, a stop she left out is grey print. Under the street the undercity bars a stop with its own red No, and he waits at the last one over it.
- **The map on a phone** stands whole where its stops keep room for a thumb, and scrolls to where she is where they don't, going into the dark under an arrow at
  each edge it goes on past (`client/grid.tsx` `ON_PHONE`, `client/phone/pages.tsx` `zineSize`).
- **A finger held long enough to ask takes nothing as it lifts**, whether the thing has words or none. Only a play of the fight that UNDO takes back
  goes on (the shell's `ui/Tip.tsx` `released`, `slowPress`).
- **The lesson's words hang between her and the first foe**, at a desk as on a phone, and are away while she lands: the sum climbs there. On a phone it climbs over her Styles in play, which are away till the blow. The step
  that asks for the place's sentence has the sentence open and the words on the tray (`client/sheet.ts`, `asksToRead` in the shell's `lesson/lead.ts`).
- **What a card in the shop costs lies on the card**, and her parts from the third on are a list, each with its picture.

### Between fights (2026-12-24, after the sheet of the owner's designer)

Four materials, each with one meaning: stone is hers and the page's, grip is the way on, paper is read or pressed, red is what is lost.

- **One place each.** Health, coin and her parts lie at the same x on every page, and the way on is the tail, of one size in one place (`STANDS` in
  `client/kerb-bar.tsx`, `Tail` and `OnTail` in `client/way-on.tsx`). What else can be pressed there lies on strips of paper over the tail (`OverTail`, `OnPaper`).
- **What is given for nothing is chosen, then taken** (`client/raise.tsx`): a press lifts it, the others go dark, a card's sticker lies in the free place on
  her board, and the tail's word turns to TAKE IT. That takes it, and so does a second press. Another press chooses another; Escape, or a press beside, none.
- **A slip of paper says what a thing is** (`client/slip.tsx`): its name in bone on a band of ink, its words in ink under it. It lies under a part on its bolt
  (`client/bolted.tsx`: Wheels's first three, a hard fight's, a boss's), and beside one at the cart.
- **No Brakes is the one thing on the wall that moves:** it turns on its bolt, half a turn a second, until a pointer or a finger is on it. Taken, it falls onto the kerb and
  rolls to where her parts are. After a fight won with it, "4 rounds, 3,420" is chalked under the coin.
- **The shop** (`client/cart.tsx`) is seven columns from the page's edge: parts two columns each and the card taken out, then two shelves of five cards, and Wheels whole beside them. A price is
  painted coins under its thing (`Coins` in `client/kerb.tsx`); what her coin does not reach is dark. A wrench by the price says Fixed. On a phone the cards a
  fight could offer come first, whole, and the parts last.
- **The dark gods' offers** (`client/offer.tsx`) are slips of ink with a violet rim, read in three steps: what she gets, who comes for it, what pays him off.
- **A picture of the story is a page** (`client/story-page.tsx`): it goes down to the kerb, what is said lies over its foot on slips of paper, and CONTINUE is
  the tail. So are the opening's; SKIP and the rules lie on paper over the tail.
  On a phone it is whole at the left, over the kerb, on a dark soft copy of itself, with the slips beside it over the way on:
  nothing that tells of it lies under a word (`besideOf`).
- **A drawer is one sheet of paper from the right** (`drawers` in `client/sheet.ts`, over the shell's own markup): its name on a band of ink with the corner's
  signs on it, ink letters, strips of paper for what can be pressed, a strip of ink for what is set. The deck and the piles are as wide as their cards ask.
- **What is said of a thing looked at closer** lies on a strip of paper under it (`client/closer.tsx`).
- **DROP IN is the pump room's tail** (`DropIn` in `client/rest.tsx`): the last fight is that page's way on, and no hatch hangs over her head for it. Left of it stands who waits there, as on the map, with the name large beside her and THE LAST BOSS (`WaitsThere` in `client/next-up.tsx`). While the gods offer there, WALK ON lies on a strip over the tail. Wherever it stands it says what it does under it: TAKE NONE.
- **A boss's cards hang lower than other cards**, under his name, and her board is smaller under them. A phone has no room for the board then, so the cards end
  before the tail.
- **The reward stands 12 px lower than drawn**, since the four signs stand at the page's top right now.

### Where the stickers stand (steps 3 to 5)

- **Steps 3 and 4 are built, and step 5** (2026-12-23), at a desk and on a phone.
- **The hand and every other card are stickers.** `client/stickers.ts` is the whole of it: one sheet over the shell's card, the cut chosen by
  `data-cut` (`client/signs.tsx`), so shop, fix, deck and closer look have it too. When yardkit's `CardSlots.cut` is there, that sheet goes into it.
- **The reward** hangs on a wall (`client/wall.tsx`; `WallBoard` in `client/views.tsx`; `PhoneReward` in `client/phone/pages.tsx`) over her board
  (`client/her-board.tsx`), which draws every card she owns by kind, in three rows from 21 on. Parts hang from bolts, their words on slips of paper (`client/bolted.tsx`).
- **The last page** of a run, lost or won, is `client/end.tsx` on the fight's own stage (`client/stood.ts`): whoever felled her stands over her, or she
  has won and stands there large and glad. Her board lies on the kerb with every card, and beside it REGULAR and HARD begin the next run at one press.
- **The things** (board, wall, bolt, tail) are models in `client/skin/frameshots.ts` and `client/skin/kerbshots.ts`.

**Otherwise than drawn,** each because the page asked for it:

- A finger slid along the hand brings up each card it reaches, as the mouse does, and takes the one that is up only out of the row by its top. A card
  brought up by its number opens away from the one the mouse rests on, which stays where it is (`hand-row.ts` `madeWayPast`).
- A card's words are as large as leave it its picture, 20 px down to 14 (`hand-face.tsx`), and one that had to go under 16 grows under the
  pointer. A term is as large as the words round it: in small capitals it stood at 12. The signs on the picture stand only on a card that lays
  more than one trick. A card of two kinds is cut half and half.
- The reward's wall runs across the whole page over the kerb, so the place behind it is not seen: cut off on both sides, it stood between two dark strips.
- The fight's coin stands large between two stickers, since there is no headline to carry it. With a boss down, or something paid beside the coin, it is a row
  over the cards, and her board gives way: smaller, and on a small page not there at all.
- On her board the last card she took lies on the tail when nothing is offered; the dashed place is only there while a card is.
- A card taken flies to the dashed place (`takings.tsx`), and to the deck's sign at the corner where the page has no room for her board.

**Not built:** the tricks in the fight's line are still plain numbers. `Stuck` in `her-board.tsx` draws a small sticker and can go there with step 2.

**Stills:** `frame/built-hand.jpg`, `frame/built-reward.jpg`, `frame/built-loss.jpg`, `frame/built-won.jpg`.

## What else was thought of

1. **A skateboard as the bar on top**, its buttons grip tape. The first that came. It is everybody's strip, painted.
2. **Her board standing upright at the left edge**, with everything on it. Good on a phone. But in a fight she stands on that board, and
   her health would be far from her.
3. **The kerb.** Chosen: the reason is there in every place she skates, and it puts health under her.

The other hand (gpt-6.3-astra), asked twice without hearing of this: first today's places in other materials, then a board laid across the
street, nose to tail. It came by itself to the tail as the way on, to the radio and to the museum. From it: the road that breaks off.

## Not sure

- **A board as the deck's sign.** Whoever comes from other card games looks for a stack of cards. Three of her own cards lie on it for
  that reason. If he does not find it at once, the stack comes back.
- **Cream under the words** makes the hand the brightest thing on a dark page. If it outshines the stage, the cream goes two steps darker, not back to slate.
- **The phone's fight is full.** The same fresh eyes said of the first drawing that not everything on it can be read. The counts are fewer and larger since.
  What stays small there is the place's rule (13 px).
- **"Health" could be called skin.** One of the boards already says "No skin left". It would touch every card that heals; it waits for his word.
