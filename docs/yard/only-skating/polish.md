# Only Skating: the polish

How every moment of this game moves and sounds, and in which order it is built. Written from films of the moments a run meets most and from the page itself at 1728 by 934, on 23 December 2026, with the game's own sounds in it.

Times are ms at Normal. Fast halves all of them and leaves no part out. Places are px on that page. The number behind a heading is how often it happens in one whole run. Nothing here is a new rule, card, button, word or painting.

## Good already. Leave it, and measure the rest by it

- Her tricks, each with its own voice. The line gone through again at a landing, the sum climbing with it. The light of a big one.
- The way into a fight: she rolls in, they step up, the cards are dealt.
- LAND with its number and what it leaves the foe.
- The title's living picture, and that it stands at once.
- The painted scenes, the card pictures, the undercity on the map, "Drop in again" in one press.

## The grammar

She never stands still, and the army does. So what is hers rides, and what is theirs is heavy.

1. **A moment is a trick: push, way, landing, roll-out.** What rides goes off fast and stops soft: `cubic-bezier(.15,.75,.3,1)`. What falls goes faster and faster, stops on one frame, `cubic-bezier(.5,0,.9,.4)`, and gives 3 px for 60. Nothing bounces twice. Nothing pops up, and nothing is gone without having gone somewhere.
2. **Four moves, one for each kind of trick.**
   - **Flip**: a thing shows its other side. 160, about its long axis, the new side from the middle on. Cards dealt, cards offered, an upgrade.
   - **Spin**: a thing comes back or counts. One turn in 240, slower towards its end. Energy, coin.
   - **Grind**: a thing goes along an edge. Even speed, wheels heard, a dead stop. The way over the map, a chip in the line's bar, a boss's name.
   - **Grab**: the hand has it. Up in 80, back in 120. The pointer, a press, a card held.
3. **Sides.** Hers comes from the left, theirs from the right. What is over goes off to the left, because she has ridden past it. Going back runs the other way.
4. **A blow grows with what it does**, by one number, `forceOf` in `playback.ts`. Both are held at the contact, he as long as she.

   | she lands | 6 | 19 | 60 | 113 | 400 |
   |---|---|---|---|---|---|
   | force | 0 | .22 | .52 | .68 | 1 |
   | the stop | 75 | 147 | 197 | 214 | 250 |
   | he bends back | 20° | 28° | 38° | 44° | 56° |
   | felled, he is thrown, in his heights | 0 | .1 | .3 | .4 | .6 |
   | the number | 44 | 70 | 104 | 122 | 160 |
   | the picture jolts | 0 | 3 | 7 | 10 | 14 |
   | `land.hit` | 1 | 1 | 3 | 3 | 4 |
   | the music gives way, dB | 5 | 5 | 12 | 12 | 18 |

   The stops are today's. After the stop he comes back up once, in 240. One who is felled does not come back up.
5. **A row closes up and climbs.** 70 between two that come, each a step higher. 35 between two that go, each a step lower. A long count gathers speed, then a breath of 120, then the whole.
6. **No stillness over 250 while he cannot act.** Two are meant: 300 after the last kill, 500 when she is down. What lasts longer than 300 ends on a press, and that press chooses nothing.
7. **How loud**, in the levels of the game's `audio/patches.ts`: a landing -1 to -7, a blow into her -2 to -7, a body on the stones -5 to -10, their boots and swings -4 to -14, her tricks -11 to -14, a note of the line -15, coin -13 to -15, cards -12 to -20, a page -18, a press -22, the pointer -28. What is struck is louder than what moves, and what moves is louder than what is touched. The music stops with the last blow of a fight and as she falls, and comes back with the next page. The pointer speaks once in 60 at most, and never while a fight plays itself out.
8. **Reduced motion**: nothing flies, turns or shakes. Numbers and light still tell all of it.

## Before anything else

1. **Take `yard-trunk` into this game's branch.** It merges clean, and the game builds and plays on it. It brings what half of this list stands on: pages that turn (`docs/yard/shell/turns.md`), a lost stretch of the bar that stands pale and then runs out, a card nothing took that flies home, a played card that starts where it was let go, sounds for the pointer and for a press (`GameAudio.touch`, `docs/yard/shell/sound.md`).
2. **`client/pace.ts`**, made by *fight* in its first commit and read by both: GRAB 80, LET_GO 120, SHORT 120, FLIP 160, WAY 200, PAGE 220, SPIN 240, FALL 320, ROLL 380, KNOCK 60, ROW 70, AWAY 35, BREATH 120, QUIET 300, the two curves, and the same as style variables at the player's speed (`--grab`, `--way` and so on; 0 with motion off).
3. **`client/ways.ts`**, a door in `beats.tsx`, also in *fight*'s first commit: what `day`, `encounterStarted`, `runEnded`, and coin, cards, parts and health outside a fight show comes from `waysBeats(cue, at)`, which is *ways*' file. A page stands until the replay's `cut`, so a `hold` with `press: "ends"` before the cut is all the time a page needs to show where something goes, and Fast and the press are in it already.

## Who holds which file

- **fight**: `beats.tsx`, `playback.ts`, `pace.ts`, `sum.tsx`, `fight.tsx`, `line.tsx`, `hand-face.tsx`, `spot-board.tsx`, `pops.tsx`, `fallen.tsx`, `table.tsx`, `art.tsx`, `crowd.tsx`, `chipper.tsx`, `spot-play.ts`, `guide.ts`, `slice.tsx`, `shape.tsx`, `phone/fight.tsx`, `phone/line.tsx`, `phone/card.tsx`; in `skin/`: `theatre.tsx`, `cast.ts`, `parties.ts`, `poses.ts`, `plays.ts`, `tricks.ts`, `landing.ts`, `flight.ts`, `receiver.ts`, `shrine.ts`, `teeming.ts`, `below/`. Of the shell `cinema/`, `stage/`, `ui/plate/`.
- **ways**: `cover.tsx`, `skin.tsx`, `fonts/`, `ways.ts`, `index.tsx`, `bar.tsx`, `grid.tsx`, `views.tsx`, `pick.tsx`, `shop.tsx`, `closer.tsx`, `turn.tsx`, `end.tsx`, `intro.ts`, `phone/pages.tsx`, `phone/bar.tsx`; in `skin/`: `cover.tsx`, `site.tsx`, `map.ts`, `endings.ts`. Of the shell `app/`, `theme/` and the rest of `ui/`. The Stash, the offers and the Rest (`stash.tsx`, `offer.tsx`, `sellers.tsx`, `skin/hide.ts`) are being drawn again by others: their movement is added when they have landed.
- **sound**: `heard.ts`, `audio.ts`, `sounds.ts`, and `audio/` beside `client/`. `heard.ts` lays every sound on the beat that shows it, so a picture that is moved takes its sound along.

All of it is under `yard/games/only-skating/client`. A file that stands in no list belongs to whoever needs it first, and he tells the other. A test that holds an old number changes with it.

## Fight

