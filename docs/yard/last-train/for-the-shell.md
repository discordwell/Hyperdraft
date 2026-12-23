# What Last Train would like of the shell

Collected from the units that built its polish on 23 December. The first three are opened on `lasttrain/main` already
(small, each with its test) and come to the trunk with the next landing; the others are done in the game for now, and
each says where, so that what the shell takes over can go out here.

## Open already
1. `Skin.css`: a skin's own rules, last in the skin's sheet, so that they stand before the script does.
2. `CardSlots.sides`: a card's words in named parts (Play, Couple).
3. `node/early.ts` names the app's scripts after the early title's script. On a line of 75 KB a second the title stands
   at 1.3 s, not at 3.6 s, and every game gets it.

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
