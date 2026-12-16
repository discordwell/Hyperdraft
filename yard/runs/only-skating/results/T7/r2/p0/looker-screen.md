# T7 r2 p0: looker-screen

Stage T7 (the slice) of `only-skating`, round 2. Lens: the screen at every size of the size grid, every control and every
state shown. Lane: graphics, at 8dc80cc0c (the trunk merged in by hand, LN404), clean tree. Paths are from the lane's
root; `client/` is `yard/games/only-skating/client/`. I changed no file of the lane.

**In one line.** At rest the screen holds together at every size: on 680 frame loads (136 frames at five sizes) no
control is off the window, covered, cut by a box that hides it, or without a tooltip, the page never scrolls, and two
runs played by mouse reach their endings with no page error and no refused gesture. Eight of last round's twelve
findings are fixed or asked; four stand in whole or part. The merge brought three new faults that a player sees: at 1024x768 the gods' two gifts at
a Rest run out of their tiles; after a bail the line and the coin keep their old numbers for about four seconds; and
the Bailiff's arrival shrinks the whole fight in one frame.

## What I ran

A build of the lane's client at 8dc80cc0 (content hash 1d81e1f7f6c8648d), built into my scratch, so the lane's `dist/`
was not written. It was served by the play server from my scratch, in the machine's one browser slot. Hooks only read
the page or moved a held clock. Every action of the two runs was a mouse drag, a click or a key.

| Run | Result |
|---|---|
| Every scripted frame (136) at 1024x768, 1280x720, 1440x900, 1920x1080 and 2560x1440, audited for controls off the window, covered at five points, cut by a box that hides overflow, words past their box, small text, untipped controls, page scroll, and the page's own error list | No control fault and no page error. The only cut words are 1-px live regions and the deck drawer's scrolled cards. |
| Seed 1000703, Regular, played at 1440x900, title to ending; each new screen kind swept at the five sizes | Ending (lost) at step 158. |
| Seed 1000710, Hard, played at 1024x768, title to ending | Ending at step 189. No page error and no refused gesture in either run. |
| 624 tooltips hovered on 13 frames (fight, line-open, fight-statuses, boss-720, shop, run, rest-offer, reward, stash, fight-map, ending-lost, title, new-run) at 1024x768 and 2560x1440; 93 more in play | Each opens beside its anchor and inside the window. None covers its anchor. |
| A live resize on `fight`, `run` and `shop`: 24 steps 1440 to 1024 to 1280x720 to 2560x1440 and back, read after two frames and again settled | No region moves after the first frame. None is lost. No blank frame. |
| A ride that bails (frame `ride-bail`) and a ride that spends a Hold (`line-ridden` plus two Ollies), on a held clock, 40 to 120 ms steps | See found 2 and 3. The bail and the Hold are each drawn about 0.5 s after the blow that makes them, on that foe's act. |
| The idle at each motion level, on a running clock | Still at off. Every figure rises and falls at light and lively. |
| Aim plates with the mouse away, type faces in the drawers, six off-grid sizes on five frames | See "Fixed" and "Standing". |

## Found

1. **At 1024x768 the gods' two gifts run out of their tiles** (worst 2; L140, L60). At a Rest that offers two gifts,
   each gift's name crosses the tile's top edge and its "+1 DEBT" falls under the bottom edge. Air's name is almost
   wholly hidden. Frames `rest-offer` and `rest` at 1024x768. Live: seed 1000703 Regular, step 48 (a Rest with Speed and
   Air). It fits at 1280x720 and wider, and with one gift. The gate's `screen.clipping` passes it: the words are drawn
   past a box that does not hide them. Cause: since the merge every gift's words carry the debt's whole price
   (`mechanics/debt/hub.ts` `giftOffer`, `giftGives` plus `debtCost`), so each tile holds about 55 words at rest, and the
   same 40-word debt sentence stands on both tiles. `client/offer.tsx` `GiftTile` centres them in the offer's fixed
   height. Its tooltip then says the price a second time in other words (`DEBT_PRICE`).
