# Harrow, 1931: the polish

How every moment of this game shall look and sound, and in which order to build it. Written from films of the moments a run meets most, and from the page itself at 1728 by 934.

Times are ms at Normal. Fast halves all of them and leaves no part out. Places are px on that page. The number behind a heading is how often it happens, counted in one whole Hard run.

Nothing here is a new system, card, button, word or picture.

## Good already. Leave it, and measure the rest by it

- The contact: both in the pose of the blow, a white flash, a paper star, one dead frame. Big Sal's reach. The fall by the joints. The guard with its white ring.
- The yellow slam of a filled step. The CLOSE THE CASE pennant, its rings filled beforehand. END TURN that asks twice when the turn kills him.
- Draws that climb in pitch. A status stamped on the chest. The card that springs back in 180. Three takes of every sound.
- A case's start: men walk in out of the dark while the cards are dealt.
- The painted rooms, the office, the map, the night pictures, the card faces, an upgrade shown by its marked words. Room 9's silence and its one true line. The newspaper of a won run.
- The title's painting. It moves, and the page stands in 0.4 s.

## The grammar

This game is made of paper on a desk, a rubber stamp, a lamp, people of flesh and one pistol. Each of them moves in one way.

1. **Paper slides** (cards, slips, panels, tips). Off fast, down soft, never past its place: 90 for less than 40 px, 160 across the hand, 240 across the table. It leaves in two thirds of that, slow first. It comes from somewhere and goes somewhere. It never fades and never pops up.
2. **A stamp falls** (a filled step, a status, Block, an upgrade, CASE CLOSED). 80 of stillness, then from 1.8 to 1 in 110, fastest as it lands, its sound on that frame. What it hits gives 4 px for 60. Then nothing moves.
3. **A symbol goes home.** Out of its card in 80, over the heads in 400, the last 60 pressing it into its ring.
4. **The lamp.** Light alone fades: 240, slow at both ends. Who has lost loses the light.
5. **People walk and fall**, on their feet and by their joints. Nobody slides or floats, and but for the blow itself nobody changes his stance in less than 120.
6. **A blow has three parts.** The arm goes back and is nearly still for the last 40. The contact stops everything. The consequence runs on for 400 to 500 under the next deed and holds nothing up.

   | blow | wind-up | stop | the picture jolts |
   |---|---|---|---|
   | under 10 | 160 | 40 + 6 a point, never under 80 | no |
   | 10 to 14 | 160 | 100 | 4 px |
   | 15 and more, or a heavy man's | 240 | 120 to 140 | 8 px |
   | a boss's | 300 | 140 | 10 px |
   | a shot | 240, the last 80 dead still | 120 | 8 px, the room lit |
   | one that fells a man | as above | 40 more | as above |
   | the last of a fight | as above | 200 | 8 px |
   | the one that fells Augie | as above | 220 | 10 px |

   The number is 34 px and 1.5 more a point, 110 at most. The lost stretch of the bar stands pale for 250, then runs off in 200. In a row of blows each comes 15 % sooner than the one before, down to half. The last has its whole stop.
7. **A row closes up and climbs.** Symbols and drawn cards 90 apart, coins 60, a leaving hand 35. Each sounds a step higher than the one before; a leaving hand, a step lower.
8. **Nothing stands still for more than 250 while he cannot act.** Two quiets are meant: 300 after the last kill, 500 as the dark holds on Augie.
9. **One thing is carried across from page to page**, in 240. The rest changes under it. A press always goes straight on.
10. **No sound without its picture, no contact without its sound**, both on one frame.
11. Only place, size, turn and light move. With motion off everything is a cut, as today.

**How loud.** A blow of 8 is 0 dB. Pointer -22, press -16, paper -14, card -10, bell and knock -6, a symbol -5 and rising, Block that stops a blow -3, a body on the floor -2, a stamp 0, CASE CLOSED +3, a shot +3, a blow of 40 +5. Music -18. Rain and room -28. These are a start. Nobody has judged them by ear.

**What gives way.** Music drops 5 dB under a blow or a stamp, and 9 under CASE CLOSED, a boss who comes in, and the stillness before a shot. It stops at the last kill and as Augie falls, and comes back with the next page. The pointer is silent while a fight plays itself out, and speaks once in 60 ms at most. No take twice in a row.

## Who holds which file

- **fight**: `encounter/**`, `stage/**`, `shared/timeline/**`, `shared/theme/weight.ts`, the `motion` block of `shared/theme/skin-a.ts`, `shared/ui/Tip.tsx`, `shared/ui/TipLayer.tsx`. Its first commit also makes the closed stamp that both use: `shared/ui/ClosedStamp.tsx`, with its place, size and turn in `shared/layout/closed.ts`.
- **ways**: `run/**`, `shared/app/**`, the rest of `shared/ui/**`, `shared/theme/css.ts`, `shared/layout/title-picture.ts`. Its first commit marks the run bar's purse `data-gold` and its deck button `data-deck` (`shared/ui/RunBar.tsx`; only the shop has a `data-gold` today), so that things know where to fly.
- **sound**: `audio/**`, `tools/audio/**`, the `audio` block of `shared/theme/skin-a.ts`. Its first commit makes one door, `audio/door.ts` with `sound(name)`, which says nothing for a name that has no sound yet. fight and ways only call it.

