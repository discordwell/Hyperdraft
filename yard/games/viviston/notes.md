
# The pages (client/), one line each

- She is one canvas behind every page (`client/her-layer.tsx`), never made anew between pages; the pages say where she stands. What the client takes for granted of `createShip`: the canvas is see-through where she is not, her bow is to the right in `from: 'side'` (she sails right, to the city), `view.x` and `view.y` move her middle from the middle of the canvas in shares of its width and height (-0.5 to 0.5), zoom 1 fills about 0.86 of the width, `place`, `pick` are in CSS pixels of the canvas, and `set` with only another `lit` does not build her again.
- Racks as drawn (`her.ts racksOf`): containers fill them from the stern, on the bar from the left; parts that joined fill them from the bow; what is free is between. A new part takes the free one next to the parts. When none is free the page "What goes?" (`RoomPage`) asks.
- The bar shows what the board shows while she fights: the board tells `living(now, goes)`, `client/bar.ts fighting` puts it over the run's purse. A number in the bar has the room of what it becomes beside it, so nothing after it moves; the lights stand last, because "their shots +2" comes and goes after them. What the chart says of a stop is worked out in `client/stop.ts`; its card opens when the mouse has moved (`client/mouse.ts`). All of it is tested in `test/bar.test.ts`.
- Behind the page lie four fixed layers in `#hf-under`: water, sheet (the chart's sea), hold (her arms on the wrecks page, `holding.tsx`), her. Code finds them by place, so a new layer goes at the end.
- A page is laid out at 1440 wide or more; a narrower window gets it smaller (`index.tsx fitted`). A phone on its side has its own sizes.
- Three bands: the line of words, her, what is chosen from (`rest`). Nothing is written over her. UNDO stands in one place on every page and says why when it cannot.
- What cannot be had promises nothing on the bar or on her (`Choice`), and says why where its price stood.
- Pictures: `art/` holds what is baked from the ship and the painted ships, `client/art/` the painted faces, skies and log pictures (`node client/art/bring.mjs <folder> [face log sky]`). A new face wants a line in `HEAD` (`marks.tsx`): where the head is, so that the round picture cuts nobody. A signal or a seam without its picture has her in its place.
- Many cards at once (`fit.ts`, no drawing in it; the widths of the letters in it were measured in the browser, so measure again when a font changes): `below` finds the table whose letters are largest and lets it begin higher when the words need it; a card with more to say has smaller letters of its own; with no room at all they are tiles, and pointing shows the whole card. Equal parts lie as one with "×n" (`face.ts piles`), but apart where the page tells them apart.
- What a sentence of a signal gives by name (`face.ts named`) is shown as a card beside the pointer and on her. Red is what a record asks for (`asks`), never a guess at the sentence.
- A container has one colour everywhere: `racks.ts boxPaint` counts out her sixteen berths as `ship/plan.ts` does, and `test/pages.test.ts` holds the two together.
- Two pictures of the story lie over a page once, before the last fight and after it is won (`local.ts scene`, `say.ts sceneAfter`).
- The tendon from a thing to its place on her lies behind everything written (no z-index), and ends inside the band she is seen in. It goes up only from an edge with no word over it, and to a part that is not far aside: else it would lie across her, and the lit part says it alone. A part of her out of sight does not answer to the mouse.
- For looking and testing: `?still=1` a calm ship, `?low=1` a coarse one, `?hooks=1` `window.__yard.loadSave(state)` and `&seed=N`.
# HOLD FAST: decisions on the run's rules, one line each

- `rules/types.ts`, `rules/observe.ts` and `rules/fight-door.ts` are the shapes everybody leans on. A change to them is written here, newest last, under "Changes of shape".
- The laws of `yard/games/broadside/notes.md` hold: the rules know no content, every name and sentence is in one place, a step is pure, `reveals` stops UNDO.
- The page draws `run.observe(state)`: `page` is what she stands before, with everything a press would change already reckoned (`Can`: open, or why not); the key a press sends stands beside the thing or in the comment of its type.
- `chart.stops[]`: `days`, `way` and `after` say what a press costs; `open` false has `halts`, the stop she would have to make first. The gate is a stop of its own kind, spent from the start. x and y are 0 to 1 on a chart `SHAPE` (1.8) times as wide as high.
- A stop is made once: leaving a port or quiet water makes it open water.
- Days are lost on arriving, so UNDO can take back a press that showed nothing.
- A part taken off a wreck, bought, grown or lifted takes a rack (`from` is not `start`). The parts she set out with take none, so one of them going home frees none.
- Outside a fight her blood never falls under 1.
- An `ask` waits before the place she is at: a fight's end asks `wrecks`, then `aboard` or `arm`; then the chart or the seam.

## Changes of shape
- 08:23 The rules walk: `content/game.ts` gives `run` (newRun, legal, step, ended, observe) with stand-in cards, people, foes, signals and names, and a stand-in fight (`rules/stand-in.ts`). Its `see` is `{ turn, blood, containers, guard, free, hands, hand, foes, ... }` and its keys come from `legal`: draw them as plain buttons until `fight/` comes.
- A part's words, hands and look come from `tongue.card(id, way)` (`way` null, `own` or `metal`), a person's or an arm's from `tongue.personWords(id)`; names from `content/names.ts`. All of it in `content/game.ts`.
- Aboard after a hard fight: the page shows them (`ask: "aboard"`), and they are hers with the press `on`.
- 08:32 `No` has one more reason, `blood`: in quiet water with no quarter lit, a thing whose days would take all her blood cannot be done, nor a healing that costs more than it gives. (Without it she could lie there for ever at 1 blood and grow every part further for nothing.) `leave` is always there.

## Type-check, both halves (lead, 08:34)

`tsc -p games/viviston` covers rules, content, players, test. It does NOT see the client. The client, ship/, wiki/ and story/
have their own: `node_modules/.bin/tsc -p games/viviston/client` (under a second). Run both before you say a thing is finished.
Errors in a file you do not own: tell its owner, or leave them if they are in the middle of an edit.
- 08:35 THE SIEGE TIGHTENS (the lead's rule): at 30, 20, 10 and 0 lights every shot of every foe hits 1, 2, 3 and 4 harder. One table, `SIEGE` in `rules/siege.ts`, with `harderAt(lights)` and `nextAt(lights)`: the fight, the pages and the wiki all read it.
  - `FightSetup.lights` is now the quarters lit in **every** fight; the fight adds `harderAt(setup.lights)` to each shot, the run does not. `FightSetup.city` is new: the quarters that fire with her each turn, all that are lit in the last fight and 0 in every other.
  - `observe`: `siege: { harder, next }`, and `after` (on every stop of the chart, and in quiet water) has `harder` too, so a journey can show that it will tighten.
  - At 0 lights the city does not fire in the last fight, and each day costs 3 blood (`numbers.dark`).
- 08:41 She sets out with 5 arms (`numbers.start.arms`), 6 after the first boss, 7 after the second.  (`client/sound/index.ts` `grownOf` still counts from 4.)
- 08:52 **THE REAL GAME IS JOINED** in `content/game.ts`: the parts of `content/parts/`, `content/people.ts`, `content/arms.ts`, the foes of `content/foes/` with `content/groups.ts`, and the engine. The stand-in fight, its cards, foes and verbs are gone. What nobody has written yet: a part has its words and grip but does nothing (`content/parts/missing.ts`), and acts 2 and 3 meet the first act's groups. Both fall away by themselves as the real ones come.
  - `tongue.card(id, way)` now has `grip`, `places` (and `gripChanged`, `placesChanged`), `called` (what that way is called: "Slap"), `text`, `spans`. A part has no verbs any more: `book.cards[id].does` is gone (`client/handbook/parts.tsx` filters by it).
  - `tongue.personGives(id)` and `personAsks(id)` (or null): the two halves of what somebody does; `personWords(id)` is both in one line.
  - `CardInDeck.both`: it has grown both ways (Doctor Weight, in quiet water only). `ask: "further"` then offers only the other way, and its `days` follow the part that is picked.
  - `ask: "wrecks"` has `feasts`: with Ferenc Szabo aboard, eating strips as well, and `strip` alone is not offered.
  - After a boss the arms on offer are those of that boss (`book.arms[id].boss`).
  - A hard ship frees whoever is locked up in it (`book.foes[id].frees`), and so does a boss, before its arm. People of tier `ship` come no other way.
- 08:52 **The story's signals are in** (`content/signals.ts` out of `story/signals.ts`, with the parts of `parts/found.ts`), each choice tested once. New: `begins` can hold `wounded` (the next fight starts with one wound open) and `weak` (waits for the act's boss: the first hand on it counts double). `told` on a stop of the chart: a port's deals, a graveyard's things, a lifeboat's people, or where the boss is thin, once she knows. `after` on every choice of a signal: what she has right after the press. `No` has `nothing`: a choice that would gain her nothing now.
- 09:29 **A part may take an old part's place** (the lead's rule). `graft`, `take`, a port's part, a graveyard's and a signal's can now always be taken. With an empty rack the part joins at once. With none, one more page comes, before anything else that waits: `ask: "room"`, `{ card, from, container, cards }`: `card` is the part that waits (id, level, way), `container` says whether she has one to give, `cards` are the uids of the parts that joined her. Keys: `over:container`, `over:<uid>`. There is no way back but UNDO (it shows nothing new), and what she set out with cannot be chosen, for it has no rack. Two parts at once ask one after the other.
  - `Room.overboard` still says beforehand that this page will come (`graft`, `take`, `grow`); `open` is always true there. `No`'s `racks` is left for stripping alone: no rack is empty for the container. `page.overboard` in a graveyard counts how many times she will be asked.
  - Events and story: `part` has `what: "overboard"`, and a line `{ what: "overboard", id }`; nobody "goes home" by it, and nothing that waits for somebody going home hears it. `tally.replaced` counts them, `tally.overboard` still the containers.
  - `roomOf` is gone: `freeRacks(s)`, `joinedParts(s)`, `grafted(s)` in `rules/reckon.ts`.
