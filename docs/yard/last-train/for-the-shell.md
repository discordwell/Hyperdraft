# What Last Train would like of the shell

Collected from the units that built its polish on 23 and 24 December. Those under "Open already" are doors made on
`lasttrain/main` (small, each with its test, each leaving the other games as they were) that come to the trunk with the
next landing, for the shell's lead to look at; the others are done in the game for now, and each says where, so that what
the shell takes over can go out here.

## Open already

**A card and the page**
1. `Skin.css`: a skin's own rules, last in the skin's sheet, so that they stand before the script does.
2. `CardSlots.sides`: a card's words in named parts (Play, Couple).
3. `CardSlots.whole` with `CardDrawn`: a card's whole face is the game's; the shell keeps the element, its explanation, its
   presses and its flight. It takes the place of `shape` and `nameFrom`, which are gone.
4. `Plate` `hung`: one thin row with its signs hung under it, each keeping its place; `rowFit` fits the row by all it may
   ever hold, so nothing in it moves as Block or the forecast comes and goes. Only a `hung` plate asks it.
5. `ui/card/diff.ts` `changeIn` with `Change`: a text and what an upgrade makes of it, written once; `CardFace.was.inPlace`,
   `ChangedRules`, and `RulesText` and `CardAlso` exported for a game's own face.
6. `BarItem.sign`: the bar's number takes a drawing in the glyph's place.
7. A tooltip opened by the keys stands by what `opts.anchor` names, as one opened by the pointer does; `data-why-at`: a
   finger is told why at that part of the thing, not under itself; `focusQuietly(el, options)`.
8. Mended: a phone's drawer whose list gives up its foot (`ScrollMore`, `footRoom`) added the page's pixels to the
   window's. At 667 by 375 the settings opened from the title were a blank page, in every game with a drawer there.

**The first page**
9. `node/early.ts` names the app's scripts after the early title's script. On a line of 75 KB a second the title stands at
   1.3 s, not at 3.6 s, and every game gets it. A drawing's mark is made once per place; the early page's numbers are told
   as shares of the window (`toldOf`).
10. `import still from "...webp?still"`: a small copy as a data address, for a page turned before its painting is here. A
    page's small copies share one budget.
11. `useAlone`: under a story the game draws over the whole page (`Intro.draw`) the page, its stage and what comes behind
    wait until the story's pictures are here. `Store.passing`: no stage for the title and the new-run page when START was
    pressed before the script stood.

**The stage**
12. `Beat hit.light`: a scratch stays in its own drawing, is knocked two fifths as far, and lets the next cue come 70 ms
    sooner. The impact's star grows with `force`, a killing blow's reaction keeps the `force` of its hit, and a hit of 0
    that nothing held writes no number.
13. `Beat card.ms` and `status.ms`: how long a card or a stamp flies. `attack.own` with `flies`: the scenery moves the
    attacker itself and the shell only times it.
14. `looks.bursts` (the attack picture only so many ms from the contact), `looks.plateStays` (one carried off leaves his plate
    where it stood so long after the blow), `looks.rigid` (a machine does not bend), `leaps: "springs"`.
15. `ArtTable.footAt(art, pose)`: where the foot is in a picture whose weapon or burst reaches the ground.
    `drawnFacing?(art, pose)` is asked for each pose: a foe that runs one way and strikes the other needs it.
16. `GameClient.stamps`: the look of a number: its edge, colours, size by weight, how long it stays.
17. `Fill ends`: a fighter's last health runs out in 120 ms, in every game.
18. `ride`: one who climbs onto a carrier sets out from where his blow has him and is never higher on the way than he will
    stand; a boarder waits for his own blow (`Rig.boards`); `StageFigure.climbs`.
19. `Director.edgeBehind` with `ActorView.inside`: whoever is struck near the edge is not knocked out of the window.
20. `StageFigure.comes`: the game's own drawing brings this figure in so many ms, and nobody else's coming begins before.
    `Scenery.dress` may answer `"away"`: the scenery draws the figure itself for now. `Director.snap(shown)`: a stage shown
    again brings who has `comes` all the same.