All paths are under `yard/packages/client/src`. A number that a picture and its sound share stands once, in `shared/timeline/durations.ts`. Tests that hold an old number change with it.

## What the sounds must tell

By the door, at the frame named in the lists below:

`over` something is here. `press` it went in. `lift` it is in his hand. `aim` it has him. `back` it is home, nothing is spent. `turnEnd` the turn is over. `open`, `close` a sheet comes, a sheet goes. `leaf` a day is gone. `pin` a lead has come. `fly` it is yours. `coin` one coin. `stamp` it is settled. `step` a foot on the street. `bell`, `knock` somebody wants him. `bulb`, `key`, `paperDown` Room 9, a typed letter, the newspaper. `flash` a press camera. `place` another place opens.

By the event, as today, but:

- `hit` tells what struck (fist, club, blade, bottle, gun, bite) and how hard: a low layer from 15 that grows to 40. The event does not say what struck. The stage knows, and answers at `stage/reach.ts` as `how(uid)`; fight adds that in its first commit. A blow wholly stopped is hard, with no flesh in it.
- `placed` is a key struck as each symbol lands, a step higher for each ring. It weighs as much as a small blow.
- `stepFilled` on the slam. `encounterEnded` on the frame CASE CLOSED lands. `defeated` as the body meets the floor, 340 after the fall begins; the last one lower, with a tail into the quiet. `arrived` as the foot lands.
- The refilled energy just before the first draw. The hand that leaves falls in pitch. A boss's borrowed cards are one tear.
- `day`, `leadArrived` and `cardUpgraded` are silent at the event. The page that shows them calls `leaf`, `pin` and `stamp`.
- Rain only where it rains, else the room. A bar for bars and halls. The shop's tune follows the page that is shown.

## Fight

**0. The numbers first, in one commit.** `durations.ts`, `weight.ts`. Everything below stands on them.

| what | today | shall be |
|---|---|---|
| wind-up: man, heavy, boss | 100, 180, 220 | 160, 240, 300 |
| an act with nothing in it | 200 | 0 |
| the enemies' turn, at most | 3000 | 3600 |
| a blow's window | 220 + stop | the same; in a row each 15 % shorter, down to half, the last whole; on a man it fells, the stop alone |
| `defeated`; a boss | 400; 800 | dur 1080, gap 340; 2000 |
| hand to resolving; resolving to discard | 140; 180 | 150; dur 160, gap 60 |
| turn's end, hand to discard | 200, all at once | dur 160, gap 35 |
| `turnStarted`; `shuffled`; the refill of energy | 300; 300 to 400; 150 | gap 40; gap 160; attached |
| in a spend: `spent`; its cards | 200; 200 each in turn | 80; dur 220, attached |
| `placed` | 120 + 60 a further symbol | dur 400 + 90 a further symbol, gap 80 more than that |
| `stepFilled`; a spend, at most | 500; 1400 | dur 500, gap 260; 2200, its blows not counted |
| a keepsake or a Habit that does its thing (24 December) | 250, then what it does | lit for 420 from the moment of what it does; the next 60 later; the same one again counts up in its light |
| the keepsakes at a turn's end; a turn's start, at most (24 December) | as long as they took; 800 with every blow pressed into it | 500; 800: what is no blow and no fall, for these keep their time |
| his blow on the next man (25 December) | none of its own: he stood where he was | as long as his way there, 0 for the man beside, 275 at most |
| the next moves turn over (24 December) | 150, and the deal waits | 40 before the deal, and they turn on under it |
| his cards after END TURN (24 December) | when the last is dealt and every keepsake has done | from the first card on; END TURN ends nothing until the hand lies, and pressed before that it hurries the deal |
| `cardRemoved` | 400 each | dur 300, gap 60 |
| `encounterEnded`, won; lost | 1200; 1600 | dur 1350, gap 650, coins and heal inside the rest; 1900 |
| `runEnded`, lost | 2000 | 400 |

Names for the shared ones: SYMBOL_UP 80, SYMBOL_FLIGHT 400, SYMBOL_EVERY 90, BREATH 80, STAMP 110, FALL 340, HAND_OUT_EVERY 35, QUIET 300, FILE 240, CLOSED_HOLD 700. The layout has to look ahead for two things, whether a blow fells and which of its row it is: two fields more in `TimingCtx`.

**1. The pointer on a card (about 2000).**
Now: the card jumps 16 px in one frame, its neighbours stay, nothing sounds, and after 250 its tip lies on the next two cards.
Shall be: it grows from its foot to 1.18 and rises 8 px in 90, and goes back in 140. Its top then stands at about y 659, under the foes' bars. The cards beside it move 14 px aside in the same 90; where the hand overlaps, as far as its words need, 40 at most, and the next ones half of that. The slot takes the pointer, not the card, so nothing flickers. The clear strip under a risen card takes the press too. When pressed, the frame and PLAY or SPEND slide out from behind the card in 90. The tip comes after 400 beside the row, at the nearer end, 210 wide if it must; from six cards on, above the card. It never lies on another card.
Sound: `over` as it begins to grow. `press` on the press.
Why: he does this more than anything else, to read.
Files: `encounter/styles.ts`, `Hand.tsx`, `HandCard.tsx`, `hand-places.ts`, `Tip.tsx`, `TipLayer.tsx`.

