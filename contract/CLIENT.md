# The fight screen on the new engine: the plan

Written 2026-12-22 for the four or five builders who join `yard/games/pelagic/client/` to the new rules.
Line numbers are `origin/play/pelagic-b` at f732c6395; read a file with `git show origin/play/pelagic-b:yard/games/pelagic/client/<file>`.
Engine shapes are `pelagic/told` at d69795289, `mechanics/`. It still moves; the names here should stand.
FIRST = needed in the first build he opens (new starter, Bones and Rise commons and uncommons, stones, ink). LATER = not, with what must not be built against it.

What stands, whatever changes: his words in `reference/pelagic-screen.md`. In short:
one open attack box, and defenders swim up and draw a line; kin wait below the hunter; everything is power/toughness; two green buttons on the seabed;
numbers in sight always as in its table, the working only with MATH or a hover; the promised numbers stay while the turn plays; losing and dying have their own colour;
six fish and six kin cover no number; drag, tap then place, or keys; UNDO names what it takes back; nothing needs text to be understood.
One thing there is replaced by his later word: ink was a button with a price, and is now cards given to Maren.

## 1. How the screen is cut today

### The files
| File (lines) | What it owns |
|---|---|
| `index.tsx` 94 | Puts the parts together for the shell (`defineGame`). `sort` (81): the shell's look panel, with the let-go word fixed at "BOTTOM". |
| `shape.tsx` 576 | The contract: `KEY`/`readKey` (38-71), `PgState`, `TurnView`, `Outcome`, `After`, `PgObs`, `Local`, `mechOf` (331), and the page names `FIG`, `ZONE`, `DROP`, `CONTROL`, `VALUE`, `GLYPHS`. |
| `engine.tsx` 406 | The pack's engine wrapped with a draft of the end of turn: `redraft` 53, `legalOf` 95, `clientStep` 129, `packStep` 145, `stepOf` 156, names 173, `keptBy` 320, `undoSpan` 333. |
| `turn.tsx` 423 | Reads the engine for the page: which orders are legal (`turnKeysOf` 112), who blocks (`blocksOf` 157), numbers while a fish is held (`ahead` 195), the turn's outcome (`outcomeOf` 217, `strikesOf` 273, `afterOf` 322), the gang (`gangOf` 408). |
| `slice.tsx` 51 | What the page holds and never sends: `aim` (card picked up), `pick` (fish picked up), `scene`, `removal`, `kept`. |
| `undo.tsx` 116 | The UNDO control and its words. |
| `fight.tsx` 790 | The page round the water: hand, sources and mana, ink button, MATH, END TURN, spend step, piles, keys (745-790). **The rule for playing a card** (50-105, 525-560). |
| `table.tsx` 318 | Layout and sizes, status and intent chips, `presentedHand`, `sceneOf`. |
| `cards.tsx`, `skin.tsx` | A card's face, its cost marks, its practised form. |
| `after.tsx` 62, `body.tsx` 56 | The sentences behind the numbers; "2/3" in its box; a kin's line. |
| `gestures.tsx` 62 | For checks and players: which drag or press makes each legal action. |
| `beats.tsx` 319 | Turns the engine's events into moves with a length (`MS` 33, `clashOf` 136, `eventBeats` 190). |
| `board/board.ts` 228 | `boardOf(m, held)`: the whole fight as data to draw. Everything in the water reads this. |
| `board/live.ts` 210, `board/hold.ts` 52 | What is held and where, shared by page and stage; which place is under a held fish (`placeAt` 23). |
| `board/stand.ts` 225, `measure.ts`, `size.ts`, `pins.ts` | Where each creature stands, the lanes and guard spots, sizes, numbers riding on animals. |
| `board/scene.ts` 1130 | Every creature as an actor that moves: `sync`, `play` 343, `own` 388, `direct` 583, `flow` 899, `light` 1094. |
| `board/draw.ts` 368, `skin-paint.ts` 744, `cast.ts`, `sea.ts`, `stage.tsx` | Paint: zones, lanes, green buttons, ink clouds, arms; the 3D animals; the canvas. |
| `board/water.tsx` 674 | The page's parts in the water: plates, lives, the fish's grab and drop (209-297), places as buttons, MATH. |
| `stops.tsx` 685, `shop.tsx` 275, `gang.tsx` 228, `views.tsx` 324, `bar.tsx`, `grid.tsx`, `behind.ts` | Pages between fights, the route to each, the run bar, the map. |
| `facts.tsx` 636 | What each page says as numbers, and the scripted frames the checks draw. |
| `words.ts`, `glyphs.tsx`, `art.tsx`, `flat.tsx`, `intro.ts`, `hard.ts`, `credits.ts`, `dress.tsx` | Words, marks, pictures. |

### A drag becomes an action
- A **card**: `dragCard` (fight 540) calls the shell's `startDrag`. Every element with `data-drop` is a target. Let go: `dropCard` (102) finds the play, `send({kind:"act", key})`.
- A **fish**: its own grab in `board/water.tsx` 209-297. `live.over` asks `placeAt` for the order under it; let go sends `order:<id>:...`, a key of the client that changes the draft only.
- The store's `press(key)` goes to `engine.step`. **It never checks that the key is in `legal`**, and `stepOf` hands a pack key to core's `legalAction`, which accepts any play or act the module takes, listed or not. So a set of cards she marks herself needs no new plumbing. Only `ActionButton` wants a listed key.
- END TURN sends the draft as one payload. Over the hand's limit it opens the spend step first.

