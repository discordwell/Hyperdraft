# The table every toy is played on

A toy is its rules, its cards and its words. The table does the rest.

    node board/build.mjs <toy folder>        writes the toy's index.html: one file, opens from the disk, no network
    node --test board/test.mjs               what it shows, held against what END does

`../sample` is a whole toy: `rules.mjs` and `words.mjs`. Copy the folder. A toy that wants more puts a `page.js` beside them, which is then the entry and calls
`mountTable(element, rules, WORDS, options)` from `board/table.js` itself.

## What the table asks of `rules.mjs`

Everything in `../players/README.md`, and of that:

| | |
|---|---|
| `legal` | `{ key, kind, text, card, to }`. `card` is the uid of the card it plays. `to` says where it goes: `{ cell: [x, y] }`, `{ own: [x, y] }` a cell of hers or a list of them, `{ side: 'port' }`, `{ wheel: -1 or 1 }`, `{ id: 'f2' }` a ship, or nothing: anywhere on the board. With `of` beside `cell` (`{ cell, of: 'f2' }`) the foe is chosen first and then where it goes: the foe is pressed or the card dropped on it, only its own spaces stay lit, and an arrow says from where to where. A key without a card is a standing order and gets a button (`hot`: its letter on the keyboard), which stays in its place when it is not legal. `kind: 'fire'` with a side is a full side fired now; `kind: 'take'` opens a choice |
| `see` | every body also carries `at`, `face`, `n`: use `B.body(piece)`. `size`, `crew: [left, all]`, `hand: [{ uid, id }]`, `piles: { draw, spent }`, `me.on: [{ cell, id, n }]` for what lies in her cells, `big` on a body: so many times its size, `me.parts: [{ on: [ahead, across], piece }]` for what is bolted to her deck, `falls` for what is on its way to her (below) |
| events | the kernel's, and `{ t: 'shot', id, cells, at }` from a foe that fires: its whole line, and where it landed, or null. Say it when it hits nobody too. `{ t: 'draw' }` when a card is drawn within the turn: what was seen cannot be undone |
| orders | `give(s, { what: 'wheel', by, text }, ...)`. `text` is what stands under Next turn. `what` finds the words her people answer with in `../orders/orders.json` |
| also | `DECKS`, `start(seed, lineup, difficulty, deck)`. `make('square' or 'hex')` puts the choice of a board in the menu |

`words.mjs`: `WORDS = { title, decks, cards: { id: { name, text, goes, tone, cost, short } }, kinds: { id: { name, text, piece } } }`. `piece` is one of `../pieces`.

## What it shows, and where that comes from

- **The future** (`future.js`) is END played on a copy, twice, and read from its events. White edge: next turn. Dashed: the turn after. Red cells: a foe's aim, with a number for
  the order in which they fire and what it takes off her. Gold cells: a side of hers. Paler lines: what a foe may still change. The number on End turn is the same reading.
- Over an order, or with a card held over a place, all of it is shown as it would be then.
- **The past** (`acts.js`) is the event log cut into acts, played one after another in its order (`scene.js`). The state has moved on by then: orders can be given while it plays.

**What a side and a swing are given** (`scene.js`). She is said to be heavy by when things happen, so these seconds are the design:

- A whole side: her districts go dark and the pipes fill one after the other before the first gun (`first`), the row goes from bow to stern (`span`), a ship that a side has killed goes up in one column of ice and water (`../pieces/plume.js`),
  and her lamps come back one by one from the bow. The next card can be laid while all of that runs; Space, or a press on the board with no card lifted, shows the end of it (`hurry` in `table.js`). One gun has none of this.
- A run ahead: `sea.js` opens a long crack before her stem while she has hardly stirred, sends a slow swell out from her shoulders, and lets the water of her lane rise and sink for some ten seconds after she is by. Nothing waits for that.
- A swing: she comes round `LAG` seconds behind the table's heading, goes a degree or two past it and back, and leans (`../her/weight.js`). The ice cracks before she stirs (`sea.js`), the eye follows after `LATE` and rests `AFTER` her. The rest of the turn
  goes on at 0.82 of the swing, so nobody waits longer than before.
- With reduced motion she turns without lag, lean or push, and there is no column and no broken ice: plates lie at once where a ship was.

