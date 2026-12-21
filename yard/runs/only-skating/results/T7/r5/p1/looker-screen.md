# T7 r5 p1: looker-screen

Stage T7 (the slice) of `only-skating`, round 5. Lens: the screen at every size of the size grid, every control and
every state shown. Lane: graphics at `10c0ea97c` with the r5 fixer's uncommitted work (its build says
`10c0ea97-dirty`). Paths are from the lane's root; `client/` is `yard/games/only-skating/client/`. I changed nothing in
the lane.

## In one line

On the desk the slice holds together at every size. Across 735 frame loads I found no control off the window, covered,
or without a tooltip. No page scrolls and no page throws an error. Three runs played by mouse and finger reach their
endings with every gesture taken. Hover, right-click hold, nested words and the click to the wiki all work, and so do
the upgrades on a held card. The faults are on the phone, and on the Shop, the endings and the pages between fights.
None of them stops a player.

## What I ran

I built the lane's client with `pnpm yard play --game only-skating --build` (copy `988ed0338e8e`, outside the lane). I
served it on my own port and ran it in the machine's one browser slot. Hooks only read the page; every action was a
mouse press, a drag or a finger's touch.

| Run | Result |
|---|---|
| Every scripted frame (147) at the five desk sizes: controls off the window, covered at five points, cut by a box, words cut, untipped controls, page scroll, page errors, figure heights | No fault but found 1 and 3. |
| Every frame at the four phone sizes in a touch context, plus five pages upright | Phone form everywhere, no ask held on its side, no sideways scroll, no word under the floors by my reading. Upright: "Turn the phone." |
| Hover, right-click hold, going in by words, a click to the wiki: the line's kinds, Grip, Energy, the spot, reward, shop and fix cards, the gods' gifts, the map key, at 1024x768 and 1440x900 | Works; depth stops at 3. Found 5 and 6. |
| The same by a finger at 844x390: a tap or hold on each kind, Grip, Closing in, a hold on a reward, shop and fix card, the map key, a stop | Each opens pinned with WIKI, and More opens the page. A hold shows upgrades and does not act. A tap plays a hand card. |
| Seed 1000703 Regular at 1440x900, seed 1000710 Hard at 1024x768, by mouse; seed 1000721 Regular at 844x390 by finger; each new screen kind swept at its grid | All three reach an ending (lost in Act 1). No page error, no refused gesture. |
| A live resize of fight, run and shop through 24 sizes; the stage on a running clock at each motion setting; a card held over the stage; a phone turned upright mid-fight and back | No region jumps, no blank frame. The stage moves at every setting. Found 8. The run is where it was after the turn. |

## Found

Desk:

1. **The Shop shows the whole deck as its removal row, cut at the two smallest sizes** (worst 2; LN539, L140). It shows
   at rest, before any click, and has no way back out. At 1024x768 and 1280x720 its second line of cards is cut
   mid-card by the row's box: Brace, Boneless, Feeble, Scout and the 540 lose their words, and nothing says the row
   scrolls. Frame `shop`; live at step 48 of seed 1000703. On a phone the row holds all 11 cards at rest too. Waits on
   ask `T7-removal-back`.
2. **The secret ending and both plain endings are a bare "YOU WON" or "YOU LOST" over a dim backdrop, with one TITLE
   button** (worst 2; LN613, LN622, LN555). Frame `ending-secret` shows the same page as `ending-won`, so the redemption
   of LN622 is never drawn. Every size. Both play runs ended on the bare "YOU LOST".
3. **At 1024x768 a card name is cut in a nine-card hand** (worst 2; L140). Both Handplant cards read "HANDPLAI" in
   `last-velvet` and `last-receiver`: the name runs 9 to 16 px past its box, not the 1 to 2 px that ask
   `T7-name-fit-scale` assumes.
4. **Between fights the pages keep the old flat, pale look** (worst 2; LN518, LN314, B5.27-run-page, judge rows LN267
   and LN519). The fights, scenes and seams are dark 3D. The run's first minute is not: intro screens 2 and 3 are flat,
   pale stand-ins beside the 3D first. The rest are the same:
   - the run page's map has cream stops under a flat cartoon skyline;
   - the Rest is two cream tiles on a blank page;
   - title and new run are small buttons on bare slate (ask `T7-front-pages`).
5. **A held explanation of a kind opens itself again** (worst 1; LN537). Spin, Grind, Hands, Flip and Grip mark their
   own name in their own sentence. Going in by that first word opens the same explanation a second time beside it,
   which spends one of the three depths on a copy. Shot: hold Spin on `line-bar` at 1024x768 and move into its first
   word. The words are the shell's (`packages/shell/src/ui/Tip.tsx`, `Words`).
6. **An offered gift's held explanation has no way to the wiki** (worst 1; LN496). On `rest-offer`, `run-offer` and
   `stash`, a right click on a gift holds "Take Again" with no WIKI control, and a click inside it opens nothing. Each
   god has a page: the run bar's blessing opens `t:the-kick`.
7. **The line's "+N more" chip runs under the points count** (worst 1; L74). In `last` the points glyph crosses the
   chip's number at every size: "+75" at 1024x768, "+36" at 1440x900 and 2560x1440. Cause: `client/line.tsx`
   `chipsIn` keeps CHIP_LEAST (24 px) for that chip, but `MoreChip` draws at least 30 px plus padding plus its number.
8. **A card held over the stage draws nowhere it can go** (worst 1; LN503). Drag an Ollie half way up on a running
   fight: no ring, no lit stage, and the drop areas stay transparent. A drop on the stage does play it, and so does a
   click. Pressure Flip is in no scripted hand and in this pool it takes no foe.