**2. A card lifted, carried, let go (509).**
Now: let go over a man it jumps back towards its slot, crosses Augie and hangs behind his shoulder until 700. The man's tip opens and lies over the whole deed.
Shall be: lifted it grows to 1.06 in 90 and is exactly under the pointer. It leans into its speed, 8 degrees at most, and is upright 120 after it stops. Over a place that takes it, it slides in and lies there, in 100 (2026-12-24: an attack had a parked place of its own). The ring on the man closes from 1.25 to 1 in 90 and is solid. The zones for PLAY and SPEND slide in, 90. Let go over nothing it springs back in 180 as today. Played, it goes from where he let it go into Augie's hand in 150, down to a third of its size, and is gone as the deed begins. The deed of a blow begins with his drawing back: its card is in his fist by 60 and closed into it by 90 (`INTO_FIST`), and no paper lies on him as he strikes. After the deed it comes out from behind his back and is on the discard in 160, never between him and the man. Only a card that still asks something stays up, and never over a man. No foe's tip while a deed plays, nor after a drop until the pointer has left that man.
Sound: `lift`, `aim`, `back` as it lands in its slot.
Why: the deed must grow out of his own hand.
Files: `encounter/drag.ts`, `DragLayer.tsx`, `AimLayer.tsx`, `fx/fx.ts` (play, leave), `model.ts` (`playBehind`), `Tip.tsx`.

**3. A symbol into its step (221 symbols, 44 steps).**
Now: signs of 26 px cross 1500 px in 100 ms, then lie in a heap on the tile for 350. The cards leave as loose letters. Augie walks to the step after it is stamped, then stands with his arm out at an empty door for a whole turn.
Shall be: each symbol peels off its card in 80 and is a paper disc of 52 px, ink on paper with a hard shadow. They wait in a row over the clip, moving 3 px up and down, until their step is up. Then they fly 90 apart, 400 each, up the right side and left over the heads: a curve whose control point is 400 px right of the start, at the ring's height. Each goes into its own ring and shrinks into it in the last 60. As the first one leaves, the tile comes out over the place at half as large again, in 90, and its halo opens; it goes back after the slam. When the last is home, 80 of breath, then the yellow slam as today, with nothing left lying on it. The spent cards fly to the discard at the same time, with their real small face.
Augie sets out for the step as its first symbol leaves (the stage reads the step off `placed`). He takes its pose and gives 6 px at each landing. Whoever the step is done to gives way at each landing too, a little more each time, and everybody on their side at the slam; a thing it is done to gives paper strokes where his hand is. A step has its thing written in the case (`subject: { thing, at }`), as far as the picture shows one, and he stands within reach of it; only a step with nothing there has no answer but his own. Where the room has a place for whoever is called to speak (`speaksFrom`: a witness stand), they come into it with the stamp and stand there, behind its rail, for as long as their line is up; nothing flies off it empty, and no line lies on a lit window that the case counts. At a shut door he waits in `look`; his shoulder goes in only as a symbol lands. An open way out (`out` in the step: where its sill is) is gone through and never struck: as the first symbol leaves he turns his back on the room and walks to the sill, there with the last; the stamp that closes the case sends him through it in 340, smaller and darker, his steps heard on the other side, each 3 dB less. If the turn goes on instead he walks back before the first of them strikes. His fist is for a blow alone: whoever the step is done to he turns to from his own place and holds out his open hand, a thing he puts his shoulder to, and where a blow of his on them comes within half a second he leaves it at that. HUNCH: the slip rises over his head and its symbols come out of his notebook.
Sound: `placed` at each landing, `stepFilled` on the slam.
Why: this is what the game is about, and today one sees neither the symbol nor the man doing it.
Files: `encounter/fx/fx.ts` (spent, placed), `FxLayer.tsx`, `SpendClip.tsx`, `CaseBand.tsx`, `model.ts` (`augieOf`), `stage/driver.ts`, `stage/director.ts` (`spent`).

**4. The case closes (24).**
Now: the last blow is a blow like the others, the stamp is 64 px in a corner's band, and the reward stands there in one frame.
Shall be, from the last contact:

| from | to | |
|---|---|---|
| 0 | 200 | The stop. The picture jolts 8 px. The music is gone on this frame. |
| 200 | 540 | He falls by his joints and lands at 540. Hand, clip, chips and the others' plates slide off by the nearest edge, 160 each, 35 apart. Augie's bar stays. |
| 540 | 840 | Quiet. The light goes off the man on the floor. He stays lying. |
| 840 | 1080 | The file, which is the case's band, slides out of its corner to the middle of the cleared table: centre 50 % across, 78 % down, 190 px high, 900 wide at most. (It hung over the heads, 17.5 % down, until 2026-12-23: there it lay on his hat, over an empty table. In the lesson it still hangs there, for the words under it.) |
| 1080 | 1190 | CASE CLOSED falls across it: red, letters and line cream, letters 100 px, -6 degrees. The picture jolts 8 px. |
| 1190 | 1890 | Still. Coins fly into the purse, 60 apart. His bar takes the heal. |
| 1890 | | The reward, which begins with this stamp in this place. |