2. **After a bail the line and the coin keep their old numbers** (worst 2; L74). She rides three Ollies into the
   troopers and bails on the first blow (about 1.8 s into the replay). The line row still shows its three chips and 18,
   and the bar still shows coin 99. This lasts through every trooper's loot stamp and into her next turn, while her hand
   is dealt (to about 6.2 s). Then line 0 and coin 76 come in one frame. Health counts down blow by blow beside them.
   To see it: frame `ride-bail` at 1440x900, press Ride on, step the clock. The screen says the line stands after the
   bail, which is the risk the mechanic is built on.
3. **The Bailiff's arrival shrinks the whole fight in one frame** (worst 2; "Alive": nothing pops in). In the same
   replay at 1440x900, between two 40 ms steps every figure shrinks about 22% (Scuff 320 to 249 px, each trooper 384 to
   291). The Bailiff appears standing on the third trooper (feet at x 1206 against 1201). The troopers' plates are gone
   for that frame. Then all glide to their new places. His arrival cue (about 5.3 s) draws nothing; he appears with the
   jump at about 6.3 s. `client/table.tsx` keeps a place for every foe of the page's observation, but the observation
   that holds the Bailiff reaches the page only as the replay ends.
4. **At 1024x768 a line of five tricks drops every chip's number** (worst 1; L74). Frame `line-held`: five bare glyphs,
   empty room after them, then the counts. At 1440x900 the same line reads +2 +6 +6 +6 +6. `client/line.tsx` gives the
   chips `rect.w - COUNTS_W` (420), and the counts take about 150 px. A 720 needs a long line, so this is the line a
   player most wants to read.
5. **Nibs is never drawn in a scene** (worst 1; B5.14-scene-shown). He says eight of the story's lines ("Sorry." in
   `scene-a2-home`, "No." in `scene-a2-late`). Each scene draws Scuff, Wheels or the Cook beside his line, never him.
   `client/standins.tsx` `CAST_FIGURE` has no `tagalong`.
6. **The scenes draw the cast in a second manner** (worst 1; B5.14-scene-shown, LN269). Scuff, Wheels and Velvet are
   flat stick figures in every scene, while the fights and the stash draw their inked finals. Velvet is a grey long coat
   in `scene-a1-home` and `scene-a2-mid`, and a purple coat with long hair at the stash (frame `stash`). A player cannot
   tell it is the same person. LN372 forbids a picture batch, not a stand-in made from kept finals.
7. **Still standing from r1 (found 11): controls of the next turn are live during the replay** (worst 1; L100). The
   sticker is lit END TURN through the foes' whole turn (frames `ride-bail-moment`, and every step of the two held-clock
   rides). In the Hold ride a landing mark (26) stays drawn at the knight's empty place while he lunges at her.
8. **Still standing from r1 (found 12): Act 3's fights stand on a pale ground** (worst 1; LN314 finding 1, LN267).
   Frames `encounter-a3_*` and `sand`, at every size. `client/art.tsx` `VEILED` veils Acts 1 and 2 only. The p1 fixer's
   report does not take it.
9. **Still standing from r1 (found 6): at 16:9 the fight's place is a strip** (worst 1; LN314). At 1280x720 the
   backdrop shows only the cathedral's arcade, and 1280x720 and 2560x1440 stand between bare slate bands. The live
   resize shows the place lose its windows as the window goes wide.
10. **Part of r1's found 4 stands: the map's key shows one party face** (worst 1; LN22, L20). The key's Fight is a star
    and the helmet. Act 1's map also wears a bell, a skull mask and other faces the key does not show (frames `run`,
    `run-offer`, `run-harder`). Each stop's tooltip names its fight.
11. **A Stash met on the map is titled with a cross** (worst 1; L61-dress). "✕ STASH" (frame `stash-stop`, every
    size): the stash's glyph is the same cross the deck and map drawers close with. The r1 rules looker found it; it
    stands.
12. **HARD's tooltip says "Less healing after fights"** (worst 1; B5.29-page-says, B5.4-tip-every-control). This pack
    heals nothing after a fight on either setting (`content/index.ts` `healAfterCase` 0 and 0). Hard heals 90% instead
    of all between acts (`bible/story.ts` seams, `heal` 1 and 0.9). `client/hard.ts` `healsLess` reads the seam heal,
    and the words say "after fights".