**1. A foe is felled (55).**
Now: the blow throws him flat, 160 later he is upright again with 0 health and his threat over his head, stands for 650 and fades standing.
Shall be: he goes down with the blow. After the stop he goes over backwards, away from her, in 320, faster and faster, gives once, dust, and lies. A small blow drops him where he stands; a big one lifts his feet off the ground and throws him (table). His threat goes on the contact's frame. His plate goes when its bar has run out. He lies 700 and fades in 400 while the next deed is already running.
How: in `ownBeats`, a `hit` that fells him (`fells`) and for which he has no end of his own (`endOf`) carries `{ beat: "defeat", how: "down" }` in the same cue. The later `defeated` stays: the shell lets one who lies fade. Three small general mends in the shell, each with a test. `cinema/stage.tsx`: a blow's power stays whole as long as the blow is held, and falls after it; with a force, the bend is .35 + .65 of it. `stage/director.ts`, `goDown`: in the moment of a blow it waits for that blow's pause and goes on from the lean he has. `stage/timeline.ts`: a defeat of one who already lies takes no time. If he goes over like a plank, let the `defeat` pose that `cast.ts` and `parties.ts` draw, and no stage asks for, come in over the same 320.
Sound: `foe.falls` with his back on the stones, 320 after the stop, or when his own body lies (`bodies.ts` `fallsFor`).
Why: the best thing she does is taken back 55 times a run.

**2. The contact (75).**
Now: he is bent for one frame and swings back at once, while she hangs in the air for the whole stop. 6 and 60 bend him alike.
Shall be: both held for the stop. Then he comes back up once, in 240, slower towards the end. How far he bends is in the table. A blow that Block takes whole: 10°, no light, the ring of the guard.
How: the first shell mend of 1.
Why: the stop is what makes a blow a blow, and only half of it is there.

**3. The count and its number (75).**
Now: every trick has the same 280, the sum follows the last without a breath, stays behind beside the place she left, and a second number, in a serif with a hyphen, lies at his feet.
Shall be: the first trick has 320, each next one 12 % less, none under 110, the whole 1500 at most. From three tricks on, 120 in which she hangs at the top and nothing moves or sounds. The sum slams on from 1.5 to 1 in 120. The wind after it is 220 + 280 × force. That is never more than 50 longer than today, and 100 shorter for five tricks. In the last 160 before the contact the sum flies with her, faster and faster, and on the contact's frame it is the number at his chest: same letters, same size, 1.25 to 1 in 90. It stands 350, rises 36 and is gone in 140. Block or health lost by her: the same number at her chest, 44, rose with an ink edge. No minus sign anywhere.
How: `playback.ts` alone gives the times, `beats.tsx`, `sum.tsx` and `heard.ts` read them. The shell puts a figure's numbers on whatever bears `data-numbers-of` with its name: give each foe and her an empty mark at the chest, .62 of the height up, 24 away from the striker. `sum.tsx` takes 44 + 116 × force. `stage/fx/FxLayer.tsx` (fourth shell mend): the display face, the sizes from two style variables with today's as default, and the sign in an element of its own that a sheet can hide.
Sound: the notes close up by themselves. `land.rise` begins after the breath.
Why: the count and the hit are to be the best second of the game.

**4. The last blow (22).**
Now: the page is cut 900 after it, with her still in the air and him on his feet again.
Shall be, from the contact: the music is gone. Everything runs at .6 of its speed until he lies, so the stop and the fall are longer and he falls alone. Hand, line and plates slide off by the bottom edge in 160. She comes down behind him and rolls to a stop. When he lies, 300 of quiet. Then the page turns, and he is still lying there. In all 1000 after a small one, 1250 after a big one, 500 and 625 at Fast. A press ends it.
How: on the hit that fells the last one standing, `{ beat: "pace", rate: .6, press: "ends" }`; on the `encounterEnded` after it `pace` 1 and a `hold` of 300 that a press ends, then the `cut`.
Sound: the landing, then only his body (`foe.last`) as he lies and her wheels. `fight.won` with the page, as now.
Why: every fight ends here, and today it ends in the middle of a word.

**5. The hand (400 pointed at, 200 played).**
Now: under the pointer only the edge turns green, and after 230 a tip lies on the line. Dragged, the card is there twice, in the hand and in the air, and the whole stage turns grey-green with a dashed frame. Let go, it is back in the hand, and 100 later a copy sets off from there. The hand closes in one step.
Shall be:
- *Pointed at*: it grows from its foot to 1.18 in 80. Its top then just reaches the line's bar and covers nothing (tried on the page). The cards beside it move 14 aside, the next ones 7. Back in 120. The slot takes the pointer, never the card, so nothing flickers. A covered card's whole face rises from its own place in the same 80. The tip "Click it, then click the stage" is for the first fight of a run, until the first card is played. A card that cannot be played goes on saying why.
- *Picked up by a click*: 14 higher, leaning 3°, its shadow under it.
- *Dragged*: one card. Its slot stays empty. It leans into its speed, 8° at most, and is upright 120 after it stops. No wash and no dashes. What it can reach answers in 120: for a card without a foe her own light grows to 1.3 and the line shows an empty place at its end, edged in the card's kind; for a card with a foe the rings, as today. Let go over nothing it flies home in 180.
- *Played*: it sets off on that frame from the pointer, or from where a click had raised it, and shrinks into the empty place in 200. She pops at 60, while it flies. The hand closes in 120. One aimed at a foe, which goes to no place on the line, waits raised in the hand while her trick lasts and sets off 140 before her blow, so that both are on him in one frame.
How: hide the slot's outer element, not the card, or the shell has nothing to copy. Lay the card's `card` beat on the play's first cue (`playBeats`): the shell knows where it was let go only while the drop is being taken. Give the slots, which are keyed by card, a transition on place and width. The empty place at the line's end bears `data-zone` of the line, so the flight ends in it.
Sound: `card.over` (new), `card.lift`, `card.back`, `card.play` as it leaves.
Files: `fight.tsx`, `hand-face.tsx`, `beats.tsx`, `line.tsx`, and the phone's.
Why: nothing is done more often.

**6. A trick goes on the line (200).**
Now: 500 after the card is played, its chip, the points, the multiplier and every LAND change in one step.
Shall be, from the play: at 200 the card is the chip, and knocks. The points roll up in 160. At 260 the multiplier slams from 1.35 to 1 in 120, if it changed, and its kind's pip fills. At 320 the LANDs take their new number, 1.15 to 1 in 120, the nearest first, 40 apart. One that would now fell its foe slams from 1.35 and keeps a thicker edge. Her trick goes on under it, and the next card can be played.
Sound: `line.note` on the knock. Today it comes 100 too early.
Files: `line.tsx`, `beats.tsx`, `fight.tsx`.
Why: building the line is half the game, and today it happens after the fact.

**7. A landing that goes on to the next (20).**
Now: 840 and 780 from one foe to the next. She hangs in the air between them.
Shall be: she goes on through the row, 200 from foe to foe. The first has his whole stop, each next one 40. What is left over is her number, smaller each time. Their falls overlap like a row of stones.
How: the third shell mend of 1, and `pace` 1.7 from the second hit to the last.
Sound: each `land.hit` a step higher.
Why: it is the reward for a line too big for one man.