**What falls on her** (`../pieces/blows.js`). A blow that is told turns before it strikes is a thing that comes. A toy says so in `see`: `falls: [{ id, by, kind, in, cells, at }]`, and the picture does the rest, in every toy the same way.
`in` counts from 3 (a hint) over 2 (nearly there) to 1 (this END); `cells` is where, `at` the middle of it. `kind` is who sends it or the blow itself: `ferry` or `chain`, two chains out of the ice along the band; `ice`, loose ice that nobody sends, slabs that stand up along the far edge of the place and go over; `depot` or `laden`, a berg on its
way through the air; `gunbarge` or `shell`, a gun ahead whose shot goes along `cells` from end to end. `id` has to stay the same from turn to turn: Her Shadow takes who sends it and the turn it lands in. When it is there, the rules say
`{ t: 'shot', id, cells, at, falls: that id }`, whether she lies there or not, and the hits after it as ever: with a hit on her it closes on her, without one on empty ice. If its sender is gone first, it sinks back. What the page paints and writes on the cells is the toy's own.

**What it does to her** (`../pieces/hurt.js`). Everything comes from the hit itself: `dmg` says how many lights burst, `cell` where that begins, `card` with no `dmg` that a gun or a Tug holds it, `card` with `dmg` that it holds a part, `lost` that it was the last it could take. A blow that was told begins in the middle of what it met.

**When a picture is drawn** (`pulse.js`). On a card that keeps up, at every picture of the screen. On a machine that needs more than a fifth of a second for one, the clock goes on by itself in steps of a tenth, so a turn lasts as long as anywhere and is
shown in fewer pictures; and three seconds after the last stir, while nothing goes on, a picture is drawn only after five times what it needs. Whatever changes the board has to go through `draw()` in `table.js`, or be a press or a move of the pointer: that is what stirs it.

**The pictures on the cards** (`faces.js`, `../pieces/cards.js`). They are drawn after the board stands, one at a time while nothing goes on, those in the hand first, and kept as `--pic` in the page's own style under `[data-pic]`: no turn draws one again. Until its picture is there a card is a plain one in the color of its kind, and it stays so with a ship that has no `sit` (`../her/README.md`).

Keys: 1 to 9 lift a card, arrows choose its place, Enter plays it. A, D wheel. W ahead. Q, E sides. Enter ends the turn. Z undoes. Space shows the end. M sound. Escape menu.
A click or a tap on a card only lifts it; the next one on a lit place lays it there, and anywhere else puts it back. For the look, change `scene.js` or `dress` of `../pieces`; nothing else draws.

`mountTable` returns `{ begin(state, grid), press(key), undo(), skip(), state, busy }`, so that a lesson can set up a position and watch what is done. `options`: `state`, `seed`, `grid`, `refresher(table)`.

`note` in what `see` returns stands over the hand this turn. A card of the hand may bring `as: { text, goes }`: what it is just now, under its own name. `options.ahead(table, future)` paints where she will be
in the table's place, under everything else; `table.scene.cast(false)` takes the sun's shadow of her off the ice.

For a toy with marks of its own: `options.marks(table, future)` is called at the end of every drawing (`future` is null while a turn plays) and draws with `table.tag(place, height, html, class)`,
`table.outline` and `table.scene`; `table.seen`, `table.sides` and `table.over` (the key under the finger) say what stands. `options.land(what, data, table)` is told of every act as it begins
(`'act'`) and of every hit, wreck and order as it lands; return true and the table does not show it itself. A `gun` event with `shot`, a strength, is one row of her side that fires alone; a side
whose shots are among the events of its own order fires at once. `undo` on a key is what the Undo button calls it. `options.rests(table)` is called after every drawing and once more when the picture has come to rest: labels are set
apart there. On an open board where the camera keeps its distance the picture moves over when somebody would lie under a card or a button.

`words` may also have `hull` (what she loses, if it is not called that), `first` (the one odd rule in a line: it stands over the hand on turn one), `turn` (how a turn goes, in order: the page behind `?`)
and `about` (a line for each deck, shown in the menu under the chosen one; a fight brings its own `about`). A fight with a `deck` picks that deck when it is chosen.