21. `StageFigure.lies` with `stage/lying.ts`: who fell last lies where he fell while his page is up. `Carry.brought`: what a
    page has brought up beside the train goes with the land. `StageScene.elsewhere`: a scene that is another place has
    nobody of the place before in it from its first frame.
22. `ShellState.hurried`: a press has ended what is playing, so a game's own drawing can end its part too.
23. `Slice.holds` and "turnBack": a lesson that can be tried again from the turn before.

**Music**
24. `goesOn` on a file bed: wanted again, it plays on from where it was left, so a track gets past its first bars.
    `AudioBed.begins`: where in itself a drawn tune may begin, the next one each time it is wanted.

**Since the evening of the 23rd**
a. Hand: `mark(place, lit, over)`: over one place the others' marks may go out. `heldOver(place)`: where a held card stands
   beside the place it is for (`HeldLook` in drag.ts), and it glides there. The row's arrow is a button.
b. `Presses` (App.tsx): a press that took a step, or hurried one, pressed again within half a second in the same place does
   nothing, in every game. With it END TURN takes a press as soon as nothing is pulled: 40 to 55 ms after the foes' turn.
   Of the trunk's own manners of the hand all stand; two doors of ours stay beside them: a held card stands beside its place,
   over no number (`HeldLook.at`, `lean`), and a finger's hold shows the card in the game's own look (`atOnce`).
c. An explanation with no line opens nothing by pointing; a card's how-to line stops after it has been shown often enough.
d. `Views.credits`, `Views.rules` with `RulesPage`, `wiki.lettered`: the ground and the head of these pages are the game's, the
   keys, the focus, the way back and what is read stay the shell's. `WikiBody more`, `CreditPage` exported.
e. `Carry.past`: a figure the scenery brings in from past the page's edge, or takes out over it, is not held inside
   (`edgeBehind` leaves it alone): a train that rolls in, a boss who comes up from behind.
f. `StageFigure.bare`: a figure that is part of a painting is drawn without the skin's keyline.
g. A blow whose picture has its burst painted bursts there alone, at the weapon's end (game.ts, effects.ts).
h. `Beat under`: a cue over so soon after it began that what it shows runs on, with motion off too and never nearer than
   200 ms (`APART_MS`); `withItsBlow` takes a fall's own scenery with it, so the last one felled falls with the blow. A letter, a number or Enter hurries a replay that the player did
   not start, as Space and Escape do.
i. `looks.passes`: one left behind goes past others nearer the eye; one who leaps home comes in one arc, over or behind whoever
   stands in the way.
j. core: a mechanic's `acts.play` may say which of its acts are plays (`is`, `menu`), so that a search weighs them with the cards (a Cinder thrown
   out of the ash pan); `hooks.shuffling` is told before the discard pile is shuffled in (what it holds goes into the draw pile).

k. The attacker's crouch and lean begin with his attack (director.ts `springs`), and a `light` hit does not flash.
l. The rules on a page of the game's own (`Views.rules`) and the trunk's early index (`wiki.index`) stand together: Layer.tsx
   reads `read` for both.

## A page gives way to the next (client/going.ts, land.tsx, turn.tsx)
25. "This thing goes to that number": a card taken, a thing bought, money, flying from one page to the bar of the next,
   whose number counts as it lands. Mothlight has written it, and Last Train again.
26. A turn of a page may start at a place the game names, not only at the pointer: `GameClient.turn` answering
   `{ ms, at: { x, y } }`. By keys there is no pointer.
27. A named part of the page that goes, drawn under the page that comes: what falls away behind the new page is a copy the
   game makes itself today.
28. A copy under `inert` is dimmed as a control that takes no press; it wants a mark that says it is a copy.
29. How long the stage rolls a vehicle from one page's rail to the next is fixed at about 700 ms, longer than a page's turn.
30. A control the game lets take a press at once (`data-at-once`) is still counted as a card of the hand by `ui/settle.ts`,
   so what its press brings waits for `settleMs`.

