# What Last Train would like of the shell

Collected from the units that built its polish on 23 December. Those under "Open already" are doors made on
`lasttrain/main` (small, each with its test) that come to the trunk with the next landing; the others are done in the
game for now, and each says where, so that what the shell takes over can go out here.

## Open already
1. `Skin.css`: a skin's own rules, last in the skin's sheet, so that they stand before the script does.
2. `CardSlots.sides`: a card's words in named parts (Play, Couple).
3. `node/early.ts` names the app's scripts after the early title's script. On a line of 75 KB a second the title stands
   at 1.3 s, not at 3.6 s, and every game gets it.
- `Beat hit.light`: a scratch stays in its own drawing, is knocked two fifths as far, and lets the next cue come 70 ms
  sooner. The impact's star grows with `force`, a killing blow's reaction keeps the `force` of its hit, and a hit of 0
  that nothing held writes no number.
- `goesOn` on a file bed: wanted again, it plays on from where it was left, so a track gets past its first bars.
- `drawnFacing?(art, pose)` is asked for each pose: a foe that runs one way and strikes the other needs it.
- `ride`: one who climbs onto a carrier sets out from where his blow has him and is never higher on the way than he will
  stand.
- `Slice.holds` and "turnBack": a lesson that can be tried again from the turn before.

## A page gives way to the next (client/going.ts, land.tsx, turn.tsx)
4. "This thing goes to that number": a card taken, a thing bought, money, flying from one page to the bar of the next,
   whose number counts as it lands. Mothlight has written it, and Last Train again.
5. A turn of a page may start at a place the game names, not only at the pointer: `GameClient.turn` answering
   `{ ms, at: { x, y } }`. By keys there is no pointer.
6. A named part of the page that goes, drawn under the page that comes: what falls away behind the new page is a copy the
   game makes itself today.
7. A copy under `inert` is dimmed as a control that takes no press; it wants a mark that says it is a copy.
8. How long the stage rolls a vehicle from one page's rail to the next is fixed at about 700 ms, longer than a page's turn.
9. A control the game lets take a press at once (`data-at-once`) is still counted as a card of the hand by `ui/settle.ts`,
   so what its press brings waits for `settleMs`.

## The player's own hand, heard (client/touch.ts)
10. A press that is refused tells `refused`: a card that cannot go and is dragged out, a control that is `aria-disabled`,
    a thing that stands dim and cannot be paid for.
11. A finger that opens or shuts words (a foe's sign, a term, a card it only reads) is told, and so are Escape, Ctrl+Z,
    the shade beside a drawer, and a move made by a letter.
12. `page`, `over` and `model` say whether a press brought the change, and which; `over` says whether it came by the
    pointer or by keys. The game keeps count of it by the clock.
13. A word for a notch passed on the way, as the lever's teeth are.
14. The interface's sounds are drawn before the page's loops (`AudioPlayer.drawEarly`). Since a loop plays under our title
    the first press is heard 430 to 840 ms late on a busy machine; with those two lines changed about, 1 to 5 ms.
15. A sound's takes are levelled by loudness, not each by its peak (ours: audio/hand.ts `evened`).
16. A card that an UNDO sends home is told apart from one put back (`back`); at Instant a step's one sound is let through.

## A blow (rail/bearing.ts, rail/blow.ts, client/blow.ts)
17. A figure's numbers and stamps rise from where it is drawn now, not from its home.
18. The stage's jolt follows `force`: today any blow of 10 or more shakes 4 px, whatever the game says of its size.
19. A shooter's muzzle star belongs to the moment the shot leaves, not to the frame it lands.
20. A blow on all folds every struck one's health on one frame; those after the first fold late if the first is felled.
21. How a struck pose ends, getting up, is a movement of the shell's: today the drawing changes between two frames, and the
    game hides it under a spring of its own.
22. A foe's run to its mark goes round whoever stands between, not through; ours lifts it over or round.
23. The size of a blow handed to the sound (`SoundAsk`), the one that fells the player too; and how long before a foe's
    blow he is heard, as a word on his `attack` beat: a `hold` in the same cue stretches the wind-up for it.
24. A second foe that moves up to the first place turns about as he passes, not in one frame as the scene changes.
25. The scenery is told where a figure is drawn (`drawn(who)`) beside where it has its place (`SceneryFrame.where`).

## Music
26. A level of its own for a file bed (dB), and where a loop stands (ms to its next joint) said to the scene, so that a
    picture can meet the music.
27. A sound laid `after` its cue inside a hold that a press ends is let go with the hold.

## A card in the hand
28. Type sizes (`--fs-*`) set by a skin; "Click where it goes" at 16 px at 1728 wide.
29. On a phone the held card goes to one side of the finger: over a carriage it goes up under the bar.