**8. She goes down (1, at the end of a lost run).**
Now: at 0 of 70 she goes on rolling on the spot, and a second later another page is there.
Shall be, from the blow: a stop of 214 however small it was, in full light, the music gone; the picture jolts as for no other blow and she is folded over what struck her. Then it throws her: she comes off her board, which rolls away without her, and at 545 she lies. Her number stands over her head, off the blow, and is gone before she falls. He goes after her and stands over her, his head bowed to her and what he struck with pointing down at her. Only as she lies there does it get dark, in 300, round the two of them: the light stays on her and on him. Hand, line and plates slide off in 160. She does not get up. The page comes at 1250, 625 at Fast, or on a press.
How: `{ beat: "defeat", who: HERO, how: "down" }` on the hit that leaves her with nothing, with a move of her own in `skin/tricks.ts` beside `offTheBoard`: its first third, without its way back.
Sound: `her.hurt.3` and `her.falls`, as they are. `run.lost` from 500 on, over the turn of the page.
Why: it is the last thing seen of a lost run, and today it is missing.

**9. A new turn (60).**
Now: energy goes from 0 to 3 in one step.
Shall be: at the turn's end the hand leaves for the discard, 35 apart, falling in pitch, while the first foe already draws back. When the last one is home the wheel turns once in 240 and its number goes up with each click, 70 apart. 60 later the first card. Each card turns face up on its way, 70 apart. A point lost to a wipe-out goes out alone.
Files: `fight.tsx` (`Wheel`), `beats.tsx`.
Sound: the clicks of `energy` are there. A dull one for the point lost.
Why: getting everything back should feel like it.

**10. The boss (3 come, 3 go).**
Comes. Now: he rolls in while the hand is dealt, and nobody says who he is. Shall be: he rolls in, 330 to 1280, brakes with his nose 3° down, back in 160, the picture jolts 8, dust. On that frame his name, in letters of 96, grinds in across the lower sky from the right in 160, stands 900, goes in 120. Then the cards. A press ends it.
Goes. Now: 113 on the Pay Wagon is the best picture of the game, then he stands whole again and fades. Shall be: he keeps the angle of the blow, still for 300. Then he sinks in two jolts, at 700 and 1100, and lies as a wreck while the light goes off him. The page turns at 1500. Two captions of the gods, which today stand for six seconds over an empty stage, become one line that a press ends, and the Bailiff crosses to her while it stands.
How: his wreck is drawn (`pose` "defeat" in `cast.ts`, `parties.ts`, `receiver.ts`, `shrine.ts`) and no stage asks for it: give each a move of that name, laid on the felling hit as `endOf` does for the undercity. `letGo` and `turned` get `press: "ends"`.
Sound: `boss.rolls`, `boss.step` on the jolt. `boss.falls` with its two low knocks on the two jolts.
Why: each act leads up to him.