- 09:29 Lanes are shorter: `LONG` and `PROMISES` in `rules/chart.ts` (the short way 4 to 6 days, all stops 15 to 18). Graveyards know the act: `buried(book, act)` in `rules/stock.ts`. `content/bridge.ts`, `content/awaited.ts` and `parts/missing.ts` are gone: `book.door` is `fight/door.ts`.
- 09:42 **Containers light lights** (the lead's rule): as she comes to the last stop of the run, each container still aboard lights one light again (`numbers.relights`, never over the 40 she set out with). The containers stay aboard and can be thrown. The siege and the city's guns follow from the lights she then has.
  - The chart: `after.relit` on every stop, 0 everywhere but at the last one. `after.lights` and `after.harder` have it in them, so "6 lights, and 4 for what we carry" is `after.lights - after.relit` and `after.relit`.
  - The event: `{ e: "relit", n }`, right after the days of that journey. The ending has `arrived` as before: the containers aboard when the last fight is won.
- 10:28 **Ports are cheaper, and sell better things later** (`numbers.port`). A common part, a surgery and a bucket of blood (18, not 12) cost 1 container, an uncommon part 1 or 2, a rare one 2 or 3, somebody to come aboard 2 or 3. After act 1 no port sells a common part (`port.commons`: the last act that does), and of its parts half have grown further already in act 2 and all in act 3 (`port.grown`, by act), at no higher price (`port.furthered` 0). Which parts a port of an act can sell: `sold(book, act)` in `rules/stock.ts`. `numbers.furthered` is for all other places.
- 11:16 **What is taken together is reckoned together** (the lead's rule, after player three). In a graveyard: racks first, then containers, then parts, and only for what is over does "What goes?" ask, as often as something goes. The graveyard's page has the two numbers of the line, taken from the press itself: `overboard` (how often she is asked) and `behind` (containers that find no rack and stay there); the event for those is `{ e: "behind", n }`. A signal that takes a rack from her while all are full asks as well, and throws no container by itself any more: `ask: "room"` with `card: null`, no part waits. In a port the price frees the rack, so nothing goes there. Tests: `run.test.ts`, "with the racks full, what the line says is what is gone".
- 11:41 **What an offer says is what comes of it** (after player two: "Take on 2 containers" with no rack free, and none came). A step's result has `did`: every use it said, and what each came to (`Came` in `rules/types.ts`). The words of a signal's choices and of what lies in a graveyard are made from that, by pressing it: "Take on 1 container (one rack is free)", "No rack is free: no container", "Get 5 blood back (then it is full)", "1 rack fewer: one thing goes overboard, and we say what". What waits for a fight or for who goes home says so: "Take on 2 containers, as far as racks are free by then"; such a choice is not closed any more for want of a rack.
- 11:58 **Regular: a foe hits for 0.45 of what it hits on Hard** (`numbers.foeHits.regular`, was 0.7). Measured with the best test player (TWO) after the foes of 11:43: choosing parts by looks, 0.7 won 52% of runs, 0.5 72%, 0.45 78% (129 runs, none lost in act 1), 0.4 81%; choosing by measured worth, 0.45 won all 44. No shot comes to 0. On Hard the same two won 32% (254 runs) and 81% (132). Measure again when the foes' hits change: `players/run.ts --who TWO --taste looks --difficulty regular`.
- 12:13 **The odds count what a signal names** (`wiki/odds.ts`, `unheard`): along the usual way Still Ticking is seen in 52% of runs, not 23%, and Paperweight in 19%, not never. The test did not deal signals, so it could not notice; now it does, by the rules' own `anySignal` (`rules/stock.ts`). Not counted: signals that follow from an earlier choice or from somebody going home. Those come first in the next act and take a stop from the others, so whoever sends somebody home meets fewer of the parts that signals name.
- 12:30 **Three things are dealt otherwise** (the lead, after a run was read whole). (1) Whoever goes home first writes in turn with the other signals, from the next act on (`waits` in `RunState.promises`); what a choice promised still comes before any other. (2) Of what lies in a graveyard beside the parts nothing comes twice in a run before all of it has been seen (`shown.salvage`). (3) Wrecks of one kind are dealt round one row of their parts (`layWrecks`): the second first shows what the first did not. A ship that stands in no group and is only called (Clerk, Porter, Pigeon) shows as many parts as after a plain fight, after a boss too; the Clerk and the Porter carry three. A group with two of a kind therefore shows more different parts: the sums are in `fromFight` and `onWrecks` (`wiki/odds.ts`).
- 12:35 `USUAL` (`wiki/usual.ts`) is counted again on this dealing, from 363 runs, and the long check was made on it: 40,000 runs, widest gap 0.64 points, so `CHECKED` stays at 0.7. Along this way Still Ticking is seen in 56% of runs and Paperweight in 19%.
  - New on the pages: `gets` on a port's deal (the blood she would really get; 0 for all other goods), `gives` on each card of "Who goes home?" (what was promised for it, as it comes out if this one goes; "" when nothing was). `after` on a signal's choice is exact and can replace `willOf` in `client/pages.tsx`.
  - The event `behind` comes after a won fight as well, when what was put on her stacks there finds no rack.
  - `bloodMax` is said "She can hold 10 more blood". `tongue.words(uses)` without `came` says it as it is written, for the wiki.
- To the pages: `client/say.ts` holds `wilfAboard` false for ever once somebody has gone home; he can come back (`people` has `wilf`), and then it is true again and `wilfHome` is not.

## The fight (`fight/`)
- 08:36 **`fight/HOOKS.md` is there**: how a part, a person, an arm and a foe are written, the hooks and their order, the verbs, how to test one. The exact shapes: `fight/types.ts`. The engine behind it is being written now (about 08:55); write records against the types until then: `tsc` checks them.
- The names of parts stand in their records (`name`), so that a part is in one place; `content/names.ts` will read them from there. Foes' and people's names stay in `names.ts`.
- **hooks wanted** (one line each, with the part that wants it; all asked for until 08:56 are in, see `HOOKS.md`):

# The fight's page (client/fight/), what it leans on

- 08:46 It takes the place of `Table` through `FightBoard` in `client/fight.tsx` (I hand over `board` from `client/fight/board.tsx`; the page builder keeps `FightPage` and the seam). It wants the whole window's height under the bar and keeps the foot's UNDO and END TURN at the lower right.
- **To the fight's engine:** the board tries things before the player lets go: it calls `book.door.legal`, `step` and `forecast` on what it was shown. So `see(f)` should be a state the door itself takes: `f` with `deck` put in the order of its ids (its real order is hidden), a fixed value in place of the real dice, everything else as it is. What a try draws or throws is then not the truth, so the board never shows it: it says "draws 2", and all other numbers are exact. If `see` has to be something else, tell me and I ask for the state another way.
- The board plays `events` in order. It knows the toy's names (`rules.mjs`): `grab throw put letgo strike hurt break squeeze knit bleed drink grow gun land lob block wound claw slip gone draw`. New names are fine: one it does not know is passed over, so say them here with their fields.

## Stopping things (lead, 08:45)

Stop only what you started, by its PID. Never `pkill` or `killall` by name: several of us run files of the same name (it happened at 08:38).

# Foes (content/foes/, content/groups.ts)

- One record a foe, id as in `story/ships.ts` (and `clerk`, whom the first boss calls). Numbers are Hard's, before the siege. `groups.ts` says over each group how its questions pull against each other: keep that when a group changes.
- The Bailiff leaves the turn after he has taken something, so a container buys him off: that is meant. So is breaking a Fireship by squeezing it, for its wreck.
- The first boss counts her grabs, passes and throws of this turn in `s.did`, less those done late as the turn began (`f.memo.late`, set in its `turn` hook). A new verb that uses a hand's act has to be added to `asked` in `bosses.ts`.
- 08:52 Hands to Yourself pricks nobody while it is caught: the second way round it, for a deck that has nothing left to throw.
- `graze` (`foes/common.ts`): a small loss every turn that no hand, no container and no catching stops, said in the ship's own words. It is there because a perfect turn made whole fights free: raising the shots moved the worst tenth of fights and left the middle one at 0. Raise it by 1 at a time: it comes every turn of every fight.
- A boss calls somebody every second turn. Every third left two turns with nobody new, and a hand that holds everything still won by the fourth.
- By the Roads each group takes away one thing a grown deck relies on (the line above it in `groups.ts`), and there is a way round it. Harder shots alone made those fights a coin toss.
- The dreadnought's Windows plan a shot every turn, and its own `turn` and `look` darken all but the lit one. A part that shows the turn after next therefore sees every Window fire.
- Relief takes over what the broken ship does on its turn (`JOBS`), not how it is built. A new act 3 ship that brings an act of its own needs its line in `JOBS` and in Relief's `does`.
- A ship that need not be broken (`meek`) has to say so in its text: the fight page does not.
- Catching a ship stops all it does. An act that goes on (`always`), or a hook that works on, has to stand in the ship's line with the words "even caught" or "caught or not": the board, the wiki and `test/foes.test.ts` read those words. Relief drops `always` from the job it takes over.
- "What it holds", in a part's words, is a thing, a ship or a wound. A part that answers a shot does nothing for a wound, so it says "a thing or foe it holds". A part that makes a ship bleed says "while no hand is on it". Two players counted on the looser words.
- A boss says who is coming in its own words (`calls`), in the turn at whose end they come. A ship's line states facts and gives no order.
- What a strong deck feels, measured with whole runs: a pull that takes three hands, one ship more in the group, and scraping. Larger shots alone do nothing to it: it holds or shoots down whatever would fire. More hull and pull also widens the gap between somebody who knows the parts (about 80 in 100 win on Hard) and somebody who doesn't (about 26).
- Least Said lets a big hurt through for a little instead of refusing it: refused, 6 of 60 decks could never end the fight.
- We Don't Do That Here forbids one thing at a time. Two at once, once it was half gone, locked weak decks in for 13 to 25 turns.
- **Act 1 is to learn in** (the lead, 2026-12-22, after two people met the Wrecker with two Tagalongs as an early fight). The shots of its ordinary ships are about a fifth smaller, those of its prison ships a little; hulls, pulls, scrapes and the boss are as they were. In act 1 the three fights nearest the way in are `soft`, not only those beside it (`gentle` in `rules/chart.ts`), and the four soft groups are those that cost the dullest test players (TEND, PLAIN, KEEP) least. The quick player gets past act 1 in 86% of runs knowing the parts and 76% by looks; what it still dies of is the boss, on purpose. If the number in `gentle` changes, `BESIDE` in `wiki/odds.ts` has to be counted again.
- A Tagalong that a hand of hers holds stays in reach, though the big ship has come free again.

# Her arms, the ships of the three peoples, and the shields (ship-painted/)

- Arms and ships are paintings with a relief beside them (`art/<kind>/<name>.webp` and `.relief.webp`), bent and lit in WebGL 2 on a canvas of their own. Take the drawings with `takeArms(host, name)` and `takeHulls(host, name)` from `ahead.ts`, never with `createArms` or `createHulls`: they outlive a fight, so the next one has its pictures at once.
- `ahead(cast)` fetches and uploads quietly, wherever there is time (title, chart). `ready(cast, most)` settles when all of them can be drawn, after `most` ms at the latest; a fight opens then.
- **Arms** (`limb.ts`): a `Reach` (`client/fight/arms-types.ts`) says where each arm leaves her, where its palm is and how it does. Hands by name: `HANDS`; the pool's `looks` and the ship's kinds go to the nearest (`NEAREST`), the parts seam and sling, by their id, to their own (`OWN`).
- `root`, `out` and `tone` come from `under(x)` of the 3D ship. With `out` her skin swells round the root: a shoulder, at most two palm sizes to each side, because her wounds open between the arms. `tone` turns the painted skin to the colours of the ship's own (`grown()`; the ship's are in `ship/look.ts`: change both). Without `out` there is no shoulder.
- What an arm wears on its upper part comes from `Reach.arm`: a kind of arm has its number in `WORN` (`limb.ts`) and its drawing in the arm's shader. `lit` and `tired` change the colour the skin has at this `tone`, never the painting's own: it is pale, and shows as pink plastic on a grown ship.
- **Ships** (`hulls.ts`, the light in `hull-light.ts`): whose a ship is comes from `client/peoples.ts`, and how its people fire, strain and cool from `MANNER`. `gun(id)` is where it fires from: `gun` in `art/index.json`, and without one the end of it that points at her. What it shows of how far on it is (`how`, `marks`) is read off the fight in `client/fight/shows.ts`. `hullPicture({ kind, id, wreck, hurt }, w, h)` gives one ship alone as a data URL; the same `id` is torn the same way everywhere.
- `there(kind)` says whether its picture has come: no ring or number without it. The last ship is drawn behind its shutters whatever order the page gives (`inOrder`).
- **The shield** (`shield.ts`): everybody has one, 3 to 4 m off the skin. Its outline is a field of distances made from the picture's own alpha when that comes, so a new ship has its shield without a line of code. It is drawn over the arms, so that a hand in it is seen through it.
  - It cannot be seen until something touches it, but for a hair of sun at the upper left. All light is where the touch is. A light all round makes a bubble of it, which was tried and is wrong.
  - Something fast lights it and stops dead (`stops`). A hand dints it round every finger and is let in (`hand`). A slug crawls through (`closes`). At the end of a turn two of them rub (`rubs`). When a ship breaks, its shield goes out before the hull tears (`LATE`).
  - Hers (`client/fight/aura.ts`) is taken off her own canvas two seconds after her shape has changed, and follows her ribs after that.
- **Slugs** (`shots.ts`) set out `LEAD` before the event that says where they hit (`play.ts` looks ahead), so that they can be slow and the turn takes no longer than it did.
- **New ships**: a line in `craft-list.mjs`, then `node ship-painted/craft.mjs <painted> <modelled> [id ...]`. A ship without a line there is drawn from its old picture. **New hands**: `node ship-painted/prep.mjs <folder with webp/hand> [name ...]`. Never two at once: all write `art/index.json`. An open hand closes by its `JOINTS` (`hands.mjs`) unless a shut one is painted too. A hand whose narrowest place is not its wrist needs its wrist and palm in `SEAT`. Not painted yet, and made from the other paintings: the hands sling, jaw, eye, shield and bell (`hands.mjs`).
- **A shader that does not compile takes her arms away without stopping the build**: the fight then draws the plain ones and says so in the console. Look at a fight before the file is saved where others build from. Every program has to be drawn once when it is made, or the first shot of a fight stands still for most of a second (a test counts them).
- Both draw at the pace the page can keep (`Sheet` in `gl.ts`, with `ship/watch.ts`) and rest when nothing moves. In reduced motion they stand still.
- The bench: `node ship-painted/build.mjs --serve 5199`, then `bench.html`; `&tone=0..1` grows her, `&again` is a second fight, `&scene=` is one of `fleet`, `caught`, `fire`, `break`, `rest`, `hands`, `grab`, `stops`, `rubs`.

# The wiki (`wiki/`, `client/handbook/`)

- One book in two places: `<Handbook>` in the game (`over.tsx`), and a page of its own from `node games/viviston/wiki/build.ts [--out DIR]`: `index.html`, and its pictures in `pictures/` beside it. Every page is made from `content/` and `rules/`; `wiki/source.ts` is the one file that reads them.
- It says what is, never what is good: no advice, no "goes well with", no ranks. A surprise stands behind a press (`Shut`) that says what kind of thing it will show: how the last ship fights and who stands beside it, who is locked up where, what comes of a signal later, the endings.
- **A new or changed part, person or arm needs its lines looked at**: `wiki/exact.ts` (the rule in full, for each way) and `wiki/rulings.ts` (the smaller questions). A new word of the fight goes into `WORDS` in `wiki/fight.ts`, with the forms sentences use; a new rule of the run into `RULES` in `wiki/words.ts`.
- `QUESTIONS` in `wiki/words.ts`: each answer is played by the rules in `test/wiki.test.ts`. A question without a proof fails there.
- A foe's sheet is read off its record: `wiki/sheet.ts` asks its plan for 24 turns with nobody's hand on it. What being caught does not stop is not said again there: the ship's own line has to say it. What its line leaves open stands in `EXACT_FOES` (`wiki/exact.ts`), and each entry there needs its proof in `NAMED` (`test/wiki.test.ts`).
- The end of an act is called what the chart calls it: `endOf(act)` in `wiki/source.ts`, "The way out" and "The berth". "Boss" is still found by a search, and is said nowhere on a page but in the line of a thin place (`BEGIN_WORDS`).
- What a ship fires is said as it begins, and once above the list that its own line can change it.
- Pictures come from `art/` by id (`part/`, `person/`, `arm/`, `foe/`): one that is missing leaves a mark, so bake it with the part. Under 140 px a ship is drawn as its outline, which is also what stands on the chart.
- What stands behind a press is decided in one place, `holdsBack` in `wiki/pages.ts`: all of the last ship, down to its name, and the turns of the Windows beside it. The ships at the other two ways out lie open like any other (the lead, 2026-12-22). A signal is found by its name only. The test looks for either in every title, hover and search text.
- Inside a run the wiki marks what is hers and can show only that: `<Handbook run={props.model.obs} />` in `client/index.tsx`, counted in `wiki/hers.ts`. Without `run` it shows none of it.
- A caught ship does only what its line says it does "even caught" or "caught or not". The wiki quotes these two wordings, so a ship's line has to use one of them.
- The odds (`wiki/odds.ts`) are worked out, not rolled. The test deals the test players' way with the rules' own functions and holds the sums against it. The long check is `WIKI_RUNS=40000` before the same command (5 minutes, one core); it prints the widest gap. The page quotes it from `CHECKED` in `wiki/usual.ts`: write there what the last long check said.
- Measured, so to be measured again: `USUAL` in `wiki/usual.ts` (the test players' way) when they go another way, and `BESIDE` in `wiki/odds.ts` (how many fights lie beside the way in) when the lanes change. The test says when `BESIDE` is far off.
- `.hb-body` has a layer of its own (`will-change`) because Chrome leaves a band unpainted when a tall page gives way to a short one.

# Measure first (parts whose value is in doubt, the most doubtful at the head)

- **Good Riddance** (`goodRiddance`, both ways): +3 for each hand that let go, and any hand can grab and let go for nothing.
- **Green Thumb, Hothouse** (`greenThumb+metal`): doubles for as long as another hand holds it: 5, 10, 20, 40, 80.
- **Hug, Smother** (`hug+own`): won no more than plain Hug (81% each, 48 fights of act 1, two copies).
- **Keep Dry** (person; added by people D): 57 blood left of 60 against 47 with nobody aboard, and a container fewer a fight (19 fights of act 1). Too strong?
- **Fatoumata** (person): one more hand each turn, but what she takes is often the only wreck of the fight: 9 wrecks paid in 19 fights, 25 with nobody.
- **The Night Watch** (arm, first boss): its hand squeezes twice a turn since 09:14. Look at Great Arm in it with Mother on it.
- **Ifeoma** (person): she never woke in 19 fights begun at 60 blood. Measure her in a run, where blood is short.

## Tests that import the page

A test that imports anything under `client/` or `ship/` cannot be checked by this folder's `tsconfig.json` (no DOM, no React): put its name in
`exclude` there and in `include` of `client/tsconfig.json`, beside `stage`, `foretell` and `ship`.

# What is said (story/said.ts), one line each

- Two ask for lines and nobody else does: `client/say.ts` (`answer`) for a press outside a fight, `client/fight/speak.ts` (`speak`) for an act in one. Both are pure: what was said before is handed in, and which line comes is a hash of the board, so UNDO does not deal it again.
- `SHE_SAYS_IN` has the lines of act 2 and of act 3, said there before the ones for every act. In act 3 she names nobody. A new moment goes into `SHE_SAYS` first, and into `moments` or `heard`; `test/speak.test.ts` fails for a line that is said nowhere.
- Counted over 60 runs (2026-12-22): 40, 42 and 45% of the presses outside fights bring a line, by act; in fights she speaks in 32 to 46% of turns and they in 33 to 42%.
- The last ship: its six departments in order, one a turn; as it is half gone, `brokenOpen`; then the Provost's three. Nobody says beforehand that they are one man.