9. **Carried from r2 (found 9): at 16:9 the fight stands between bare slate bands** (worst 1). 40 px a side at
   1280x720 and 128 px at 2560x1440.
10. **A hard fight's part reward has no heading and no coin line** (worst 1; L60). Wire Pads and Slate Tape on a bare
    page, where a fight's card reward says "FIGHT WON +19" (seed 1000703, step 93).

Phone:

11. **A landing ring's god mark covers its number at every phone size** (worst 2; L74). "952" reads as "95" and a crack
    in `last`, and "46" as "4" and a crack in `boss-720`. On the desk the mark sits on the ring's edge. Cause:
    `client/line.tsx` `LandMark` puts the debt glyph at right -8, top -4 in the ribbon form the phone uses.
12. **At 750x340 a hand with room shows its cards fanned with no names** (worst 2; L74, LN4013). In `boss-720`, a 360
    and two 540s are three bare spin glyphs, the last card included. In `last`, the 540 and three 900s cannot be told
    apart. At 844x390 the same hands are laid side by side with names. See `client/phone/table.ts` (hand row) and
    `client/phone/fight.tsx` `nameInSight`.
13. **On a phone the map's key covers the map's foot** (worst 2; LN22, B5.27-run-page, LN4013). At 750x340 Scuff's
    own stop and two of the four ways open now (the Stash and the Shop) are under the key. At 844x390 the Stash is half
    under it and the Shop hidden. The map scrolls, but nothing on it says so; the gods' column beside it has a chevron.
    Frames `run`, `run-offer`, `run-owing`, `rest`, and the live map of seed 1000721.
14. **The last fight is hard to read on the smallest phone** (worst 1; L57-figure-size, LN4013). In `last` at 750x340,
    Velvet is covered by her ring and plate. In `last-receiver`, Scuff stands 25 px tall.

## Fixed from r2, seen on the screen

- Found 1: the gods' gifts fit their tiles at 1024x768.
- Found 6 and 8: the scenes draw one cast in the 3D look, and Act 3's ground is dark.
- Found 10: the map key shows five faces for Fight.
- Found 11: a Stash met on the map is titled "STASH" with no cross.
- Found 12: HARD reads its words off the pack.
- Found 4 changed form: long lines now end in the more chip of found 7.
- r2's found 2, 3 and 7 (a bail's stale line and coin, the Bailiff's arrival, controls live during a replay) were not
  read again. The bail is gone from the rules, and I held no replay clock this round.

## Not found, on the owner's rows through this lens

- LN606, LN604, LN607, LN609, LN610: each kind says what it is for in one line, on the bar and on the map key, by hover
  and by finger, and opens its page.
- LN600: Grip is a count beside the bar. LN615: "Land 2 more to clear the debt" with dashed marks on the desk, and a
  "+2" on the kind on a phone.
- LN528: a held card shows its upgrades as cards ("Upgraded: Feeble+", "Melon+"), and "No further upgrade" on Ollie+.
- LN617 and LN624: one glyph a kind on the bar, cards, map, spots and Act 4's walls, and each god's mark on its gifts.
- LN593 and LN597: Walk on is in sight on the desk, and below the gods' column's fold on a phone.
- LN4014: upright asks "Turn the phone.", and turned back the run is where it was.
- LN294, B5.4-tip-every-control, L100, B5.24-harder-shown, B5.13-resize: coin on every page, a tip on every control,
  Whistled and Grabbed keep the hand, the hard fight double-ringed, no jump on resize.

## The judge rows

- LN518, LN519, LN267: the fights, scenes and seams are dark and heavy, lit by beams and haze; the pages between are
  not (found 4).
- LN269, LN520, LN629: each party reads as its trope. The conscripts carry bayonet rifles, the knights are huge
  armour, the metal dead carry lit glaives, and the brutes are green and carry cleavers. The Bailiffs are horned, with
  scythes. Scuff and Velvet read as grown women.
- LN577: the gifts carry a scrawled "DON'T" over a cracked wheel, and in `scene-a2-mid` a horned shadow stands behind
  Velvet.
- LN372, LN527: no new picture batch. Intro screens 2 and 3 are the only flat stand-ins on a played path.
- LN266, LN270, LN274: no Games Workshop name or design seen. The collector is Lord Alabaster.

## Asks

My paths are this report and my notes, so I filed none. Found 1 waits on `T7-removal-back`, found 3's ask has a wrong
premise (`T7-name-fit-scale`), found 4's front pages are `T7-front-pages`, and found 5 is the shell's.

## Decisions

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| Played the copy `pnpm yard play --build` made, served on my own port | Build into my scratch with vite | That build is outside every lane, and its `build.json` names the head with the fixer's work | Build again and look |
| Read the 3D Theatre, not the no-WebGL 2D fallback | Also read `?nowebgl` | The owner plays the Theatre; the screen gates read the fallback | Run the grid with `?nowebgl` |
| Rated the phone faults 2 | 1, as phone-only | The phone is a form the slice ships (LN4013), and they hide a number or a choice | Lower them in the fixer's round |
| Did not re-read r2's ride findings | A held-clock ride | The bail is gone from the rules this round | Ride on a held clock and look |

## Late notes

Read at the start, at each append to my notes and before finishing: 239 rows, LN257 to LN669, unchanged while I worked.
How each row is taken is in my result.

## Done and open

**Done.** Every frame at every desk and phone size, upright on a phone, and the explanation grammar by mouse and by
finger. Three runs to their endings by mouse and finger, a live resize, the stage's motion, a held card, and a phone
turned and back.

**Open**, worst first: found 1 to 4 and 11 to 13 (worst 2); found 5 to 10 and 14 (worst 1). Not done: a run past Act 1
(my plain player lost each time), so the Act 2 to 4 pages were read on their frames only; the 2D fallback; a ride on a
held clock.