### The engine's answer becomes motion
The step's log goes through `cues` (beats 306) as beats. A beat `own` is a move of the stage's (`eat`, `lunge`, `land`, `die`...) and `scene.own` acts it. While END TURN plays, `boardObs` keeps the turn that was promised (board 105-125).
A press or Space during a replay plays the rest at 4 times speed, a second one ends it; a new action ends it at once (shell store `skip`, `press`).

### Undo
Each step pushes the state before it if `undoable`. `keptBy` keeps a step that drew, showed, shuffled, revealed a move or brought a kin, and any action not in `UNDOABLE` (294: play, chooseCard, doneChoosing, scryPlace). A kept step empties the stack.

### The numbers while something is held
Only for a **fish**: `ahead(t, follower, order)` (turn 195) asks the engine about the draft with that one order changed, keeps the answer by key, and `boardOf` draws it.
For a **card** nothing is worked out: its foes are ringed and no number moves.

### The rule for playing a card, as it is (the shared hand takes it from here)
Keep this whole. It is in `fight.tsx` 6-9, 54-105, 530-560, 745-790.
1. **Drag.** Press a card that has a legal play and move 6 px: it is lifted. While it is held, every foe it can go to is lit. No drag starts while a replay she did not start is running.
2. **Let go.** Over nothing: it goes back to the hand. A card without a foe plays wherever on the water it lands, a foe under it or not. A card with a foe plays on the foe it lands on. On open water it plays if only one foe is possible; with several it stays picked up, its foes ringed for a press.
3. **Press.** A press never plays a card. It picks the card up; a second press on it puts it back. The next press on a lit foe plays it there; for a card without a foe the whole water is the button. By touch that first press also shows the card's face.
4. **Keys.** Enter on a focused card plays it when it has exactly one play, else picks it up. Escape puts it back.
5. A card no play takes is not picked up; its tip says why. Right click and a long hold are the shell's (upgrades). The fish a card brings swims in from where it was let go.
6. In the spend step, or while a card asks for cards, a press marks and nothing is played.

**Where the new rules change it (TELL THE HARNESS LEAD):**
- (a) A thing to drop on is no longer only a foe. It can be one of her fish, a laid source, a card in the hand or the spent pile, or Maren. Rule 2 reads "thing" for "foe".
- (b) **A card with no play must still lift**, since any card may be given to Maren as ink. Rules 1 and 5 change: a card stays down only if it can go nowhere, Maren included.
- (c) A card may ask for "any number". Then a drop or a press on a thing **marks** it and the card stays up.
- (d) Some cards may be let go with nothing named, or with some marked. Such a card stays up on its first drop on open water, as one with several foes does today, and then **a press on the water lets it go as it stands**. Today that press does nothing for a card with foes.
- (e) A card may have two ways to be played on the water (whole or young): two places are shown.
- (f) What a card will do is shown while it is held, by what it is held over. So the hand must tell the game what is under the pointer all the time, not only at the drop (`drags.get().over` has it).
Unchanged: a press never plays, the second press puts back, over nothing goes back, the peek by touch, Enter, Escape.

## 2. What breaks

The given command (`tsc -p games/pelagic/tsconfig.json`) does **not** include the client. Use, from `yard/`:
`npx tsc -p games/pelagic/client/tsconfig.json --noEmit` and `npx tsc -p games/pelagic/client/test/tsconfig.json --noEmit`. On `pelagic/value`: 80 errors in the client, 6 in `skin/`, 27 more in its tests.