**11. Their blow into her (120).** (`COMES` in `beats.tsx`, `skin/goes.ts`)
He draws back on his own spot for 150, weapon over his shoulder. Then he walks to her, strides of 88 to 130 by his weight, the heavy ones shaking the ground a little, and strikes in a pose clearly other than the one he walked in. He stops where his weapon ends in her and his body does not, by what he strikes with (`Way.reach`, `Way.kicks`, measured on the figures as drawn). Then he turns round and walks home. The next one draws back while he goes. Her turn starts when the last one is home, 350 after his blow. One of a wave that hurts her as it steps in comes in from the edge once the one before him has fallen, who fades in the 240 it takes to walk past him, and strikes 480 after he came into the picture (`swingIn`); what follows starts 80 after that. One on wheels rolls, one of the undercity hops, and the Pay Wagon and whoever shoots stay where they are.
The bodies out of files are everybody's since 24 December 2026: they stand on `skate/main`, and the branch `skate/figures` is from then on only another name for it. Whoever `WHOSE` in `bodies.ts` does not name is still drawn in code. A body's file is .6 to 1 MB and is fetched behind whatever the page draws now: on a first visit hers and those of her first fight beside the story's pictures, on the map those of the next stops. The page before a fight stands up to 6 s for them, from the press on; then it opens. Whose file is not here by then stands there as his own dark outline, as high and on the same ground (`skin/outline.ts`; `outlines.ts` is written off the files by `art/spans/outlines.test.ts`, run again for every new body), goes and strikes and falls as one piece, and is himself in the frame his file is here and he is between two movements of his own (`between` in the shell's `director.ts`), or as he begins the next. Nobody with a body is ever drawn as he used to be: when somebody gets his, his figure drawn in code (`cast.ts`, `parties.ts` and what only he wore or held) goes out in the same landing, and his height for the pictures into `sitter.ts` `HIGH` where it is not 1. Hers stays, unseen, for her body goes by it. A line that brought the title at less than 300 KB a second (the shell's `art/line.ts`) brings first copies of those, .32 to .58 MB, with half the triangles and small pictures, made by the build (`node/first-copy.ts`): beside the light file, at the size of a fight, nobody sees a difference. Whoever stands in one stays in it to the end of that fight; the light file comes with the map. No maker's file goes in as it came, 1.2 to 1.5 MB: `node packages/shell/bin/lighten.ts <his file> games/only-skating/client/skin/figures` makes it light (`--close` for Scuff, who stands as high as the window on the title), and beside the whole one nobody sees a difference. The first eight whole ones are in that folder's history at 6cd421eaad; shoot a card's or the story's picture that shows one large from his whole file.
One in a body out of a file (`bodies.ts`) strikes from the hip: his weight goes back and his trunk away from her, then the front foot steps in with its knee deep and the back one stays, his trunk leans and turns with the shoulder, his arm is out to its length, and what he carries lies level or falls. It ends half his height before his front foot. He sinks a little further for as long as the blow holds, and gathers himself back over his feet. Each blow is a row of poses in the shell's `cinema/figure/blows.ts` (lunge, butt, chop, heave, bite, punch, grab, haul, sweep, throw, shot, kick, whistle, order, guard), any two of which a stranger can tell apart by their black shapes; `STRIKES` in `bodies.ts` says which act is which, and a body's own `strikes` where he does it otherwise. A new body is a row there and no code: `strike.ts` brings to the pose whichever joints its file has. Where she stands higher than he does his hands go up to her. He backs home with his front to her and what he carries towards her.
What he strikes with has a touch: it lies on her body for the stop, or for 90 where the stop is shorter (58 at Fast), she folds over it, and only then is she thrown (`TOUCHES` in the shell's `director.ts`). The number, the sound, her health and every wait stand on the frames they stood on. He brings it to the height she stands at in that place, hand, foot or mouth (`lifted` in `strike.ts`, `endOf` in `cast.ts`), and the light and the ring of the blow are at the end of it, not at the middle of her (`landedAt` in `cinema/stage.tsx`). One drawn in code stops his arm where his weapon ends on her, and does not bring it down on his own ground under her board (`stopsAt` in `goes.ts`). A blow from afar has its light on her.
Who takes hold of her holds her: for a grab, a hook or the wrench (`pulls` on the shell's "attack") she hangs on it, is drawn a little way to him, and he lets her go.
The officers aim, whistle and point (`Way.does` in `goes.ts`, `KICKS` in `parties.ts`): the pistol is level at her, the light is on its muzzle and the arm kicks; for a whistle a hand goes to his mouth with it; an order is an arm out to those it is for, and a Sergeant turns round to his men, rifle up, and points it on (`rally` in `blows.ts`). They back home with their faces to her, as the others do.
Two on their ways never go through one another: who goes home passes behind, smaller, darker and a little up the ground, and who comes passes in front (`lane` in `director.ts`, `laneOf` in `cinema/stage.tsx`). It takes no time.
Under a quarter of her health she rides lower, breathes hard, her head hangs and a hand is at her ribs (`worn` in `skin/tricks.ts`), between tricks and after every blow. A trick begins as soon as ever and is itself. No word says so.
She comes into a fight on a last push, low over her front foot, and stops with her weight back and the nose up a hand (`comesIn`; `enters: "glides"`). Off whom she has landed on she is home in one hop, or past the last of them on the ground he stood on, and her dust flies there. Where a phone has little room over her she goes up as far as there is (`under`).
What he takes, he takes with that body too (`strike.ts` `HURTS`): his trunk goes back off it at once, his knees give, what he holds is thrown up after that and his head goes last and is up last (`FEELS`), and more of all of it the bigger the number: a 6 is a jolt, a 16 throws him about, whoever he is. One who stands ready for a blow of his own is bent out of that and stands so again after it. One it fells goes over from there (`falls.ts`), and his legs lie on the floor with the rest of him. The Greedygut goes as a tree does: a sway, then 580 from the end of the stop until the ground knows it, and his crate comes apart into the boards it was made of. Nobody waits for that: what comes next begins at 320, as after any other.
Whoever goes down lies whole on the ground he stood on: how low he reaches, with all he wears and holds, is measured on his body as he falls (`cinema/ground.ts`), so a new file has nothing to set. He lies a little further up the floor, behind whoever stands there. After the last blow she comes down with her wheels on that floor, beside the fallen where there is room and before them where there is none, and stops there; her shadow and the sparks lie at her wheels (`StageScene.ground`, `groundOf` in `table.tsx`). A blow's number goes with the body it stands on, home from a blow too.
What a place does to somebody is seen on him (`thrownBy` in `beats.tsx`), beside the thing's own move and in its time: on the Stair the back ones go over one after the other and get up by themselves, by the Statue the knight does, and anybody else who loses his move by it is thrown back with no light of a blow on him.
Who strikes from where he stands sends something over to her (`sentBy` in `blows.ts`, drawn in `skin/crosses.ts`): the Lord's kerbstones come over the floor, the Framer's frame, the Huntsman's net and the slip Velvet offers through the air, a cord and the Critic's stroke of ink from his hand to her. It leaves the tip of what he holds and is at her on the frame of the number, inside the wind-up he has.
With motion off he stands in his blow as long as its number stands, and who was struck last lies there until the page turns.
One whose file has no clips names its joints instead (`cinema/figure/joints.ts`): they are hung on each other as it is read, and he breathes, walks, is struck, strikes and falls by the same tables. His elbows and knees bend off the line he was posed with and never turn over, so no lining and no bare inside comes to the front; what hangs on him (a sign on a hook, the tails of a coat: `hangs.ts`) swings on after him and comes to rest. The Bailiff (`figures/the-bailiffs.jpg`, `figures/the-bailiff-in-the-larder.jpg`) stands with his pole on his shoulder until his hit is the next thing he does: then he leans at her over his front hoof, his open hand out for what she owes. He brings the pole over his head and it runs back through his hand, so that the hook ends in her; his boot to her as she closes in is a hoof, his pole left on his shoulder. How wide each stands is measured off his file (`reaches.ts`, written by `art/spans/bodies.test.ts`; a `reach` in his row goes before it), and each says how high all of it stands (`top`, measured off the file and asked of every foe by a test): the page gives it room, and his badge stands over the tip of whatever he wears, on a desk and on a phone.
The Attendant (`figures/the-attendants.jpg`, `figures/the-attendant-by-the-statue.jpg`) keeps his boots on the floor and under his coat, whatever he does: he comes over in three short shuffles on felt with his scraper before him, draws it back behind him and swings it along the floor and up at her. For Polish it goes low under her board and is drawn back to him, and the trick he takes is knocked off the iron then, not when their turn is over (`wiped` in `slice.tsx`); for Rope Off his other hand goes to the coil on his shoulder and hitches it up. What he does next he stands ready for: bent low over the scraper, its blade out before him, for Polish; the scraper in one fist and the other hand on the coil for Rope Off; upright, as ever, for the sweep. Struck, he hangs on to the scraper where it stands and folds over the blow, his middle back and his head down to his fists (his row's `hurt`), and felled he goes over in one piece like a plank, his front to us. His coat lies on the legs under it (`leg` in his file). In the Crater he is dusty and in the galleries darker (`dust` and `coat` in `bodies.ts`), and stays the same man.
The Mummer (`figures/the-mummers.jpg`, `figures/the-mummer-and-the-attendant.jpg`) is a man of straw with two boards on a hinge (`hinge.ts`), a hand to each. While Your Cue is what he does next he waits for it with them wide open before him (the scene's `ready`, the row's `waits`); then he leans back from between them and claps them shut on her, once, on the frame it lands. On a line that rides it is another blow: up on his toes, the boards past upright and past his knees, and the clap three times over. Slapstick has them all but shut, one stick, over his shoulder and flat down on her; while that is next he holds them shut and upright before him. For Take a Bow he goes down from the hip until the tuft on his head is on the floor, and comes up again. Felled he settles straight down into his coat, his head last, the boards flat before him (`heap` in `falls.ts`, which ends in a pose). As he stands he crouches and sways on no board, as she does on hers, and a beat after a trick of hers he has a small bad one like it: a hop, a turn that comes half round, a hand to his hem (`copies.ts`). One of them at a time, laid over however he stands, so what he waits with is still seen; nothing waits for it, and it is gone at once where he is struck or sent.
The Oathless Knight (`figures/the-oathless-knight.jpg`, `figures/the-knight-and-the-bailiff.jpg`) wears iron made of torn doors, and carries one sword and a sheet of paper. However he strikes, the shoulder of that arm comes so far round that his face is free as it lands. How he stands says what he does next: point down before him he only comes at her, sword laid over his shoulder and his weight back it is Great Swing, down over his head; trailing low behind him it is Backswing, up from the floor. For Offer the Pen he puts the point down and holds the paper out to her: it leaves his hand as the card Sign Here and flies into hers, and he takes the next sheet from behind his door (`gives` in `blows.ts`). Now and then he looks at the paper by himself (`idles.ts`), one of them at a time, never while something of his is about to come, and not with motion off. He steps on iron, the plate rings under every blow that finds him, and felled he goes over like a cupboard: the sword out of his hand, the door shut under him last of all, on its old hinge. Where he gets up again (`rises.ts`: `heaves`) it is the hand on the floor, one knee, the sword for a crutch, and up; no joint of him goes further between two pictures of that than in his fall. Whoever has no row there gets up the way he went down.
The Picture Framer (`figures/the-framers.jpg`, `figures/the-framer-and-the-attendant.jpg`) stands in a gilt frame as high as he is, a mallet in his other hand. The frame is no weapon to the shell but what he bears (`bearsIn` in `joints.ts`): it stays flat to us in a plane of its own however he turns, his hand stays on its bar, it never goes into the floor, and its bars give at the corners when he is struck. How he has it says what he does next: hung crooked it is Straighten It, the mallet up before him it is Hang It Up, held out at her it is Frame It, and that blow is the frame itself, thrust out with her in it. The trick he takes is then in the frame, by the picture its card has in her hand (`shows.ts`; `framed` in `slice.tsx` has it there on the frame his blow lands), wherever the frame goes, until she lands on him or he falls. The Block he takes off her is a pane of glass in it, over the trick where there is one, as long as he has any. Under a blow that finds him the wood knocks and the pane rings (`foe.frame`). Felled he goes down on his knees and over in what he stands in, and the frame opens at its corners and comes down round him, its top bar last (`wreck`; how each bar goes is in his file, `apart`); the picture is gone by then. With nothing about to come he holds the frame up now and then and looks at her through it, one of them at a time.
The Critic (`figures/the-critic.jpg`, `figures/the-critic-and-the-mummer.jpg`) is a thin man in pink with a paper nose and a quill as long as he is, and he writes with it on her. How he holds it says what he does next: level at her it is Two Stars, its nib low before him, clear of his own feet, Cut That, its nib upright before his eyes Sharpen. For Two Stars he comes over and stabs twice, drawing back between; number, sound and hurt are there on each of the two. Cut That he does from where he stands, one stroke through the air, and Sharpen is all he does on a turn he sharpens. Otherwise his free hand stays in his pocket. At First Night he watches (`MANNERS` in `cinema/figure/idles.ts`): while the line she stands in would earn a star he leans back and weighs it, from a landing without one he turns away, and for one with all of them he nods, the only time he looks pleased. Felled he goes over backwards in one piece like a tree; his hat comes off, his hand opens, and the quill stands by itself for a moment and then falls across him, last (`after` and `tips` in his file, `topples` in `falls.ts`).
Velvet (`figures/velvet-in-the-last-park.jpg`, `figures/velvet-and-the-bailiff.jpg`) stands on a board that hangs in the air, both boots on its deck and one hand in her pocket (`rides`, `pocket` and `hover` in her file). On a desk she hangs in the air over the ledge a boss stands on, higher than the Bailiffs (`air` in `spots.ts`); on a phone she is on the ledge. She goes over the floor without a step (`glides`), her coat behind her, and is heard to set no foot down. Her hand says what she does next: drawn back behind her shoulder it is Shove, held out and open it is Make an Offer. She is cold in the face while she fights and warm only where she offers. At 1 health she hangs (`hauled`): her toes off the deck, both arms down, her head low, the smile gone. That is the only way she stands from then on (`keeps`), so a blow finds her so and leaves her so, and the offer she had already said she would make is made from there. As the others close in, the next one after her puts his boot in, and where she is the last, the cord reaches out of her for it (`bootOf` in `beats.tsx`). As the Receiver takes her she drops off the board through her knees and lies beside it, and its wheels are on the floor (`dropped`). Faces and fingers come out of a file as the Cook's do (`features.ts`). Her pictures for the pages between the fights, and for a machine that draws no bodies, come out of the same file (`skin/sitter.ts`), and she is drawn in code no more.

Suet the Cook (`figures/the-cook-at-his-fires.jpg`, `figures/the-cook-and-his-men.jpg`) is the largest man of his act, in a red apron, a cleaver in one hand and the lid of his pot in the other. The cleaver goes back over his shoulder and comes down on her. The lid is what he bears, as the frame is the Framer's, and does all the rest: held up at his chest it is Grab for the Pot, and he claps it down flat over her; held out level at arm's length, his face away from the steam, it is Into the Pot, and the fire comes out from under it as he has it off. A pot that tips is answered with the dinner gong, the flat of the cleaver on the lid, and the next one is brought (`GONG`). His file has bones in his face and his fingers (`features.ts`): he roars as he strikes, is hurt by a landing that takes much, and smiles no more once the last pot is gone (`mood` of a figure). Now and then he looks round at what hangs there and worries, or blinks, never while a move of his is about to come, and not with motion off. Felled he lets go of the cleaver, sits down on his behind, on the floor itself, a hand on it at either side of him and his apron over his lap, and the lid rolls off and falls flat last of all (`sits`; `rolls` in his file; `figures/three-as-they-fall.jpg`). What he will do next is written behind his head and not over it, where the cleaver stands (`raises` in `bodies.ts`). At his fires the light behind everybody is a fire's and not the war's rose (`burns` in `hours.ts`): steel throws it back whole as it turns.
Colonel Grimshaw (`figures/the-colonel-on-his-wagon.jpg`, `figures/the-colonel-on-what-is-left.jpg`) stands on something that is drawn in code: his row is in `ABOARD` (`bodies.ts`) and not in `WHOSE`, `skin/aboard.ts` puts him on the wagon's deck, and `Cast.manned` has the stage tell the wagon of blows it has nobody for. What he does tells what the wagon will: the trumpet at his mouth and the arm out at her, and his men come; the finger straight up, and the gun is laid, and goes off as the arm comes down; the trumpet swung round behind him at whoever rides by too close. Now and then he wipes his temple. Struck, he answers on his feet, for the wagon and himself. As it goes over he stays on it, sits down on the end that is up as it strikes the ground, and his hat comes down over his eyes (`perches` in `falls.ts`); the gun drops away from him and not across his face. He is to be seen before the wagon is: he takes as much of the height as it does, and a light of the place's own stands behind him (`gate.ts`), a basket of fire where the wagon waits behind its men and a fire down the road, through the iron, where it stands alone. Both throw their light this side of the smoke: behind it a fire has no colour.
Lord Alabaster (`figures/lord-alabaster-under-his-collection.jpg`, `figures/lord-alabaster-and-his-attendants.jpg`) is the one villain and is in one body in all three of his fights: tall, stooped, white, a ruff round his neck, a satin train over one arm and a little carved hand on a long rod. How he has the rod says what he does next: held out at her he will push her, upright beside him he calls an Attendant, up at a cart he tips it, by the chain he drops a piece of the park. While the next thing is not his own hand he looks down at his floor now and then; when he is to strike he never takes his eyes off her. He looks frightened with less than a quarter of his health, or when what lies on her bar would end the fight. He goes down in two ways (`falls.ts` `lets` and `hands`): where he gets up again he is on his hands, the rod whole; at the end he lets go of the train, looks after it, and the rod breaks last, before the page turns. Where he gets up again his train lies on the floor behind him, flat to its end (`flat` in `hangs.ts`); the one he lets go of lies there in a heap, where his file puts it (`after`), lifted until none of it is under the floor (`comesApart` in `cast.ts`). He, the Critic, Suet, Velvet and Wheels each stand in a second, better file (`figures/five-better-files.jpg`, old above new).
An Unbending (`figures/the-unbending.jpg`, `figures/the-unbending-goes-over.jpg`) is a walking door: green planks on two short legs, a bell for a head, and a hammer made of two bells. His captain is a seventh taller, with larger bells on his hammer and a wider one on his shoulders. How he stands says what he does next: the hammer up off the floor and leaning over to her it is Hammer (Great Hammer for the captain); down in his knees, bowed, his free arm across his planks it is Plate Wall; turned to us with that arm held out wide it is Turning Round. The hammer goes over in one long half circle and its bells land on her; for Plate Wall he comes on with all his front, flat, as a door is pushed to; Turning Round swings the free arm round like a gate. He bends nowhere: struck he rocks on his heels, and at the end he goes straight over backwards off them, the hammer still in his fist, lies, and only then his hand opens and the hammer drops, shaft first and each bell after it (`foe.hammer`). Where the Statue only trips him he keeps hold of it and comes up as stiff as he went down (`falls.ts` `slams` and `tips`). The statues on the captain's parade ground are cut in the same shape (`skin/spots/parade.ts`).
The Crawler (`figures/the-crawlers.jpg`, `figures/the-gorged-crawler.jpg`) is no man: rings one behind another on ten feet, a jaw, two feelers and a kerbstone in its teeth, and a kind of moving of its own for it (`cinema/figure/crawl.ts`), which a file asks for by its `kind`. It goes low in short rushes with a stop between, a wave through its rings and each foot on the floor until the next step; at the kerb it leaps with its front half and bites up at her board, the stone still between its teeth. A Chew is two bites, the second from where the first left it. For More Come it bites, then stands up on its hind feet with its mouth open and rattles, all the way home and a moment there, and the one it called comes up out of the ground behind its place, small and dark, head first, and down on to its feet (`surfaces`; the turn waits no longer for it than for one that walked in). One whose hole caves in under it goes back the same way, tail first and down into it (`sinks`). Struck, it is thrown along its length. Felled, it is on its back in 230, and by 500 its legs have gone limp over its belly, no two alike (`rolls`). No two of a kind stand alike: each has its own place in the breath and in the step, holds its head another way and stands turned a few degrees further. In a row one lies with its head over the tail of the one before it (`HEAPS` in `table.tsx`), in front of it, and whoever goes home behind the row is darker and a little further up the ground. The Gorged Crawler wears the same body: the rings behind its neck swollen to 1.6 (`swells`), its plates still one over another, paler dust on it, and longer, slower, heavier steps (`hauls`).
Scuff's own body out of a file (`skin/figures/scuff.glb`, `figures/scuff-in-the-first-fight.jpg`, `figures/scuff-over-a-trooper.jpg`, `figures/scuff-on-the-title.jpg`) brings no move of its own: the drawn one is posed as ever, unseen, and the new body goes where her joints go (`cinema/figure/follow.ts`), so every trick, blow, fall and greeting is still one table (`skin/tricks.ts`), and a new trick needs nothing for her. Her feet stand on whichever side of the board is up, a hand on the board has its palm at the edge, one she stands on upside down lies flat on the ground and she comes down as far as her arm is short, her fingers shut to a fist, hang loose or lie flat as the pose has them, her arms go round her trunk and her knees (`elbows.ts`), nothing of her goes into the ground, and her coat and her bag swing after her (`cloth.ts`). What a god has changed on her is hung on that body too (`skin/given.ts`). All her tricks on one sheet: `figures/scuff-tricks.jpg`.
Wheels fights nobody and is no body of the stage (`figures/wheels-at-the-shop.jpg`, `figures/wheels-and-scuff.jpg`). Every page she stands on has a picture of her out of her files (`skin/people/`), in that page's own light, with her cart and her shadow: over the first parts, at the Shop, with the boards after a run won on Hard, and small on the map. They are drawn by rays, in node (`skin/render/wheels.ts`, `skin/render/rays.ts`): no browser, a minute or two each, `--draft` in seconds, and anybody else's file can be drawn so. What she does is written down joint by joint in `skin/people/wheels.json` and put on her by `skin/wheels.ts`. She answers by a second picture laid over the first (`wheels-stands.tsx`): her fist goes up as something is bought, and for a run won on Hard; her hand sinks while a thing too dear is looked at, and for a moment after. At the Shop on a desk, with motion on and a graphics chip, she comes alive in her picture's place once nothing else is waited for (`skin/wheels-alive.ts`): she breathes, rolls a hand's breadth, blinks and looks at what the pointer is on. Where the page's frames come slower with her than without, her picture is back. 24 December 2026, from the owner's side: Wheels wears nothing on a cord round her neck; her tool looked like a cross on a chain.
The cards' pictures and the story's show the same bodies (`skin/sitter.ts`, lit by `skin/studio-light.ts`; the first twenty, old above new: `figures/scuff-on-the-cards.jpg`). A line of `covers.ts` still puts the joints of the figure drawn in code, unseen, and her body goes there: her soles stand on the board, a hand goes on the way its arm points, her arm is a little longer, her face at rest looks along the board where the drawn one's looked out of the picture (a line that wants her eyes turns `crown`). Her coat and her bag swing by the 300 of the trick before the moment of the picture. One of theirs moves by himself there: a picture says where he stands, how high and what he does. Where the story needs more of him (Nibs with half a board, the Attendant who stops his broom over her line), `skin/limber.ts` lays his limbs after that: it turns a joint, brings a hand to a place, bends a leg, takes a thing off him. All of the story's pictures, old beside new: `figures/pictures-scenes.jpg`. On a desk a story picture loses about a quarter of its height, nearly all at the foot (`middle` in `art.tsx`), and on a phone its two ends: whoever speaks stands between them, in the upper three quarters.
Where the eye stands for a card (thirty of them, old above new: `figures/cards-taken-anew.jpg`; fifteen that a stranger still could not tell: `figures/cards-read-again.jpg`). A card's window is as high as its words leave it: at the desk from .29 of its width (Primo, Break a Leg) to .72, and Ollie, which has no words, is square; the picture is two wide and one high, so a high window shows its middle half and a low one loses a sixth above and a quarter below. In a hand every window is as high as the card with the most words leaves it (about .42 of the width), so a head stays under the top sixth of the picture. So what matters stands in the middle, and a card with many words has her whole and smaller (`fill` .6 to .75). Her body reads best from nearly level with her (up -10 to 15): from far below one sees the lining of her coat, from behind the coat and the bag. A card of two signs or more carries them on a plate over the lower right corner of its picture, half as wide as the card in a hand of ten: she and the board stand to the left of it and above (`put`). A phone's narrow card shows the middle two fifths of the picture, its cost over the lower left: what stands further out than a quarter of the way from the middle (`put` past .3) is not seen there. A flip card has a round piece cut out of the top: her head goes under it, or the picture is of the board and her boots. In one kind's colour the neighbours differ by what is near: the whole of her, two boots and a board, a hand, a board on its edge, her seen upside down.
What it does to her (`reels` and `jarred` in `skin/tricks.ts`): it meets her in the chest, she goes back over her back foot, the board tips up under the front one, an arm comes up and her head goes last. A heavy one drives her back six times as far as the lightest. She is up again within 320 to 530. Behind her Block the board takes it, and she gives a hand's breadth.
The cyan is hers alone: no foe trails it and no blow of theirs flashes it.
Block takes all of it: her board is up between them before he comes, the board has the light and the sparks go off sideways, nothing white is on her, she stands, and he bounces off it. Block takes some of it: the board gives and she is hit, both seen. The contact, the number and her bar are one frame.
She comes off her board (a bail): he is home first. The health it costs stands as a number at her body on the frame she comes off.
A debt let go: the god's line begins, 500 later the horned one turns and walks off, and 250 after that the new turn goes on under him. What the gods say to it is sprayed over the whole sky in their violet, 480 from left to right, stands 1600 and goes in 220 (`let-off.tsx`), on a phone 560, where it lies over all of them and is gone before the first blow; then the same words stand small where everything said stands, until she acts. A press that acts ends both.
Still to do: her plate jolts 4 for 60. Coin a foe takes (20): three to six coins leave her at the contact and fly to him, 260, 40 apart, instead of a stamp at his plate (`lootOf`; the coins of `PayFlight` are there). Grabbed, Roped, Whistled and Sanded come from the one who does it, 200, and land on her as the stamp.
Why: one must see who did it, with what, and what it cost.

**12. RIDE ON (5 to 40, as he plays).** (`theirTurn` in `beats.tsx`, `skin/street.ts`)
Her push is first and alone for 200, and the street runs back under her with it. Then the front one comes, once: his boot, and his blow from the same stand beside her, for which he only draws back again (90). Only then he goes home. With two or more of them the boot is the front one's alone and the others come after him. Where he has no blow of his own to follow it, he walks home at once and what comes next starts 60 after his boot, so her push costs the turn nothing. The Pay Wagon never leaves its track: it lurches at her from there.
Still to do: for each ride since she last landed the row stands 16 nearer, four times at most (`table.tsx`, the figures only).
Why: the other half of the one choice this game has.

**13. Low and wide foes (15).**
Now: her board stops 120 above a crawler and to the left of it.
Shall be: the end of her flight is the middle of his upper third, whatever his height and width; at a low one she comes down steeper.
Files: `skin/landing.ts`, `table.tsx`.
Why: a blow that does not touch is no blow.

**14. Small.**
- LAND's words (60): 40 of them lie on the foe as soon as the pointer rests there. After 900, beside him, or at once by the right button.
- The chalk ring of a spot (10) lies over LAND. It goes behind, on the ground, and is gone when a landing begins.
- An Ultimate (20): instead of a white star the four symbols of the kind light up on the bar one after another, 70 apart, on three rising notes and the blow, and her trail has that colour.
- Block gained: the shield on her plate slams from 1.25 to 1 in 120. At a blow it counts down.

## Ways

**1. The letters (500).**
Now: every number, button and title stands in whatever Arial and Georgia the machine has.
Shall be: League Gothic for names, numbers and buttons, Source Serif 4 for what is told, Courier Prime where a typewriter wrote. They were chosen for this game and lie, cut to size, in `yard/packages/client/src/shared/ui/faces`: 54 kB for all, 6 for League Gothic, which comes with the first page. League Gothic is narrow, so what is set in it grows by a quarter: 24 for a plate's health, 26 for a card's name, 28 for a button. The rule on a card stays as it is, because League Gothic cannot be read at 16.
How: `client/fonts/` and `loadFaces`, as Broadside's `theme.ts` does it. Then every page once at 1728 and on a phone: nothing cut, nothing under 15.
Why: one evening's work, and it is on every page.

**2. The title (1, but the first thing anybody sees).**
Now: ONLY SKATING in one line of plain capitals, a sentence, four grey boxes. The still of her that stands first is half the size of the one who then moves, so for a moment there are two of her.
Shall be: her name is sprayed on the page by the hand that sprayed the board over the Stash: verdigris, two lines, letters 164 and 184 high, 850 wide, turned by -3°, paint that ran down in three places. Tried on the page; it holds against the cathedral and leaves her the right half. As an SVG of 3 kB it is printed by the build with the rest of the page, so it stands at once.
Under it the sentence in Source Serif italic, 25. Under that the ways to begin, always in this order: CONTINUE where there is a run, 340 by 74 and by itself over the others (before them on a phone), then REGULAR, HARD, TUTORIAL side by side and of one size, 200 by 74, letters 50, 18 apart. One of the four is lit, and told by its colour alone, bone with dark letters: the run to go on with, else what was played last, else TUTORIAL for somebody new. The others are a line of bone round dark, and the can pulls a stroke under the letters of the one the pointer is on. Under them, small: WIKI, SETTINGS, CREDITS in bare letters of 28, PLAN A RUN too. All of it from x 100: the name from 66 to 520 down the page, the sentence at 548, the ways at 640, the row at 766; with a run saved the ways from 602, the row at 816. The picture goes to both sides of any window up to 2400 by 900 in shape (`titleFills`).
(The owner, 2026-12-24, for every game's title: "general rule instead of the hard/easy start where you have to click new game and then difficulty every game should have a "Regular" and a "Hard" difficulty options, as well as a tutorial that you can click on".)
The still of her is drawn at the size and place of the living one and fades under her in 160.
How: a sheet in `cover.tsx` over the shell's `Title`, whose `h1` stays for a screen reader. The strokes are at the end of this page. A blur of 3 for the soft edge; a fine noise takes out pores; a second blur of 15 through a coarse noise gives the mist.
Sound: her wheels and tricks, quietly, once a press has let the page sound.
Why: today the name is the only thing on the page that nobody drew.

**3. REGULAR and HARD (1).**
One press begins the run: she pushes off, 120, and rides out of the picture to the right in 420, and the first picture comes from behind her. A press before the script is here is kept, with the stroke under it, and done as it comes.
While a run is saved the first press asks, in the button's own place: painted over by the can, START ON HARD? in dark letters, its size and its place as they were, with what is given up in small letters under it ("Gives up your run in Act 2, and your 4 wins in a row on Hard."). The second press begins. A press elsewhere, Escape, or 4 seconds with the pointer elsewhere (8 for a finger) and it is the button again; a second press sooner than 500 is a double click's and answers nothing. The others stand on beside it where they stood, TUTORIAL too.
Whoever has boards of Wheels's to choose from begins a run on Hard with their page. The name goes up to .5 of its size at the top left in 200 (`view-transition-name`), the old words leave to the left in 120, the new ones ride in from the left in 160, 35 apart. The boards lie two and two, 360 wide each, short of her hand; on a phone four side by side, and her name gives them its height, on the lowest phones all of it. At the foot BACK, and beside it the small wall of them all.
TUTORIAL never begins by itself, and is left by Skip or Escape at any moment, for the title with REGULAR lit.
Files: `title.tsx`, `gives-up.ts`, `cover.tsx`, `skin/cover.tsx`, `turns.ts`.
Sound: `board.push`, then wheels that go.

**4. Buttons (200).**
Now: over, one line changes. Pressed and let go, nothing.
Shall be, for all of them in one place: over, lighter and 1 px up in 80. Pressed, 2 px down and darker on that frame. Back in 120. One that cannot be pressed says why when it is pressed, and gives 3 px to each side, once, in 120.
Files: the shell's `theme/css.ts`; the look by the game's sheet.
Sound: `card.over` at half its loudness, `ui.press`, `ui.no`, through `GameAudio.touch`.
Why: today one cannot tell whether a press was taken.

**5. Over the map (27).**
Now: a stop is pressed, and 35 later another page is there. Nobody has gone anywhere.
Shall be: the stop's ring closes from 1.15 to 1 in 80, the other ways go to .4 of their light. She pushes off, 60, and grinds along the dotted way in 320, her line drawn solid behind her wheels, and stops dead in the ring, which knocks. Then the page opens out of that ring: a hole in the map that grows from there in 300. A press on the way there jumps.
How: `waysBeats` gives the `day` of a journey a `hold` of 380 that a press ends. The map stands until the cut and knows both ends: where she is (`shown`) and where she is going (`obs`). The hole: a round mask on `::view-transition-old(root)` at `--turn-x`, `--turn-y`.
Files: `grid.tsx`, `ways.ts`, `index.tsx`.
Sound: `board.push`, `board.roll` as long as the way is, the ring's knock.
Why: 27 times a run she could skate, and does not.

**6. From page to page (70).**
Shall be: forward, the page that goes slides 72 to the left and fades, the one that comes rides in from 40 to the right, both 220. Back (Leave, Back, a drawer shut) runs the other way in 160. The run bar stands still through all of it (`view-transition-name`). A drawer or a panel comes from the right, 160, and goes in 120. Into a lost run's page: 400 of dark.
Files: `index.tsx` (`turn`), a sheet beside it.
Sound: `page.turn` once, by the way it goes.
Why: a plain fade is every game's. This one rides past.

**7. The reward (22).**
Now: everything stands there in one frame, on the cut, with the gong.
Shall be, once the page is in: coins fly from "+16" to the purse in the bar, 40 apart, eight at most, and the purse counts with them: 300 for 16, 700 for 100. In the same time three cards slide in face down from the right, 160 each, 70 apart, and flip, 160 each, 70 apart. All of it is over at 700 at the latest. A press before that shows all of it at once and takes nothing.
Files: `views.tsx`, `bar.tsx`, `ways.ts`.
Sound: a tick for each coin, a step higher each. A slide for each card, a flick as it turns. `fight.won` under it.
Why: what was won must be seen to come.

**8. A card is chosen, or none (20).**
Now: under the pointer the edge changes, and a tip repeats the name over it. Pressed, the card is gone, and the deck says 11 instead of 10.
Shall be: under the pointer 1.06 in 80, the others at .75 of their light. No tip. Taken: the other two drop off the page, 160, 35 apart. This one lifts, 60, and flies to the deck's button in 240, down to 24 px. The button knocks and counts on that frame. The page turns while it knocks. Skip: all three drop.
How: `waysBeats` gives `cardGained` a `hold` of 300 that a press ends; `useSince` and `designRect` are there for the flight (`PayFlight` in `spot-board.tsx` does the same for coin).
Files: `views.tsx`, `pick.tsx`, `bar.tsx`, `ways.ts`.
Sound: `card.taken` on the knock, `card.gone` as the others go.
Why: it is the one thing a run is made of.

**9. The bar counts by itself (150).**
Purse, health and deck roll to a new number in 300, brass when it rises, rose when it falls, and their sign knocks as they stop. In a fight too. At the end of an act the bar shows the new health when the line that says so is on the page, not two pictures before.
Files: `bar.tsx`, `ways.ts`.
Why: whatever is gained or spent anywhere is answered in one place.

**10. A part, a gift (10).**
Shall be: a part flies from where it was offered to its place in the bar, 320, lands with a clink, and its ring glows for 400 (`PartHeld` has the ring). A god's gift: today the closer shuts and for 525 there is nothing. Shall be: it burns into its place in the bar in that time, in violet, and his Bailiff's outline steps up behind her.
Files: `views.tsx`, `bar.tsx`, `ways.ts`.
Sound: a clink. For the gift the voices that are there.
Why: these are the things a run is remembered by.

**11. A closer look (30).**
Shall be: the thing itself rides from its shelf to the middle in 180 while the page behind it goes to .4 of its light. Back: 120. Bought: from the middle to the deck or the bar, as in 8 and 10, and the coins leave the purse at the same time.
Files: `closer.tsx`.
Sound: `card.slide` there, `card.back` back, `coin.spent`.
Why: today it is a second page that covers the first.

**12. The lost page (1), built 24 December.**
The fight's last picture goes on: the page comes nearer to the two of them in 900, he who struck her stands over her where the blow threw her, and the light stays on both. At one who has no legs to come to her on (the Town Clock, the Pay Wagon) she lies at his foot. REGULAR and HARD can be pressed from the first frame, and one press begins the run at its map.
Files: `end.tsx`, `stood.ts` (who stands where), `last.tsx` (the light).
Sound: `run.lost` runs on from the fight.
Why: it must show her.

**13. The won page (0.2), built 24 December.** She rolls in where the fight was won, stops, and holds her board up over her, as large as the page has room for. Files: `end.tsx`, `stood.ts`, `skin/tricks.ts` (`glad`). Why: it is what she wanted.

**14. The intro's pictures (1).** Each comes 4 % closer over 6000 while it stands. A press goes on at once. Files: `intro.ts`, `ways.ts`; if the shell's intro cannot do it, `app/Intro.tsx`. Why: they are good and stand like slides.

**15. The Rest and the Stash (12), when their new pages have landed.** Rest: she lies down, and the bar fills in 500 with her breath. Fix: the card flips once, 160, and is the better one. Double: a second slides out from under it, 160. Take one out: it drops. Then as in 8. Files: theirs, by agreement.

**16. Small.** A stop's tip stands beside it, never over the stop above. Scuff's first hint stands clear of the first trooper's plate. Music comes back in 600 with each page.

## Sounds that are missing, and where they fall

- `card.over`: a fingertip on card, 40 long, -28. Pointer on a card in the hand, on an offered card; at half that on a button.
- `ui.press` and `ui.no` are drawn: `GameAudio.touch` asks for them.
- `foe.falls` with the body at 320 after the stop, `foe.last` as he lies (about 780 after the contact, 390 at Fast), `boss.falls` with its knocks at 700 and 1100, `run.lost` 500 after the blow.
- `land.rise` after the breath. `line.note` on the chip's knock, 200 after the play.
- A coin's tick that rises. The flick of a card turning over. The clink of a part. A dull click for a point of energy lost.
- `board.roll` as long as the way over the map, and the ring's knock. `board.push` on RIDE ON's own press.
- Three rising notes for an Ultimate.

## Left out

- Needs what is not there: music of a won fight, a crowd's voice, a gesture for every card that is no trick, new pictures for the lost page.
- Taste: a heartbeat under a quarter of her health, foes that stay lying until the fight ends, a card's foil by its rarity, her shadow over the map.
- In other hands: the look of the Stash, the offers and the Rest; words and legends; what a spot's trick or a boss's rule does; the guns' and the fire's own voices.
- Already right: a list of what she did at the end of a run, the length of a trick, how fast a fight can be skipped.
- Not judged: loudness by ear, dropped frames on his machine, the phone beyond its layout, Acts 3 and 4, the zine's end pictures. The same grammar holds there.

## The strokes of the name

Each letter in a box as high as 1: how wide it is, then the strokes of the can, a curve through the points. A letter is set at .72 of that width; the next begins .2 of the height further in ONLY, .165 in SKATING. ONLY is 164 high from (44, 58), a line of 29; SKATING 184 high from (40, 278), a line of 33; each letter up to 3 % higher or lower. In a box of 960 by 520 at (64, 52), colour `#7fd8b8`. The runs: (442, 226) 44 long, (148, 452) 26, (474, 462) 36, a line of 6.

```
O .74  an ellipse round (.37, .5), .36 by .5, 15 points, from -63 degrees, -27 degrees apart
N .78  0,1 .02,0 | .02,0 .74,1 | .74,1 .77,-.03
L .60  .01,-.02 0,.98 | 0,.98 .62,.95
Y .76  0,0 .36,.5 | .78,-.04 .36,.5 .3,1.02
S .70  .68,.13 .42,0 .1,.13 .11,.37 .42,.5 .69,.66 .63,.92 .32,1.01 0,.88
K .70  0,-.02 .02,1 | .68,-.02 .05,.55 | .2,.43 .74,1.02
A .74  0,1.01 .36,-.02 | .36,-.02 .75,1.01 | .12,.68 .62,.66
T .70  -.05,.03 .74,-.01 | .34,.02 .35,1.01
I .05  0,-.01 .02,1.01
G .74  .69,.14 .4,0 .1,.2 .02,.55 .18,.92 .46,1.01 .71,.85 .72,.57 | .73,.57 .42,.58
```