Closed by the last symbol, the tile's slam is the contact: on it the light goes off the first man still standing, down to 0.55, his arms sink and his bar goes out where he stands, the others 90 apart, each with the click of a lamp (over the stamp by 11 dB and more from 2 kHz up, though it is as quiet as a card). Then the quiet of 300 and the file; it waits for no fall, since nobody falls. EMPTY-HANDED is the same without coins.
Sound: the thud at 540, `encounterEnded` at 1190, `coin` as each arrives.
Why: it is what every fight is for. Tried on the page: at 100 px the file under it stays readable. On the table it covers nobody.
Files: `encounter/cues.ts`, `fx/fx.ts`, `FxLayer.tsx`, `CaseBand.tsx`, `EncounterScreen.tsx`, `stage/director.ts` (`defeat`, `encounterEnded`, `darken`).

**5. Their blow, and the shot that answers (120 wind-ups, 300 hits).**
Now: a man whose blow is his own painting never draws his arm back, so he stands and then has struck. A shot is a star of 18 px and two frames.
Shall be: everybody draws back. Augie does it while the card flies into his hand, so it costs no time; from 15 on it takes 90 longer. `actors.ts` drops `winds` for a pose that is painted; give those the wound of "attack". Make the general wound in `body.ts` larger: his fist goes back 60 px at least on the page. Of the men met most, the ten without a wound of their own get one in `stage/cast/`.
The chip of the man who acts swells to 1.15 as his act begins and goes at his contact, in 90. The next intents slide in when all have struck. Several blows close up as in rule 6.
What strikes ends in the man's own body, 8 to 24 px deep, at the height it comes in at: his jaw, his coat, the sack on his back, and never the hand or the stick he holds out (`beginsAt` in `stage/body.ts`; `test/stage/fists.test.ts` holds it over everybody). Augie's fist comes in the last 40. The star bursts on his knuckles and goes back with the man, for 150.
The shot: the gun arm comes level in 160. 80 dead still, the music down. Then on one frame the crack, the star at 2.5 times its size for 50, and the whole room with everybody in it lit by it, within three flashes a second. A paper streak for 34. He is thrown 1.4 times as far. Then the room falls to 0.8 of its light and comes back over 400, smoke stands at the muzzle for 600 (the paper puffs that are dust today), and the gun sinks in 300.
Sound: the blow or the crack on the contact frame.
Why: without the arm going back the first third of every blow is missing.
Whoever holds a thing strikes with it, and the shield stands where that thing stops: the Great Magnus brings his hammer over and down (`acts.attack` in his cast file; `holds` and `propB` hang it on his hand). One whose act does not strike Augie stays in the row.
Files: `stage/actors.ts`, `body.ts`, `cast/*.json`, `director.ts` (`windUp`, the shot, `flashAt`), `effects.ts`, `app.ts`, `encounter/IntentChips.tsx`.

**6. The number and the bar (350).**
Now: a small box "-6 · BLOCKED 5" at the plate, far from the blow. 6 and 60 are one size.
Shall be: the bare number behind the one struck, at the height of his chest: a foe's on the wall 6 px off his back, never on him, or over his far shoulder where the next man stands too near (`wall` in `stage/director.ts`). Up 40 px in 160, stands 250, gone in 120. Cream with an ink edge on a foe, red with a cream edge on Augie. His own is a third larger, begins at the star where the blow struck him and rises to the side of his hat in 240. Only what got through is the number. The bar as in rule 6. The hatch of what is to come is hidden while a deed plays. What Block takes knocks the shield from 1.25 to 1 and counts it down. The shield and what it took stand where the blow came, at his shins if it came there. Block gained falls on as a stamp, without its "+5 BLOCK".
Sound: none of its own. It is the blow's, or Block's.
Why: he must see it where he looks.
Files: `encounter/cues.ts`, `FxLayer.tsx`, `PlateParts.tsx`, `EnemyPlate.tsx`, `PlayerPlate.tsx`.

**7. The turn's end and the draw (128).**
Now: the hand is gone in one frame, energy stands at 0 over an empty table for up to 1300.
Shall be: the pennant goes down as today. The hand leaves for the discard from the right, 35 apart, while the first foe already draws back. A foe with nothing to do takes no time. When the last of them is home the energy fills from 1.2 to 1, and the first card comes 250 later at most. Cards that come back are seen coming.
Sound: `turnEnd` on the press, the hand falling in pitch, the refill, the draws climbing.
Why: the longest wait of every turn has nothing in it.
Files: `encounter/cues.ts`, `fx/fx.ts`, `LeftColumn.tsx`, `SpendClip.tsx`, `endturn.ts`.