### By cause
| Cause | Where | Mend |
|---|---|---|
| **Old ink** (`payload.ink`, `mechanics/ink/*`, `inkOf`, `INK`, `INK_EV`) | shape 27; engine 66, 134, 148, 251; turn 24-29, 55, 127-131, 249; board 209; and `InkButton` fight 291-335 | Delete: `KEY.ink`, `TurnView.ink`, the button, its slot in `layoutOf`, `Board.ink`, `maren.bill`. New ink is 3.4. |
| **Tend** (order `"t"`) | hold 35-37; live 165, 168; scene 669-685, 1097, 1115; stand 155; draw 102, 307; water 49, 284, 396; fight 745; engine 191; turn 89; beats 222 | Delete the order. Keep the drawing of the second green button for Act (3.6). |
| **Exports moved or gone** | turn 23, 25: `kinBlocks`, `strikesAhead` are in `fall/block.ts` now; `byJoined`, `keywordN`, `survivors` are gone; shape 26: `StrikePart`, `StrikerAhead` in `block.ts`; cards 12 and skin/ui 4: `costOf` is gone | Import from `block.ts`. `StrikePart.by` is only `power`, `shoal`, `first` (water 612 `partsOf`). A face's cost is `faceAt(card, tier).cost`; `faceAt` takes the card and tier, no game. In the hand draw `HandView.cost.now`. |
| **Fields gone or renamed** | `glowing`, `rivalSources`, `rivalHand`, `dealtAgain` (fight 620-624, board 225, turn 277); `bites` is `growth` (scene 718, 774, turn 304); `stings` is `threads` (water 509); `ShownStrike.times` (turn 277); a source's colours sit on the card's face (cards 43) | Delete the rival's counts. For `glowing` read `hunter.dark`: whether its numbers are hidden now. A hunter that strikes twice has two entries, `h` and `h2`. |
| **The balance button, clean-out word** | turn 20, shop 24, gang 163; terms `button`, `cleanOut`, `atGlow`, `twice` (table 200, 213) | The button and the strip go: plain sources follow the deck. The clean-out stays until the collection is switched on; use term `cleaners`. |
| **The shell's undo** (trunk, 2026-12-22) | undo 16, 63: `UNDO_KEY` is gone from `UndoButton.tsx` | `undoKey()` from `packages/shell/src/app/machine.ts`; the button says UNDO under its arrow. |
| **What comes next** (the shell, trunk 615a1c066) | index: `GameClient.nextPictures` | Pelagic's animals are drawn by code, so it has few pictures to fetch: give the few there are, nearest first (step 0: an empty list if there is none), or it goes by the wiki's order. |
| **The sound** | index: `audio: null` | `audio: pelagicAudio<Shape>(bedAt(game))` from `../audio/play.ts` and `./audio.ts`; the beds are built by `node games/pelagic/audio/build.ts` (45 s, ffmpeg): name them in `audio/table.ts` so the site's build makes them, and change `client/test/words.test.tsx:145`. |
| **`skin/`** | ui 4, 163; windows 4, 189, 248 (`Clause`, `Face.does`) | Same as the cards. |

### Compiles, and is wrong
1. **`mechOf` (shape 331) returns null unless both `mech.fall` and `mech.ink` exist.** The whole fight page is blank until this is mended. First line to change.
2. `readKey` (59-71), `KEY.order`, `withOrder` (turn 69), `useHeld` (water 54), `placeAt` know no `r`, no `h2`, and no guard beside `s` or `e`. `Number("h2")` is NaN.
3. `playsOf` (fight 54) keeps key and foe and drops `how`. Every card with a way or a thing shows as "one play, no foe": Enter and a drop on the water take **the first listed way**, so Sinking sinks her biggest.
4. `FallView.order`, `guards`, `strikes[].guards`, `blocks`, `kin[].blocks`, `eats`, `fallAfter`, `reaches` are read for the orders the **game proposes**, not for hers. On her turn use the draft (`kinBlocks(es, s, draft.orders)`, `endAhead(es, payload)`). See the first line of section 5.
5. Strikes are keyed by foe in `strikesOf`, `After.hunt`, `scene.own` and `past.struck`. A frenzied hunter's two strikes fall into one lane. Key by `ref`.
6. `laneWays` (stand) sends an `h2` down the hunter's own lane, on top of `h`.
7. `clashOf` lands all of her strikes at once. They now land one after another, and one can sink what the next would have met.
8. `UNDOABLE` and `OWN` (engine 294, 344) lack `mech`: an Act, an ink and the stones could not be undone, and a press would skip her own replay.
9. `spend` counts with `handExtra`. A fish told to rise comes to the hand too: use `mustSpend(es, s, orders)`.
10. `Fish.fresh` means "may only guard or wait". Now a new fish may rise, and a Quick one may do anything. Read `ready` for strike, eat and Act.
11. The look's let-go word is always BOTTOM (index 81). Feather Star's go to the spent pile.
12. `nameOf` strips `(${fallTierWord(0)})` (engine 212). `fallTierWord` is to answer null for the plain tier; then drop the strip.
13. Status chips: `grabbed` is gone, `stung` is new (table, board `does`, draw's grabbed arm, facts' `withStatuses` frame).
14. `packOf`/`policyKey` in `facts.tsx` play the first listed way and never choose stones, so the walked frames stop at the first fight of Act 2.
15. `afterOf` (turn 322) rebuilds numbers from old event shapes. `Told` says who, whom and why for each; read that.

## 3. What the new rules need