## Fixed from r1, seen on the screen

- Found 1: "PATCHWORK DECK" and "BRASS KICKTAIL" wrap whole in their Shop tiles at 1024x768, 1280x720 and 1440x900.
- Found 2: an aimed card rings every target plate in rose at rest. A plate's tip opens "Press to play Pressure Flip on
  Trooper 1".
- Found 7: each scene draws who speaks in it, except Nibs (found 5).
- Found 8: both endings draw the act's plate. A loss adds Wheels's line. The title and new run are asked
  (`T7-front-pages`).
- Found 9: Marble and Bell-Metal Bearings are now grey and yellow.
- Found 10: a Stash met on the map has a title (but see found 11).

## Not found, on the owner's rows through this lens

L74, L60, L108: intents are a glyph and a number, statuses are chips under their owner, and sentences sit in tooltips.
L100: Whistled and Grabbed keep the hand and draw why the sticker is off ("Whistled: no riding", "Grabbed: land on
him"). LN294: coin is in the bar on every page of both runs. B5.24-harder-shown: a hard fight on the map is ringed
twice and wears its pay. L57-figure-size: figures stand large at every size. B5.13-resize: no pop, jump or blank on the
live resize. L140 at rest: no control cut on any frame but found 1.

## The judge rows

- LN267 (the fan film's finish): not met, and not the fixer's. The fights are flat-filled zine ink with flat light.
  Act 3 is lighter still (found 8). The finish waits on ask `T6-finish-pick` with the owner. By LN372 Codex paints.
- LN269 (tropes at a glance): the troopers read as conscript infantry. The Unbending read by bell helms and tabards.
  The Greedyguts read as green brutes. The Attendants read as skeletal bellhops. The flat stand-ins read less well:
  Act 1's Pay Wagon and Bailiff, a grey-coated officer beside two inked troopers (seed 1000710 Hard, step 108), the
  Wrights, Act 3's Long Masks and its boss.
- LN271, LN272, LN266, LN274, LN281: no Games Workshop picture or design is copied in any frame I read. The knights
  carry none of the cues LN281 lists.
- LN372: no picture batch. Every new picture is a stand-in drawn in code. `RENDERER` is null (`client/art.tsx`).

## Asks

My paths are this report and my notes, so I filed none. Found 1's clipping gap is the same gap as the open
`T7-clip-in-tile`: `screen.clipping` misses words drawn past a box that does not hide them.

## Decisions

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| Built the lane's client into my scratch with the shell's vite build and its save format | `pnpm yard play --build`, which writes the lane's `dist/` | The lane's `dist/` was r1's (3e694f31), and two other seats look at the same lane | Build with `pnpm yard play --game only-skating --build` and look again |
| Read the merged tree as it stands, 11 client tests failing (LN404) | Wait for the fixer's mends | The lookers come first in this round's order | Look again after the fixer |
| Found 2 and 3 rated 2 | 1, as animation | They show a wrong line and coin, and a pop, at the mechanic's central risk | Lower them in the fixer's round |
| Folded the twice-said price into found 1 | A finding of its own | It is the cause of the overflow | Split it |

## Late notes

Read at the start, at each append to my notes, and before finishing: 60 rows (LN257 to LN404). LN404 came in after
the brief. How each row is taken is in my result.

## Done and open

**Done.** I audited every frame at every grid size and six sizes off it. I played two runs by mouse, Regular at
1440x900 and Hard at 1024x768, title to ending. I hovered 717 tooltips. I filmed a live resize and two rides blow by
blow, and read the idle at each motion level.

**Open**, worst first:
- Found 1 to 12, for the fixer.
- Asked and standing: two type faces for one card (`T7-button-face`); the Map drawer turns the map (`T7-map-drawer`);
  the bare title and new run (`T7-front-pages`); no act seam scene (`T7-act-seams`); the home scene after the stash
  (`T7-home-order`); the clipping gap behind found 1 (`T7-clip-in-tile`).
- LN267's finish waits on `T6-finish-pick` and on Codex (LN372).
- Not done: tooltips on pages past the 13 frames and the swept kinds; touch long-press; the cold read (the fixer's).