**8. Falls and newcomers (99, 56).**
Now: a man from the window comes black, walks down through the air, and his bar was there before him.
Shall be: the thud as the body lands. He lies: seat and shoulders on the floor, the trunk level, whoever he is and however he stood (`stage/lying.ts` finds the fall from his own body). He lies 500, his light goes in 240, then the row closes on foot. He lies there in the dark for as long as the fight stays in the place, behind whoever stands; four at most, and nobody comes to stand on one (`FALLEN`, `clears`). Whoever comes in because he fell comes 960 after his fall began, and at once when the next card is taken up (`LIES_SEEN`, `Timeline.comeOn`). One or two into the emptied room take other places than his (`enemyCentres` `floor`), and the next of his picture has another coat on (`stage/coats.ts`; where a kind is painted as several people, another of them). A newcomer's bar and chip come as his foot stands in the row. From a window he crouches on the sill for 90, jumps once, 150, and lands on bent knees, with dust; then he walks. From an arch or far back in the room he walks forward out of the dark. His shadow lies on the floor where he will land and is never wider than when he stands. Each way in says itself which it is (`comes` in the case's place). Never black, never on air.
Who is run off turns round in 130 and runs, in his own colours, half his height a stride, out by the way he came in or by his own edge. One who only stood by turns too and walks off by the nearer edge, or in at his door where the picture has one (`goesOutBy`, `assets/acts`).
Sound: `defeated` on the floor, `arrived` as the foot lands.
Why: it ends most deeds, and today the bodies weigh nothing.
Files: `stage/director.ts` (`defeat`, `walkIn`), `encounter/EnemyPlate.tsx`.

**9. Augie falls (1).**
Shall be: the stop of 220, the music gone. Everything of the interface slides off in 240. One knee. The dark closes on his hat, where he kneels, in 900 and holds at about 90 px for 500. Then plain ink, 240. Today it closes where his head was when he stood.
Sound: the blow, his knee, then nothing. His knee is a fall of its own in an empty room (`fall.knee`), 120 after what put him down, 5 dB over what is left of the blow there. What else is heard of a loss waits until 300: begun before his knee, it lay over it in every pitch, and he went down in silence.
Why: it is the last thing seen of a lost run, and it must show him.
Files: `stage/effects.ts`, `director.ts`, `encounter/EncounterScreen.tsx`.

**10. A boss goes down (3), about 2500.**
Now: he is cut out in grey and wiped away.
Shall be: the stop of 200, then he reels, a knee gives, and seat or shoulders are on the floor with the thud, 340. No grey, no wipe: he stays lying. Who is painted beaten goes down on his own legs into that painting, and none of his frames is a jump (`falls` in his `stage/cast/<id>.json`: where his feet and the floor are in it). His borrowed cards tear together in 300. Augie lowers his fist 400 after the floor. Then the case closes as in 4.
Sound: one low thud, one tear.
Why: the whole act led up to him.
Files: `stage/director.ts` (`defeat`), `durations.ts`.

**11. A boss comes (3), about 2000, any press skips.**
Shall be: the room dark and empty but for Augie. Three steps, 260 apart. He walks in as the light comes, 240. His name in letters of 110 px on the free wall, 18 % down, never over Augie. His line. The bar of his rule only as wide as its words, where nobody stands. Then the cards. Today he stands there like any man, and the name lies across the people. He comes like this however his fight is reached: from the reward before him after a reload, and from CONTINUE. A run left on his morning, or in his fight before anything is done in it, wakes in the office that morning, his door before him (`shared/session/eve.ts`). His line lies on nobody's health.
Sound: the three steps, a low note with the light.
Why: three times in a run, and today it looks like every other fight.
Files: `encounter/EncounterScreen.tsx`, `Says.tsx`, `durations.ts`.

**12. Small.** The cards looked at from the deck slide in face down in 120 and turn over 110 apart, each on its flick (`ScryPanel.tsx`). A clipped card slides to its slot in 120 and sounds as it lands (`SpendClip.tsx`). An intent whose number changes ticks from 1.2 to 1 (`IntentChips.tsx`).

**13. Several blows of one card (4 a run, 16 blows).**
Was: the arm stood out and he slid a little with each number, the numbers lay on each other, and with the first man down he struck the air where that man had stood.
Is: one fist and then the other. After each blow he steps back 20 and draws the arm, and is in again on the number. When the next blow is on another man he strides on to him. The numbers of one card on one man climb the wall behind him from the first and none lies on another, nor on him, on a phone either. No longer than before.
How: `boot` and `other` (the body of his blow to the left, seen the other way round, so his bandaged left stays his left); `Rig.arm` draws the arm back by the joints of his standing body (`cast/augie.json` `idle.acts`). A blow counts in `Rig.blows`, and the body starts anew with each.
Files: `stage/director.ts` (`strike`, `AGAIN`), `stage/actors.ts`, `stage/standing.ts`, `encounter/fx/fx.ts` (`COLUMN`).