**Before the first fight** (`refresher.js`): `refresher(table, lessons, leave)` leads through positions on the table itself, one move each, a wrong one played out and run back; `pictures(table, title, list, leave)`
is a page of moving pictures made of positions and keys. Both play the toy's real states with its real rules. Put them into `options.refresher` and `options.where` and they are in the menu too. The shapes stand
on top of the file; `../fullside/lessons.mjs` and `page.js` show it whole.

A board without an edge: `export const OPEN = [9.6, 6.7]` in the rules, how many cells are seen ahead of her and abeam. The picture then goes with her and turns with her, a little late, so
that her bow is always to the right and each of her sides is always in the same place. Cells may be any whole numbers,
hexes or squares (`../shadow` is on squares). **The hand keeps its places.** A card that is laid leaves its own place empty, and the others stay where they are, under the pointer and under their numbers, until the pointer has been in the hand
again and left it with nothing, or the next turn begins. `refuses(state, uid)` gives the places that do not take a card, `[{ to: { own | cell }, why }]`: a press there says why, and after a card went back the reason stands a while longer. Whom a card can go to (`to: { id }`) is named at the rim when it lies outside the picture, and the name takes the card. `to.beside` are more places on the board where the card may be dropped.

A label made with `tag(place, height, html, class, true)` is never
hidden: when its place is out of the picture or under a card, a button or the line over the hand, it stands beside that with `data-rim` (left, right, top, bottom), and `--to` is the way to its place. `.tight` and `.low`
say that its words have no room beside it or under it. A third number in `OPEN` is the pitch, how steeply the picture looks down. Only a toy with `deals` keeps the wide column on the left.

A ship with six sides (`six.js`): `me.sides: [{ side, cells: [three of hers], on: [{ id, fresh }], fires, brings }]`, counted to port from the bow. Each cell is the place of a card. A key
with `to: { side }` and no card is a press on that side. `deals(state)` gives the next turn and the turns the wheel can still choose from, `[{ wheel: null | -1 | 0 | 1, state, events }]`,
and `before(state)` who stands before which side; they become the rows beside the wheel, and pointing at one shows that whole future on the board. Also: `fleet` for small ships that are
moved like cards, `clock: { left, of }`, a small ship with `rides: true` that goes where she goes, and `hit`, `clock`, `first`, `ends`, `hull` in the words.
`free: true` on one of them says that what she runs over on that swing costs nothing. `shoots(state)`, `{ 'port stern': 2 }`, is what each side that loses cards to this turn's shots still shoots after them: it stands on the
side and on End turn, with `words.still` and `words.robbed`. `words.ran([{ name, came }])` says on End turn who leaves when the fight is won by that; `came` is one that was only on its way. `why(state)` gives `'late'` for a fight that is lost because the time is up: End turn then says who gets away (`words.away`), and the last page how near it was (`words.left`).
`piles.of: { draw, spent }`, the ids, makes the piles beside the hand a button that shows them.

She is made in one place, `makeHer()` in `scene.js`.
A row beside the wheel has two lines at most and says how many more there are: what she runs over then, what hits her in one sum, a foe before two of her sides, and after that the rest. All of it stands there
while the pointer is on the row. A side named in a row and its three cells on her deck light up together. `words.calm` stands beside `first` on turn one when nobody is about to fire.

**How near the eye stands in Six Sides** (`frame` in `table.js`, `hold` and `nears` in `scene.js`). `sc.hold(her, places, seconds)` moves the camera as near as it can while her whole hull with its pipes, and every place in
`places` with some pixels of air for its number, stay on the free part of the page: right of the rows, under the top line, over the hand. The places are every foe, where a small one goes next, her cells of next turn and the
eight cells ahead of her. It is asked at the beginning of each turn and moves in the three seconds in which she sets off, never while somebody thinks. So she is as large as the foes let her be, and her size changes from turn to turn.
The picture looks down less steeply there (`LOW`: 0.66, on a phone 0.6). `scene.still` says that the camera has arrived. `node board/view.check.mjs` plays four fights on both difficulties, desk and phone, and holds at the beginning
of every turn that every foe's number and every cell of hers is on the free part of the page, and that each of her six sides takes a card by mouse and by finger. It takes about two minutes; `SHOT=<file>` keeps a picture of a failure.
Every foe there stands in a cell of his own colour, dashed where her hull hides it, and is seen through her as a pale shape (`g.through` in `../pieces/hulls.js`).