### 3.1 One question for everything held. FIRST, before all the rest
The page asks the engine one thing: "what if this key?" `ahead(game, state, action)` (`fall/ahead.ts`) answers with every event, its cause, and the state after. 0.2 ms a card, 2 ms an END TURN (told's measure).
- `turn.tsx` `ahead(t, held)` takes a fish's order **or any key** and returns the same shape. For a key: run it, carry the draft onto the state after with `redraft`, then ask END TURN from there. `boardOf` draws both the same way.
- What joins stands in the water as a pale shape where it would stand; what sinks pales in the dying colour; numbers read `now → then`; mana and food show what is left.
- **What is not known.** `unknown.draws` cards would be drawn; from event `unknown.from` on, a number may come out otherwise. Those numbers wear the sign the screen has for a hidden move (`doubt`). The drawn cards show as face-down cards at the hand's edge. The stand-in cards in `after` are never shown or named.
- A card that opens a look (Goatfish, Feather Star) stops at the look, so END TURN cannot be asked from there. Show the play alone and keep the turn's numbers with the sign.
- `boardOf` for a dark hunter: `blind` lists the foes that may do more.

### 3.2 A card that names something. FIRST
Step 2 has these: a foe (Nip, Bomber Worm); one of her fish (Sinking, Spawn and Die, Cannonball, Undertow, Jet Away, Carve the Marrow, Argonaut, Barrel Shrimp, Cleaner Shrimp, Warm Silt); a spent card (Old Bones, The Bones Rise);
any number of fish (Down They Go, Undertow+, Jet Away+), of hand cards (Feel Around), of sources (Squat Lobster). None names only a kin yet; `kin` and `any` come later and need nothing more.

**One gesture: drop the card on what it is for.** The rule in `play.ts` (new, pure):
- *Dropped on a thing it can name.* If it asks for one, that is it: played. If it asks for any number, the thing is marked (again: unmarked), the card stays up, and the numbers follow every mark.
- *Dropped on open water.* It asks nothing, or there is nothing to name: played. It must name one and only one is there: played on that. Else it stays up with its things ringed; press a thing to name it, or the water to let it go as it stands, where it may.
- What "as it stands" does is the engine's: a follower that must name one picks for itself (Bomber Worm: the hunter); one that may name none does nothing more (Argonaut, Barrel Shrimp, Cleaner Shrimp). While it is up, the water shows it.
- *Things not in the water.* Laid sources ring where they lie. Hand cards mark as in the spend step. For the spent pile, lifting the card opens the pile as one row of the cards it can take, just over the hand; drop on one, or press it. It closes when the card is let go.
- Engine: `HandView.asks`, `HandView.aims` (`foes`, `followers`, `cards`, `sources`) say what rings. Key: `play:<card>[:e<foe>][>how]`, `how` written only by `howText({way, things})` from `mechanics/how.ts`. Never build the text by hand; where it is empty leave the `>` out, or core refuses the play.
- Whether a choice is legal is `ahead(t, {key}) !== null`, never the `legal` list: the menu leaves out sets, and the way where a follower that must name one is let go without.
- Code: `play.ts`, `fight.tsx`; rings on fish in `water.tsx` (`data-drop="f<id>"`), on sources `s<uid>`, on cards `c<uid>`.

**The look**, answered in the fight: the shell's shared panel, as it is. Only the word for where the rest go changes (2, item 11). FIRST.

### 3.3 Whole or young, a full floor, a guest
- **Young. FIRST** (Wreckfish is in the starter). While it is held over the water, two places show, as the two green buttons do for a fish: a large bubble with the grown body and its cost, a small one with 1/1, its cost of 1 and the food it needs as empty dots. Drop in either. If only one can be paid, only that one shows and all the water means it. `HandView.young {cost, food}`; `how` = `young`. On the floor the fish wears the dots still empty (`FollowerView.young`), and eating fills them.
- **A full floor. FIRST.** No new gesture. While the card is held, the one who goes pales, from `Told` `room` (its `n` is who sinks; the newcomer's `join` comes before it, the `sink` after). Read it from `ahead`, not from `HandView.room`: a card that brings two fry moves two. The seventh is drawn in the place it would take. The newcomer itself may be the one that goes: then its own shape pales.
- **Guest. LATER.** Dropped on a host it goes aboard (`how` `on=f3`, hosts in `HandView.aboard`); on open water it joins by itself. Do not build against it: a drop on a fish must be read from the card (ask or aboard) and never mean "ask" alone; a guest may ask as well, so `way` and `things` are two fields; a fish's plate must leave room for two small riders (`FollowerView.guests`).

### 3.4 Ink. FIRST
- **Lift any card and Maren holds out arms**, as many as this ink still needs (`fall.ink.takes`). Drop the card on her (`data-drop="maren"`), or pick it up and press her. No button and no price.
- Held over her, the card shows its cloud: Glow flashes over every foe, Drift puts a ghost at her side, Heat puts its damage on every kin and the hunter, all from `ahead` on `mech:fall:ink:c12`. The colours are in `HandView.clouds`; a card of two does both.
- A card of no colour (`clouds` empty): over Maren three small pearls show; drop on one. By press: Maren, then a pearl. Key `ink:c12g`, `d` or `h`, by `actText`.
- When she needs two or three, the first card stays in an arm (`Local.arms`, sent to nobody) and can be dragged back; the arms still empty stay out. The last card sends the one key. With a card in an arm, the next shows both clouds together. The engine refuses an ink that is short of cards, so the first of two shows its cloud's picture from `clouds`, with no numbers.
- `ink.done`: no arms this turn. A hand with too few cards: no arms. One UNDO gives all of its cards back.
- Drawn by `skin-paint` `inkCloud` (200) and `dazzle` (662), which are there; "stops" and "halves" go. The ink toy in `toys/ink/` is the pattern once he has tried it.

### 3.5 Rise. FIRST (Lanternfish, Glass Shrimp, Snipe Eel, Nautilus, Dim Water)
- It is an order, `r`, set like the others: **drag the fish down to the hand.** The hand's band lights as a place only while a fish that may rise is held (`placeAt`, a new branch below the stage; today the seabed's place reaches 80 past the water's foot, `down` in hold.ts: cut it at the edge). Key: `r`, after the fish's number.
- Standing still, it hangs at the water's lower edge over the hand, and the hand keeps an empty slot for it. At END TURN it swims into that slot (`FALL_EV.rise`, then `leave`).
- It does nothing else that turn: it leaves its lane or the box when told to rise. The hand's limit counts it (`mustSpend`), and the spend step then opens as it does now.

### 3.6 Act. FIRST (Sea Spider, Splitting Star)
- **The second green button on the seabed**, beside Eat, where Tend was, and his words fit it. It shows only for a fish with `act !== null`, dim with `act.why` when `!act.can`.
- It happens **at once** and is not an order: `mech:fall:act:f4[>e2][:f3]` by `actText`. The fish lies tapped after it. UNDO takes it back. Key: `t`, the letter that button has now.
- Where it names something (`act.asks`, `act.aims`): let go on the button, the fish hangs there with what it can name ringed, and the next press names it. The button's picture says what it does (sink another, split). Until a picture is drawn, one mark for Act, with its words in the tip.
- Over the button, `ahead` shows what it would do, as for a card.

### 3.7 Sources and stones
- **Six, then seven sources that follow the deck. FIRST.** Nothing to set. Delete the strip and the button. The gang drawer shows the sources as they are, with `sourcesLine(game, deck)` (`fall/button.ts`).
- **Mana stones. FIRST.** None in Act 1, one in Act 2, two in Act 3. **Without a way to choose them the run stops at the first fight of Act 2**, so step 0 puts the listed `stones:` keys up as plain buttons, and the drawn way comes last. On turn 1 with `fall.stones.wait` nothing else is legal. The stones lie clear in the mana cup, three coloured pearls over them, the hand in full sight. Press or drag a pearl: it fills the next stone; press a filled stone to empty it. The last one filled sends `mech:fall:stones:glow.heat`. Undoable. END TURN is dim until then. Afterwards they stand with the sources as stones, not cards (`stones.colours`), and nothing can aim at them.

### 3.8 The strikes
Standing still (all FIRST):
- Her strikes: each fish's line to what stops it, as now. Each fish says the number it strikes for; one that strikes more than once says `4 x2` (`FollowerView.strikes`). The order they land is the order they joined: shown small on the strike's number with MATH on, and always by the motion.
- The hunt's: one lane for **each** strike, `h` and `h2` side by side. A strike's width and colour say light or heavy (`flags`). Light goes Through, so a lane with Through runs on, thinner, past each guard, by what is left. Guards stand in the order they meet it. A dark hunter shows one lane and no number, though it may strike twice.
- On the creature: growth is in the number and its colour. **Stung** is a small barb with its number. A foe's Sting bites as the hunt's turn starts, so it is in the promised numbers. Her own fish's bites as her next turn starts, which is after `ahead` stops (section 5): until told gives it, the barb says it and no promised number claims it. **Dazzled**: the eyes shut and a kin lies back; a hunter's first lane shows its halved number. Tapped and new as now.
- Copies and fry are fish like any other. A copy wears its animal, paler (LATER).

Moving (FIRST): one strike, then the next. The striker goes in, meets its kin or the hunter, both numbers land, what sinks sinks and leaves its food, and only then the next goes. The engine tells it in this order, and `beats.tsx` follows it in place of `clashOf`: (1) the eaters eat and all her strikers set out, each with its `gulp`; (2) every `block` at once, so the defenders swim up together; (3) one group per strike: `blow` and `hurt` against a kin, `strike` on the hunter, then all it set off (`sink`, `drop`, joins). Until the engine marks where a strike begins (section 5): walk her strikers in the order they joined; a group starts at the first `blow`, `hurt` or `strike` whose `who` is the next of them. For the hunt: `guard` per guard, then `reaches`, inside core's `enemyAct` block.

**Long chains (FIRST, since Follow the Light and Down They Go make them).** Group events by cause. The first five groups play in full. After that each group takes 90 ms and its numbers add up in one counter at the spot ("+1" becomes "+7"). The end is always the true board. A press or Space hurries it, as today. No limit in the client on what happens, only on how long it shows.

### 3.9 What the hunt will do, said before it does
- **A foe that will eat. FIRST; asked for by name in the brief.** Food drifts toward the mouth that will take it, and by the foe stands what it becomes: `2/3 → 4/5`; for the hunter, how much stronger its strikes get from the next round on. Hover: `eatSaid(eat, hunter)`, word for word. From `endAhead(es, payload)` for her draft. When she eats first and nothing is left, the food stops drifting and the foe says 0. Say what will happen; nowhere hint at using it.
- **Three stages. FIRST.** Under the hunter's life three marks, circles, hunts, frenzies, the present one lit, each with the turn it starts (`hunter.stages[].from`, `hunter.stage`). Its frenzy says what it grows each turn (`frenzyGrows`). On turn 1 it circles: no lane at all, and the fish may still be placed.
- **Arrivals. FIRST.** Kin still to come wait as shapes at the water's right edge, each under the number of its turn (`arrivals[]: {turn, kin}`). When theirs comes they swim in (`arrives`).
- The hunter's second body (`hunter.second`, told by `FALL_EV.second` with his new health in `n`): FIRST. Carmine has it now. While `hunter.second` is not null his plate says so before it happens, in few words ("Rises again at 70, and 10 for each squid standing", the numbers read from `hunter.second`). When he falls the kin still standing go into him, his bar fills to the new health, his marks are gone, what was left of the blow does not come, and the fight goes on. Do not write "his health at 0 is a win" anywhere but in the verdict read from the engine (`won`).

### 3.10 Counts, and what is read
A count stands on the card that reads it, and only then: `HandView.counts`, `FollowerView.counts` (`{says, n}`), small under the words; where the sentence says the number itself there is none. FIRST.
A trick held in an arm (`fall.kept`) and a card set aside (`fall.aside`): LATER; leave her arms' ends free for them.

### 3.11 Outside a fight
| Page | When | What |
|---|---|---|
| Offers (`stops.tsx` `Reward` 354) | FIRST | As now. A practised card may be offered: its face already carries its tier (`faceOf`). SKIP says "Take no card" and pays nothing. |
| A pass that pays | LATER, with `FALL_TUNING.collection` | SKIP becomes two buttons, health or catch, from core's `passPays`. Never say a pass pays before that. |
| Rest, Unknown, Treasure | FIRST | As now; any legal action without a control gets a named button (`othersOf`). |
| Cleaners (`shop.tsx`) | FIRST | As now, clean-out included, until the collection; no practice sold. When `FenceView.noRemoval` is set, no clean-out. |
| Deck, cards left at home | LATER | The gang drawer becomes a page: two groups of faces, drag between them, the least number in sight. Settings from `homeMenu`. So keep `gangCards` and its faces apart from the strip you delete. |
| Lines between cards that fed each other (`FallRun.fed`) | LATER | |
| Figures: the first 34 are in the roster, so every follower of the first build has its own; 37 more are being drawn | FIRST | Nothing to do in the client: `figureOf(kind, key)` finds an animal's own figure, else its nearest. `size.ts` measures any drawing. Look once at the new ones for size and facing. |

## 4. The cut into lanes

### Step 0: one builder, alone, the moment it lands
Merge `play/pelagic-b` with `pelagic/main`. Do section 2's table, the wrong-item 1, 2, 3 (only so that a card with several ways is refused, not played), 8, 9, 12, 14, and the new types below. Put the `stones:` keys up as plain buttons. Delete old ink, Tend, the strip and the button. Stub what others fill.
**Done when it compiles and a fight opens and ends by mouse: lay, cast, place, END TURN; and the walked frames reach Act 3.** Push. Everyone branches from that commit. Nobody else starts in `client/` before it.

### The lanes, each a worktree from step 0
| Lane | Owns | Builds |
|---|---|---|
| **1 Reading** (step 0's builder) | `shape`, `engine`, `turn`, `after`, `slice`, `undo`, `gestures`, `index` | 3.1 whole; the draft with `r`, `h2` and a guard beside `s`/`e`; strikes by `ref`; `After` from `Told`; undo of Acts, ink and stones |
| **2 Hand** | new `play.ts`, `fight`, `table`, `cards`, `skin`; new `stones.tsx`, `spent.tsx` | 3.2, 3.3 (the hand's side), 3.4 (arms, picking), 3.7 stones, 3.10; the card rule of section 1 with its six changes |
| **3 Water** | `board/board`, `hold`, `live`, `stand`, `pins`, `measure`, `size`, `water`; `body` | 3.5, 3.6, 3.8 standing still, 3.9, rings and pale shapes, a lane for each `ref` |
| **4 Motion** | `beats`; `board/scene`, `draw`, `skin-paint`, `cast`, `sea`, `stage` | 3.8 moving, long chains, ink in the water, joins and sinkings, stages and arrivals, the two buttons' drawing |
| **5 Between fights and words** | `stops`, `shop`, `gang`, `views`, `bar`, `grid`, `behind`, `words`, `glyphs`, `art`, `flat`, `facts`, `hard`, `intro`, `credits`, `dress`; `skin/ui.ts`, `skin/windows.ts` | 3.11, the marks (Act, Rise, Stung, stages, stones), the scripted frames, words by the wiki's own terms |
- **The cards' and keepsakes' own pictures** are drawn on `pelagic/pictures` (`skin/windows.ts`, `skin/scenes/`, `skin/treasures.ts`, `skin/treasures/`): lane 5 merges it and does not draw them; it only sees that each is shown at the crop of the face.
With four builders, lane 1's builder takes lane 5 after 3.1. No file has two owners: a wish for another's file is a line on the board.

### Agreed first (step 0 writes these; a change to one goes on the board)
```ts
// shape.tsx
type OrderChoice = { kind: OrderKind; guards?: StrikeRef };          // "s" "g" "e" "r" "w"; guards beside s or e too
KEY.order(id, o): "order:3:r" | "order:3:g>h2" | "order:3:s>h" ...    // readKey reads each back
type Held = { t: "fish"; follower: number; order: OrderChoice } | { t: "key"; key: ActionKey };
type Now = { told: readonly Told[]; fall: FallView; hp: number; foes: Readonly<Record<number, { hp: number; max: number }>>;
             unknown: { draws: number; from: number | null }; won: boolean };
type Ahead = { draft: FallPayload; blocks: readonly KinBlock[]; outcome: Outcome | null; now: Now | null };   // now: null for an order
DROP: stage | maren | e<uid> | f<id> | s<uid> | c<uid> | way:whole | way:young | pearl:<colour> | act | place:<order>
type Local = { ...; hand: HandHeld | null; arms: readonly number[]; act: number | null };   // hand replaces aim
// turn.tsx (lane 1)
ahead(t: TurnView, held: Held): Ahead | null;                         // null: not legal. Kept by key
// play.ts (lane 2), pure
type HandHeld = { card: number; way: Way; foe: number | null; things: readonly Thing[] };
dropOn(t: TurnView, view: HandView, held: HandHeld, drop: string | null): { do: "act"; key: ActionKey } | { do: "hold"; held: HandHeld } | { do: "back" };
keyOver(t, view, held, drop): ActionKey | null;                       // what to show while it is over `drop`
// board/live.ts (lane 3)
live.hold(h: Held | null): void;  live.held(): Held | null;           // the hand calls it for a card, the water for a fish; same object while unchanged
// board/board.ts (lane 3), read by lanes 2 and 4
boardOf(m, held: Held | null): Board;   Board.lanes keyed by ref; Fish.act, Fish.ghost, Kin.eats, Hunter.stage/stages, Board.comes
// beats.tsx -> scene.ts (lane 4 alone): Move adds rise, act, room, cloud, dazzle, sting, arrive, tick (a chain's counter)
```

### The order it becomes playable by mouse
1. Step 0. Fights play with cards that name nothing.
2. Lane 2's 3.2 and lane 3's Act and Rise: **every card of the first build can be played.** Host here.
3. 3.1 drawn while a card is held; strikes one after another; a lane for each `ref`. Host.
4. Ink. Host.
5. The eat notice, stages, arrivals; long chains. Host.
6. The stones drawn, offers and words cleaned. This is the first build whole.
Each merge goes to `pelagic/main`, small and often.

### At every merge, two things
1. **It can be played**: a fight opens, a card goes down by drag, a fish is placed, END TURN, the next turn comes.
2. **What he decided stands**: the list at the top of this file. If a merge breaks one, that lane mends it before anything new.
**One check and one mend for each build, then it goes up.** No other review stage. Tests advise and hold nothing back but a crash or a dead end. **At most one browser run of the whole client at a time**, over all lanes: say on the board when you start and end it. A lane's own check is its own test files and the two typechecks; suites run on the worker (`on-worker.sh`, see the board), not on this machine.

### The tests that are there
| Stay | `ahead` (it is the map), `rest-seen`, `run`, `intro`, `look`, `pages`, `hand`, `frame-claims`, `sweep-sample`, `tips`, `unclaimed`, `words`, `stops`, `shop`, `deck-look` (add Feather Star's word) |
|---|---|
| **Change** | Lane 1: `after` (the numbers promised are the numbers that come: hold it to plays, Acts and ink too; it is the most useful test here), `engine`, `turn` (ink goes; new fish may rise), `shape`, `undo` (add Act, ink, stones). Lane 2: `aim` (every ask of the pool, by drag and by press), `fight`, `cards`, `hands.browser` (real pointers: a card on a fish, on Maren, on two marks). Lane 3: `water` (letters: `r` is rise, `t` is Act; the case that six fish and six kin cover no number stays as it is). Lane 4: `beats` ("all of it at once" becomes one after another; a chain ends on the true board). Lane 5: `facts`, `frames`, `removal-ends` |
| **Go** | `gang`'s strip and button tests; the ink cases in `turn`, `engine`, `facts`, `frames`; every use of `cardop`, `fallKeepsakes`, `keywordOf` |
Lane 3 puts its real-pointer checks in a new `water.browser.ts`, so `hands.browser.ts` keeps one owner.

## 5. Asked of the engine's lanes

- client -> told: `fallView(es, s, orders?)`: the view read for orders I give it, `proposed` left out. `order`, `guards`, `strikes[].guards`, `blocks`, `kin[].blocks`, `eats`, `fallAfter`, `reaches` are for the game's proposal, and the page shows hers. It also proposes a turn and runs one each time, which is too much for every state a held card asks about.
- client -> told: in `ahead().told` for END TURN, mark where the hunt's turn begins (an index, `hunt: number | null`). The page says "dies now" and "dies in its turn" in two ways, and cannot tell them apart.
- client -> told: in `FallView`, `look: { letGo: "bottom" | "spent" } | null` while a look waits. Goatfish's rest go under the deck, Feather Star's to the spent pile, and the panel must say which.
- client -> told: her own followers' Sting bites as her next turn starts, after `ahead` of END TURN stops. Please give what each will take, and who sinks of it (`stings: {follower, n, sinks}[]` beside `after`, or run that one step on the copy). Else the page promises a fish that is dead when her turn begins.
- client -> round: one told event as each strike sets in, hers and the hunt's, before anything it does: who strikes, what it meets, its number as it lands, and for the hunt's its `ref` (`h`, `h2`, a kin's uid). Also for one that misses or is stopped whole. It is where a move begins on the screen, and with two strikes from one hunter nothing else says which lane it was.
- client -> round: the same `ref` on `guard` and `reaches`.
- client -> round, kernel: please keep the order as it is now: all `block` first, then each strike with all it sets off before the next; `join`, then `room`, then `sink`. The motion is grouped by it.
- client -> cards: one or two words for what each Act does, by card ("sink another", "split"), for the green button.
- client -> lead: tell the harness lead the six changes (a) to (f) in section 1 before the shared hand is cut.

## Forks to try as toys
Built first is the one named first.
1. **Whole or young**: two bubbles in the water, against the height it is dropped at. First: nothing hidden, and it is the seabed's language.
2. **Marking several**: the card stays up and presses mark, against drawing a loop round the fish. First: it is the spend step she knows.
3. **A follower that may name nothing, on open water**: it stays up once, against joining at once. First: nobody loses what it does by a careless drop, and it is today's rule.
4. **A card of no colour as ink**: three pearls over Maren, against three arms of three colours. First: arms already say how many.
5. **The order strikes land**: small numbers with MATH, against always. First: the water stays quiet.
6. **The hunter's two strikes**: two lanes side by side, against one lane with two pulses. First: a guard must be able to choose.
7. **Long chains**: five in full, then a counter, against speeding up step by step. First: it has an end she can foresee.
8. **The spent pile**: a row over the hand, against the pile as a drawer. First: the drop stays one drag.

## 7. Since this plan was written (08:45 UTC)

- **FallView** also has `deeds { says, pays, now }[]` (what pays catch as she wins, and whether it holds now) and `ends: "victory" | "loss" | null`: how the fight ends of the orders shown. END TURN's plate can say it before she presses. `FALL_EV.deed` is told as a deed pays.
- **Order told.** A blow is told before the `second` (Carmine rises) or `flee` it brings. Where one line brings several (The Bloom, Herring Ball), each is told whole before the next: join, what answers it, room, sink, then the next join. The toy `toys/seventh` plays exactly that: take its `places.ts`, `paint.ts` and the timing of `score.ts` (first ones in full, later ones closer together, then counted).
- **The frenzy.** Once a hunter frenzies every strike of its goes Through. So in the frenzy no guard stops a strike whole, and the number that reaches her has to show on each lane.
- **Damage always comes** (the owner, 08:05: "you're going to take damage", and the game is losing as little as you can). What reaches Maren of the orders shown is the first number of the screen. It changes while a fish is held, before it is let go.
- **Pictures.** `pelagic/pictures` has 65 keepsakes and is getting a scene for every trick and source; `pelagic/figures` gets nine foes of their own. Both are merged into pelagic/main as they come; nobody in the client draws them.
- **The wiki** (`wiki/`, merged) has the words, so a tip takes its sentence from there (`content/terms.ts`).
- **What is sent** (yard-trunk 07:41, coordinators.md 07:45): the shell sends a painting no larger than it is drawn. Ours are drawn by code, so `GameClient.sent` has rows only for a picture that is a file, if any is left; `node gfx/drawn.ts --game pelagic` in packages/shell measures it.
- **The three toys are finished** (`pelagic/toys` 8edc1badc, worktree `~/wt/toys`, not merged into pelagic/main: they are toys). What each maker says can be taken nearly as it is, file by file, and what was wrong at first is in `~/coordinator/toys-made.json`: read your lane's part before you write. The ink's `arms.ts`, `place.ts` and `cloud.ts`; the seventh's `places.ts`, `paint.ts` and `score.ts`; the guests' `riders.ts`, `saddle.ts`, `line.tsx`, `panel.tsx`. `rule.ts` of each only stands in for the engine: never take it, ask `ahead`.
- **Decided on the toys' open points.** Each of her six keeps the place it came to, for as long as it stays: nobody changes place because it grew. Who goes when a seventh comes is shown by the fish itself, not by the order. The resting water is as wide as the guests' toy has it, or two guests on each do not fit on a phone. Cards over the hand's limit: she chooses in the spend step, and one that rises this turn is never the one proposed.
- **Told since the mend** (`FALL_EV`, 10:16 UTC): `becomes`, `given` (with `gives`), `heals`, `missed`, `most` (a line has happened its 99 times and ends). `grow` may have a card of the hand as its `who`. `HandView.body` is `{ now, printed }`: a grown card in the hand shows its grown body. A strike that misses sends no core `hit`; a halved one is told at its halved size. A strike that is a Rake is a hit and no strike.
- **Over the hand's limit** the engine proposes the newest first, but what rises this turn last, and counts what rises. The client's own spend step does neither yet: take the engine's order (`mechanics/fall/hand.ts` `spendExtra`, `payload.ts` `mustSpend`).
- **The hunts of 10:28** strike two or three times on nearly every turn from turn 2, and most heavy strikes go Through. So three lanes at once are usual, not rare: look at the board with three strikes, two kin and six followers first, at both sizes.
- **The line that puts a build up** (lead only): `PLAYABLE: pelagic pelagic/main <sha> (News: Give Maren a card and she inks | New: ... Weak: ... Ran: ...)`. The News is at most 32 letters and public.
- **The screen has landed** (addendum 21, 10:35): `play/pelagic-b` 43e898051 is merged into pelagic/main. Its maker mends its look and words until about noon UTC on the same branch: merge it whenever it moves, and join the rules to the look that is there. New since this plan: `board/rehearse.ts` (82 lines, lane 4's): while a turn is only planned the water plays it over softly in the turn's own order. It reads refs already; its order must become the engine's, one strike after another.
- **Guests on a host** come in the build right after the first one, with the cards that have them. In this build: leave them room (the resting water's width, a plate's second line, `way` and `things` as two fields).