**14. What he strikes with (`THING_OF` in `shared/theme/poses.ts`).**
Was: the sound of a gun, a club, a bottle, a book, and his bare fist.
Is: the thing its card shows is in his hand from the card on. The gun comes out of his coat, comes level in 160, is held still for 80 and speaks from where he stands, with the star, the dark and the smoke of anybody's shot. The sap, the plank, the candlestick, the table leg, the book, the bottle and the chair are carried in, drawn back over his shoulder and brought down, and he stops as much shorter as the thing is long. The bottle and the chair go to pieces on the last man. The cue is pointed at the man whose blow comes a turn later. The lit stick is thrown. A thing comes round from behind him and goes back there with its far end last, never out along itself through his coat. With motion off it is seen in the body of its blow and in no other.
How: a thing is a small solid with its grip at nought (`public/things`, made by `tools/relief/things.py` from the card's painting or drawn there). `stage/things.ts` says how each is carried, drawn back and brought down; `standing.ts` puts it into the hand of the body he stands in. A new one: a line in `things.json`, a line in `USES`, its card in `THING_OF`.

**15. What he does that is no blow (`stage/gestures.ts`).**
Was: every card with Block the same guard, every other the same book, every drink the same glass.
Is: he ducks under it and comes half up behind his forearms; backs off in quick steps; turns and runs; folds up as if he had enough; holds his chin out; steps back to have all of it before him; goes down on his heels and then writes; stands a man one; takes a drink in one, or two; and a habit is his coat set right by the lapels. Where such a card has a blow in it all the same (The Big Picture's on a Hunch), he does what the card says and then goes to the man and strikes him, in the time the blow had anyway (`playCard`, `goesIn`): he slid at him with his hand at his chin.
How: a gesture is a list of his bodies with times, one pose of his joints over them and one under, and how far his feet go. The most played cards have one of their own, by count and not by taste.

**16. Whose blow it is (`shared/timeline/blows.ts` `by`, `stage/director.ts` `ahead`).**
Was: his fist belonged to the card. What a keepsake or a Habit did to them made men reel with nobody near them, some 90 blows a run, at a turn's end above all; the last blow on a boss could be nobody's.
Is: whatever is his and hurts a foe, he strikes. He turns to the man and goes from one to the next, for a card, a Habit, a keepsake, at a turn's end and at its start, in a play and after a question in it, and the blow a card owed from the turn before comes with the thing he called it with. The time from man to man is his way's; a long one, back past others, is run in 150 at the least, so that it is seen. Where one keepsake strikes several men in one moment (a turn's start) he strikes one, the one who falls last if one does, and the others reel with it. The blow that fells the last man is always his. So is what a boss sinks to, his Bleeding: he goes up to him and strikes, he falls at his feet, and it is seen, heard and felt as large as a blow gets, whatever number it is (`weighs`). Between two blows he waits by his man for up to 300 once he is done with him and goes home for longer; with a foe about to strike him he goes home first. He turns to the one he strikes also where that one stands behind him, and whoever comes in is in his place and in his light before anything strikes him. A question in a play (which cards, a scry) is part of it: he keeps in his hand what he took out, goes in once when it is answered and stays until the last blow.
One of theirs who strikes another of his row does as he does with Augie: he turns to him, runs up to him in 150 at the least and winds up there, and if his man goes elsewhere meanwhile he goes there (`goesFor`). The row closes up round a man who is struck when he is over it. What somebody is saying stays on the side of him it is on, and goes along with him (`LineBubble.tsx` `stood`).
Whoever comes on after the last blow of a won fight is not shown: that time is the fall's, and on a run's last case the stamp's, which stands its 700 before the ending. One who lies beaten when the others run stays lying, and his light goes out.
Tried and left: everything one keepsake does in one picture, the keepsake's own picture flying at them. They reeled by themselves all the same, and he stood by.

**17. One who hauls himself (`stage/motion.ts` `pulls`).**
Was: the Pale Crawler slid in from the left behind Augie, stiff, feet first.
Is: out of the dark at the right, head first, a pull each 270: the arm goes out while he lies still, then the hand holds and he comes up to it.

## Ways

**1. The title and NEW RUN (the first minute).**
Now: a flat panel of 540 px with a line cuts the painting. A press shows nothing for 100, then the left side is another in one step and the name is gone. The small buttons are 18 px.
Shall be: no panel, no line. The painting fills the page and darkens to the left: a gradient at 100 degrees over the left 70 % of the page, the cover colour 96 % strong at its start, 92 at 24 %, 66 at 40 %, 25 at 52 %, gone at 62 %. HARROW, over 1931, letters 236 px, line height 0.84, x 66 to 690, y 85 to 480. The first choice is a yellow bar, 478 by 73, letters 44, y 623. The others are bare cream letters, 34 px, y 706 and 768. WIKI, SETTINGS, CREDITS 27 px, y 830. Under the pointer a yellow bar slides in behind the letters from the left in 90. On CONTINUE 24 px before DAY and 12 round the heart.
Pressed: the letters go down 2 px on that frame. Name and painting stay. The choices slide out left in 100, the new ones in from the left in 160, 40 apart. BACK does the same the other way round. The phone stays as it is.
Sound: `over`, `press`, `open` with the new choices.
Why: the painting is the best thing on the page. Tried on it: it reads as a poster, and the street comes through.
Files: `run/TitlePage.tsx`, `NewRun.tsx`, `Title.tsx`, `shared/layout/title-picture.ts`.

**2. Every pointer and every press (about 400).**
Now: under the pointer a thing gets an outline at most, in one frame. Only END TURN goes down when pressed. Nothing sounds.
Shall be, in one place for all buttons: under the pointer lighter and 1 px up in 90. Down 2 px on the press's own frame. Back in 90. A button that takes no press yet (the first 500 of a page) looks so: from 0.55 to full in that time.
Sound: `over`, `press`, from one listener in `App.tsx`. It leaves out the hand and END TURN, which are fight's and call the door themselves.
Why: today one cannot tell whether a press was taken. The title needs it first.
Files: `shared/theme/css.ts`, `shared/ui/Button.tsx`, `aim.ts`, `shared/app/App.tsx`.

**3. The first seconds of a run.**
Now: the frozen fight stands there with its hand and buttons, and people come into it late.
Shall be: dark until the people are drawn. The lamp comes up in 240 on the fight, without hand, plates, chips or END TURN. One paper-white frame of 50. It holds 1200. Black, the line in letters of 30 px. The panels then slide one over the other, 240. AGAIN opens its first case like any other.
Sound: `flash` on the white frame.
Why: it is the first picture of the story, and today it looks like a page still loading.
Files: `run/hub/Prologue.tsx`, `run/style.ts`.

**4. The reward (24).**
Now: everything stands there in one frame. The card he takes is gone, and nothing says where to.
Shall be: the stamp starts where the fight left it (`ClosedStamp`), goes to the receipt's head in 240 and lands there. The receipt slides up under it, over the last picture of the fight, which lies there until the folder has come (`shared/app/App.tsx`, 240); behind it the place stays where the fight drew it, and only its light goes down. The offers come face down and turn over 90 apart. Under the pointer 12 px up and 1.04 in 90. Taken: it flies to the deck's button in 320, the button swells 1.2 to 1 and counts. The others drop off the page in 160, 40 apart. Then the next page. A press on an offer that lies face down still, or has just turned, is kept, and takes it as soon as its face is up and it stands; only where the hand has gone to it since the page came, and it has lain there for 100. A second press on the killing card takes nothing. The purse in `RunBar.tsx` counts up by each coin that lands; fight flies them as the case closes. No "+0" at full health, unless something took the heal away.
The flights are one small part, `run/Flights.tsx`, over every page outside a fight, mounted in `App.tsx`. It reads `runCues` in `run/cues.ts`, which is written and which nothing reads today. It serves deck, shelf and purse.
Sound: `stamp`, `fly` as it leaves.
Why: what he won must be seen to become his.
Files: `run/Reward.tsx`, `Flights.tsx`, `cues.ts`, `style.ts`, `shared/ui/RunBar.tsx`, `shared/app/App.tsx`.

**5. The way out, FOLLOW (25).**
Now: the lead's page is cut away, then black, then the fight.
Shall be: the other cards drop, 160. The lead's picture grows out of its card over the page in 320 and lies on top until the stage has drawn its first frame. Then the place stands there empty, his block of cards in its corner. The door is heard, and he comes in at the left on his own feet and in his own colours, at the pace he has (`stage/director.ts`, `awaited`). Once he is well in, the table is laid under his walk, each thing from its nearest edge, 160 each and 35 apart (`encounter/fx/fx.ts` `laying`): the file from above, his bar and hand from below, the energy from the left, the clip and END TURN from the right. What is said, and the slip of the odd rule, wait until he stands. The foes come from the right in the same time, and the first card is dealt when it always was. If the lead shows a face and no place, or it is the office's door: what was pressed keeps its paint, the light goes, and the lamp comes up on him in his first stride. The first case of a run, a boss's, and one that begins with him lying, sitting or in water have ways in of their own.
Sound: `carry` as it grows, `door` on the first picture he is seen in, or on the press where it goes dark, `tread` at each stride, `file` as the file comes.
Why: he goes there. It is the one thing carried across.
Files: `run/hub/Office.tsx` (the case file), `run/LeadCard.tsx`, `shared/app/App.tsx`.

**6. The way home and the morning (25, 36).**
Now: 1600 of dots, then the office with the next day already on the wall.
Shall be: one thing is carried all the way. He takes his card: the others drop, the case's folder is seen to shut, and what was found is drawn out of its back as it shuts, growing to its place in 240; the shut folder goes off by the lower edge in 160 (`run/Reward.tsx` `Shuts`, kept over the next page for 260 by `shared/app/App.tsx`). He goes on: the city lies under it, its light coming up in 240, and in the same 240 the found picture goes small and round onto the case's pin (`run/hub/Close.tsx` `toPin`); where the case tells no scene the folder itself does. The first of the dots leaves as it sits, the last at 600. The map shrinks onto the office's wall in 240, alone.
There is one pad and one deck. They lie over every page outside a fight, each page says where, and no moving page has them printed on it: while the map goes up, the pad goes from its corner to the calendar's nail and the deck to its place on the desk, and back as the map comes off the wall (`run/hub/HisGoes.tsx`). The pad keeps the day of the case until its leaf is torn off, and the leaf that falls is the pad's own. Then the new pins drop, 90 apart.
Sound: `fileShuts` on the frame it is shut, `fileGoes` as it leaves, `pin` as the picture sits, `step` at each dot, `leaf`, `pin` at each pin.
Why: a day has gone and leads have come. He should see both, and where what he found has gone to.
Files: `run/Reward.tsx`, `run/hub/Close.tsx`, `Carry.tsx`, `HisGoes.tsx`, `Office.tsx`, `shared/ui/His.tsx`, `shared/app/App.tsx`.

**7. The office, the map and back.**
Shall be: the map on the wall grows into the page in 280 and goes back the same way. Its pins light 60 apart. Today it is a cut.
Sound: `open`, `close`.
Why: it is the same map.
Files: `run/hub/Office.tsx`, `CityMap.tsx`.

**8. Drawers.**
Shall be: a sheet of paper with a hard shadow, in from its side in 200, out in 130. The deck shows real small faces. A slider in the settings sounds when let go. Today they are flat ink and stand there at once.
Sound: `open`, `close`.
Why: they are opened in every fight and are the one thing not made of paper.
Files: `shared/ui/Drawer.tsx`, `run/drawers/Drawers.tsx`, `run/Settings.tsx`.

**9. Rest and study (11, 8).**
Now: the rest shows a corner of the cot enlarged, then a page of numbers. An upgraded card is simply another.
Shall be: each comes out of its thing in the office in 240 and goes back into it in 160 (`run/Laid.tsx` `Out`): the study as a circle of light that opens from the desk's lamp, the cot as itself, drawn nearer. His pad and his deck come to their corners in the same time. His cards are dealt from his deck to their places from 160 on, all of them lying there by 480, the one that stands large after them (`run/goods.ts`); a second look the same day finds them there. A press while they are dealt has them all lie there, and takes none. Where the night ends and the lamp goes out, it is heard (`run/hub/Dawn.tsx`).
Then the whole cot. Dark in 300, straight to the night picture. Its light turns to morning over 1500 while his bar fills, and the slip in the corner counts up with it, number for number. On a phone the bar lies over UNDO, not under it. Then the office and its leaf. Study: the card is picked up, the stamp falls on it, the words change on that frame, the card goes back in 160.
Sound: `stamp`, `lampOff`; the page turns with the first of his cards.
Why: these are his two rewards for a day not worked.
Files: `run/Rest.tsx`, `run/hub/Close.tsx`, `run/Study.tsx`, `run/PickedUp.tsx`.

**10. The telephone and the door (6).**
Shall be: two rings, the arcs with them, 400, 600 of rest, 400. At the door two knocks, then the face at the glass. The caller's page slides in as paper from the door's side in 200. Act 2's first morning gets its window and its calendar, as `Rest.tsx` has them.
Sound: `bell`, `knock`.
Why: somebody comes in from outside. One hears that before one sees it.
Files: `run/hub/Office.tsx`, `AtTheDoor.tsx`, `Caller.tsx`.

**11. The shop (6).**
Shall be: the shop grows out of its sign on the map in 240, whoever keeps it behind the counter, and goes back into it in 160; the city stays under it. The bell rings on the frame it stands. Then the wares are laid out: six cards from the right, 35 apart, the four things up from under the counter onto the shelf, REMOVE A CARD last, by 480 (`run/goods.ts`). The buttons stand at their places from the first frame and take a press when they did (500); only what is drawn in them is on its way.
Coins fly from the purse to the counter and the purse falls with them. The thing flies to the deck or the shelf in 320. SOLD falls as a stamp. Today the price is gone and SOLD is there.
Sound: `shop`, `laid` with the first ware to land and the last, `coin`, `fly`, `stamp`.
Why: money is short in this game, and today one does not see it go.
Files: `run/Fence.tsx`, with `Flights.tsx`.

**12. The end (1).**
Shall be: out of the ink 300 of dark, then the bulb flickers on. Strand's line is typed, 35 letters a second; a press shows all of it. The statement comes down line by line, 60 apart. Won: the newspaper drops in 320.
Sound: `bulb`, `key`, `paperDown`.
Why: it is the last page of a run.
Files: `run/Room9.tsx`, `Over.tsx`, `Bench.tsx`, `run/end/`.

**13. The end of an act (2).**
Shall be: the paintings dissolve into each other in 240 and come 2 % closer while they stand. ACT slides in in 160. The keepsakes are shown at 150 px and turn over 120 apart. The heal is drawn over the first painting, not on a black page.
Sound: a low note under ACT, by `place`.
Why: today the heal is a number on a black page.
Files: `run/Seam.tsx`, `ActCard.tsx`, `Reward.tsx`.

**14. Small letters.** Nothing under 15 px: the map's tags are 12.5, the heads in the settings 12.6, the run bar 14. The credits show titles, not file names. The district's bust is squashed to an oval. Two bare dots stand in the study.

**15. A first note (`run/hub/Margin.tsx`, `note-place.ts`).** It waits until what it names has stood in one place for 160, a second at most: the map grows for 300, and a note put there meanwhile hopped across it. Then the strip is stuck down from end to end in 160, and its line drawn in 180. It lies on no face, Augie's among them (only the stage draws him: `stage/reach.ts` `face`), and its line keeps 6 px from what it passes and ends on the thing itself: on a pin or its tag, never in the empty corner between them (`placeNote`, `parts`).

## Left out

- Needs what is not there: grunts and voices, airs for street, harbour and crowd, a gesture for each symbol, a caller in 3D at the office door.
- Decided before and kept: no shield drawn before him on the stage; he stands in the step's own pose.
- Taste: dimming every other chip while one acts, bodies that lie until the turn ends, the game's name on the lit marquee of the painting.
- The engine tells the stage of a finished step before its symbols land. The stage reads `placed` instead, so the engine stays as it is.
- In other hands: a dead map on a forced day, words and plates that lie on each other, chips over faces, pairs of keepsakes.
- Not judged: loudness by ear, dropped frames on his Mac, the tutorial, the telephone page, a boss on day 12, Act 2 into 3, the draft, the bench, the kit, the log. The same grammar holds there.