A board with an edge that she never leaves the middle of: `export const TURNS = { pitch: 0.74 }` in the rules. The picture turns with her, her bow is always to the right, and the rows run up and down; pitch says how
steeply it looks down (0.9 without it). While she swings nothing is previewed (`table.swings`): what is drawn then would stand where she will lie and not where she is.

**A voyage** (`voyage.js`): three fights in a row with one deck. It is in the menu, under the road, as soon as a toy brings two things in its `rules.mjs`:

    export const VOYAGE = { fights, cards, parts, mends } // cards: one pool, or one pool for each plan, and then an offer holds one of each

| | |
|---|---|
| `fights` | one entry for each fight: the id of a line-up, or a list of ids of which the voyage's seed picks one. The first is played with the starting deck |
| `cards` | the ids that can be offered. After each fight but the last, three of them lie there, and None beside them. |
| `parts` | `[{ id, moves }]`. Before the last fight three lie there on the same page as the cards, and None beside them: what carries a drawback can be refused (the owner, 2026-12-22). One of the three is always a part with `moves: true`, a new way to move |
| `mends` | how many lights come back between two fights (0 without it), or `{ regular, hard }` |
| `copies` | optional: how many come with a card, for all alike or `{ any: 2, drill: 1 }`, and the card says it ("One of it"). What was taken is handed to `start` as `taken`; `words.offer` is the line over the cards |
| `fresh` | optional: a card that has lain in an offer does not come again, whether she took it or left it. With `copies` the same card twice is four of one kind; in Full Side it won 35 of 100 last fights, another card of its plan 62, a wrong one 37. A player of Six Sides was offered twice what they had left lying. A pool needs as many cards as there are offers |
| `words.cards[id].drilled` | optional: true for the drilled form of a card, on the road. Its card has a gold edge |
| `words.cards[id].when` | optional: when one wants it. It stands under the card in an offer, and nowhere else |
| `words.seat` | not in VOYAGE but in the words: `(id, has) => svg`, her from above with the place of that part lit, for a toy where a part sits somewhere. The page shows it beside the three parts while one is pointed at or chosen |
| `deck` | the ids of the starting deck, if it is not the first of `DECKS` |

and `start(seed, lineup, difficulty, deck)` where `deck` may also be `{ deck: [ids], parts: [ids], lights }`: what she has by now. `lights` is null before the first fight. Where a part stands on her deck is
the toy's business. The names and texts come from `words.cards` and `words.parts` (`{ id: { name, text } }`). The page says what the deck is and which fight comes next, by its `name` and `about` in `LINEUPS` (a line-up may have `hard: { about, foes }`, who comes on Hard instead), and gives no advice. Undo ends there; closing the page ends the voyage.

`options.first?.(table)` is called over the board that stands already, before every voyage and before the first single fight begun from the menu (`table.opening(voyage)`): the first look, `../pieces/firstlook.js`. A toy that wants none gives `first: null`.
`options.dawn?.(table)` is called when the last fight is won, and awaited before the last page: the wall, `../pieces/wall.js`. `table.voyage` is `{ seed, leg, deck, parts, lights, offer }`, or null.
Everything but the pages runs in node, so whole voyages can be counted: `sail`, `fight`, `beaten`, `take`.

**The road** (`road.js`, `chart.js`, `marks.js`, `road.css`): the first road of a run, from her quay to the first wall: a chart of nine stops, what each stop has, and the way from one to the next. It is the first line of the menu as soon as a toy's `rules.mjs` exports
`ROAD`. The rules of it are `../../run/road.mjs`, what a toy brings is in `../../run/README.md`, the words of the stops in `../../run/words.mjs`. `table.js` plays the fights and knows nothing else of it. The chart is a guest on the board's stage (`scene.lend`): plain
ice, the cracks she can go by and the lane behind her are one shader, and a new picture is drawn only while something moves. The road is saved in the browser at every step, under the toy's title. `table.road.state` is where she is, and can be set. While she sails one line is said (`ALONG` in the words, `along` in `voices.mjs`) and nothing else is on the page; any press goes on. A line of the crew in a fight stands until the next press or until it could be read twice, whichever is later, and the ? page says the last six again.