## The player's own hand, heard (client/touch.ts)
31. A press that is refused tells `refused`: a card that cannot go and is dragged out, a control that is `aria-disabled`,
    a thing that stands dim and cannot be paid for.
32. A finger that opens or shuts words (a foe's sign, a term, a card it only reads) is told, and so are Escape, Ctrl+Z,
    the shade beside a drawer, and a move made by a letter.
33. `page`, `over` and `model` say whether a press brought the change, and which; `over` says whether it came by the
    pointer or by keys. The game keeps count of it by the clock.
34. A word for a notch passed on the way, as the lever's teeth are.
35. A card that an UNDO sends home is told apart from one put back (`back`); at Instant a step's one sound is let through.

## A blow (rail/bearing.ts, rail/blow.ts, client/blow.ts)
36. A figure's numbers and stamps rise from where it is drawn now, not from its home.
37. The stage's jolt follows `force`: today any blow of 10 or more shakes 4 px, whatever the game says of its size.
38. A shooter's muzzle star belongs to the moment the shot leaves, not to the frame it lands.
39. A blow on all folds every struck one's health on one frame; those after the first fold late if the first is felled.
40. How a struck pose ends, getting up, is a movement of the shell's: today the drawing changes between two frames, and the
    game hides it under a spring of its own.
41. A foe's run to its mark goes round whoever stands between, not through; ours lifts it over or round.
42. The size of a blow handed to the sound (`SoundAsk`), the one that fells the player too; and how long before a foe's
    blow he is heard, as a word on his `attack` beat: a `hold` in the same cue stretches the wind-up for it.
43. A second foe that moves up to the first place turns about as he passes, not in one frame as the scene changes.
44. The scenery is told where a figure is drawn (`drawn(who)`) beside where it has its place (`SceneryFrame.where`).

## Music
45. Where a loop stands (ms to its next joint) is said to the scene, so that a picture can meet the music.
## A card in the hand
46. Type sizes (`--fs-*`) set by a skin; "Click where it goes" at 16 px at 1728 wide.
47. On a phone the held card goes to one side of the finger: over a carriage it goes up under the bar.
48. The card under the pointer or chosen by keys grows from its foot in about 100 ms and its neighbours give way (the lay in
    `ui/hand/row.ts` does most of it now); its explanation never lies over a figure. `HandLay` says how much of a covered
    card is seen (`covered`), so that a game's own face keeps its signs in that strip.
49. A card let go over nothing glides home in about 140 ms by the way UNDO sends it home, and the word at a refused card
    stands clear of the other cards' names.
50. The place a card may go to is lit by the outline of the figure itself (`litRing` as one door with its unlit ones; ours
    goes through `ring` as a function).
51. A press on nothing while a card's own replay plays hurries it, as Space and Escape do.

## A figure
52. One who was struck and lives comes back to his resting picture by a movement of about 140 ms, not by a change of picture.
53. Two numbers on one figure stand beside each other, never over each other; a status's stamp flies to that status's own
    sign on the plate and never covers the health.
54. At a killing blow the plate stays until its bar has run to 0, then goes with the figure. One more `DefeatLook`, `wrecks`,
    beside `slides` and `tumbles`: a machine tips on its rail, ploughs on a given way and is carried off with the land.
55. A leap or a climb never carries a figure over the stage's top edge.

## Small
56. `heal` has a sound of its own, and a status says whether it is good or bad for whom it lands on.
57. A right click on a marked word keeps open the words that stand there, not the card's (`ui/Tip.tsx`). On a phone the tap
    that shuts the shell's words also does what it lands on: LEAVE after a thing too dear needs two taps today.
58. At 667 by 375 the page is drawn at 0.93, so the bar's own presses are 41 px of glass: `PHONE.tap` is of the page.
59. The wiki's question field and PLAN A RUN take a skin's letters and sizes (12 to 14 px today).
60. In Pixi, `scaleMode =` overwrites `mipmapFilter`: it is set after, or the mipmaps are not used.