`node grid/board/road.check.mjs [toy ...]` opens the built page and takes a road through every kind of stop to the open wall, with a mouse and with a finger; the fights are settled, not fought. It also fails when a choice of a stop does not stand whole on the page; only a list of the deck's cards may go on below the edge, and then the page says "More below". Styles of the road all begin with `.road` or `:where(.road)`, so that none reaches a fight (`run/road.test.mjs`). Who has spoken and which lines have been heard on this road: `voices.mjs`. Run it before a build goes to anybody: the tests in node open no page.

## What the address of a toy can open
- `#wall` opens the wall at once (`../pieces/wall.js`): the end of a won voyage. `#look` opens the first look: her town at night, and the eye draws back until it is the board. `#fight` opens a fight without the refresher.
- `#speed`, alone or with another (`#wall#speed`), puts a line on the page, above End turn, that says how long a picture takes on that machine. A press unfolds the whole of it and copies it. `picture` is the time from one to the next, and never shorter than the screen allows;
  `worst` the longest; `script` what the page itself works; `card` what the graphics card works, which is the number to look at. `card?` means that the browser does not tell, and the page stops now and then to find out.
- `#without=sky,town`, beside others (`#wall#speed#without=town`), leaves these out of the picture: what it costs less then is what they cost. The wall knows `sky`, `ice`, `wall`, `air`, `town` and `her` (`without.js`). The board of both ships knows `weather` (clouds and their shadows), `breath` (steam), `train`, `windows` (the small ones), and that of the instrument `town` (then it has the pitched roofs).

A guest has the stage through `scene.lend(make)`: `make({ R, cam, space, ship, her })` gives `{ frame(dt, clock), leave() }`, and until the next fight only that is drawn. Whatever the table paints hangs in two groups
which the guest hides, so it may paint as often as it likes. `../pieces/wall.check.mjs` moves a mouse over the ice and counts what is drawn, before the wall (`sixsides#wall`) and in the first look (`sixsides#look`).
`scene.home()` gives the stage back. A guest puts back what it changed of the eye's lens, for the board sets only place and size; one that begins on the board, as the first look does, reads `cam` when it is lent.

A ship takes part in the wall with `wall(p, m)`: `m` is `{ glow, house, guns, age(x), shots }` for the instant, or null when it is over: how much light there is round her, how bright her lamps burn, how full her guns to port are, the seconds since the one at `x` spoke
(below 0: not yet), and `[{ x, age }]` whose light is on her. `stays()` gives what else of hers is drawn, and `eyes` where the eye stands (`{ low, high }`, as `EYE` in wall.js). Everything can be left out. `folk()` is for the first look: where her people come out and where they stand.
In the first look with `near(p, k)`: `k` is 1 while the eye stands in her town and 0 at the board's eye, null when it is over. By it she brings her fine town and her night and hides what the fight has put on her. `eyes.first` is where the eye begins, `ground()` what of the ice is drawn.

**Three rows at the wheel.** A toy without `deals` that exports `before(state)`, `{ f3: ['port'] }` with `port`, `starboard`, `bow` or `stern`, gets them: with the pointer on a wheel order, who will stand before
which side the turn after, for port, for straight on and for starboard. On a phone the row of the order just given stands under it. What stands before her bow or her stern is dim: she has no guns there.

If the toy also exports `stands(state)`, `{ f3: { gun: 'gun 4', mute: 'Shutter', now: true, costs: 0 } }`, the rows are short: a line for bow and one for stern with everybody no gun faces there (`gun` is null), and in red `costs`, the lights nothing can save there; a line for each foe that shoots at a gun at that very END (`now`);
and all the others in one line, "and 2 later, at guns", which names a gun whose card cannot fire (`mute`). The sum of the red stands beside the name of the swing. Keep what a card can still stop out of `costs`: with that in, the first turn of a hard fight said -12, -17 and -12, and it frightened where nothing was lost.
A foe in `see` may bring `adds`, words after what its fire costs, and `says`, a line of its own in its box.