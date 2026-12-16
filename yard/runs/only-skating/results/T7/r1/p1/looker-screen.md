# T7 r1 p1: looker-screen

Stage T7 (the slice) of `only-skating`, round 1. Lens: the screen at every size of the size grid, every control and every
state shown. Lane: graphics, at df9abd44e plus the fixer's uncommitted files (unchanged through my look). Paths are from
the lane's root; `client/` is `yard/games/only-skating/client/`. I changed no file of the lane.

**In one line.** The screen holds together at every size: no control is off the window, covered, cut by its box or
without a tooltip on any of the 136 frames at the five grid sizes, and two runs played by mouse reach their endings with
no page error and no refused gesture. One control is cut (a part's name in the Shop). The rest are ten smaller faults:
an aimed card marks no target, one card in two type faces, a map legend that misses most stops, bare title, new-run and
ending pages, scenes that draw no speaker, and look-alike parts.

## What I ran

All on a copy of the lane's own build (`yard/packages/shell/dist/only-skating`, `df9abd44-dirty`, built after every
client source), served by the play server from my scratch, in the machine's one browser slot. Hooks only read the page;
every action was a mouse drag, a click or a key.

| Run | Result |
|---|---|
| Every scripted frame (136) at 1024x768, 1280x720, 1440x900, 1920x1080 and 2560x1440, each audited: controls off the window, covered at every test point, cut by a box that hides overflow, words past their box, page scroll, a control with no tooltip | No control fault on any frame at any size. The page never scrolls. The only cut words are 1-px live-region text and the deck drawer's scrolled cards. |
| Seed 1000703 on Regular, title to ending, by mouse, each new screen kind shot and audited at all five sizes | 23 screen kinds (title, new run, intro 1 to 3, fights with and without a landing, card and part rewards, the gods' offer at reward, map and Rest, the Shop, Rest, a scene, the ending). Ending at step 157. |
| Seed 1000710 on Hard, title to ending, by mouse | Ending at step 155. No page error and no refused gesture in either run. |
| 279 tooltips hovered at 1024x768 on seven frames (`fight`, `line-open`, `fight-statuses`, `boss-720`, `shop`, `run`, `rest-offer`), and `fight` at 2560x1440 | Each opens beside its anchor and inside the window. None covers its anchor. In the Shop the card's middle is its kind label, so the label's tooltip opens there, not the price's. |
| `fight`, `shop`, `run` and `stash` at 1100x700, 1366x768, 1680x1050, 2048x1152, 1024x600, 900x680 and 3440x1440 | No control fault. |
| The aimed state (`fight-aim`), the type face of card rules with the deck drawer open | See found 2 and 3. |

## Found

1. **A part's name is cut in the Shop** (worst 2; L140). "PATCHWORK DECK" reads "PATCHWOR" at the right edge of its
   tile, at 1024x768, 1280x720 and 1440x900 (frame `shop`; also in played Shops). `client/views.tsx PartForSale` gives
   the tile 168 px and sets the name in the display face with no fit. `screen.clipping` passes this frame: the gate does
   not read a word cut inside a part's tile (a harness gap: an ask for the fixer to file, below).
2. **An aimed card marks no target** (worst 1; L74, B5.4-tip-every-control). After a press on Pressure Flip or Carve,
   the foes' plates are drawn as before: each target is a borderless button in the plate's rest paper (frame
   `fight-aim`, 1024x768). A plate shows a rose ring only under the mouse. Its tooltip then gives the foe's health and
   intent ("Trooper 1. Health 13 of 13. Next: Bayonet 7"), not what the press does (play Pressure Flip on him). Only the
   card's own tooltip says "Now pick who it's for". Plates as targets: `packages/shell/src/ui/plate/Plate.tsx`
   (`actionKey`), set by `client/fight.tsx`.
3. **One card in two type faces** (worst 1). The rules of a card that is a control (hand, Shop, reward, fix) are set in
   the display face, Arial Narrow. The same card in the deck drawer and the deck view is set in Georgia (frames
   `fight-deck`, `run-deck`; read from the page: hand "Arial Narrow", deck Georgia). The cause is the shell's
   `button { font-family: var(--font-display) }` (`packages/shell/src/theme/css.ts`): a card drawn as a button takes
   the display face. This is the shell's (an ask to `harness`).
4. **The map's legend names a Fight star that most fight stops do not wear** (worst 1; LN22, L20). A fight with a party
   is drawn as the party's face (helmet, bell, skull, mask) with its spot faint behind (`client/grid.tsx StopFace`). The
   legend lists Fight, Rest, Stash, Shop, Hard fight and Boss, and no face. In Act 1 (frame `run`, every size) most fight
   stops wear a face, so a player who reads the legend cannot tell a face is a fight. The stop's tooltip says it.
5. **The Map drawer turns the map** (worst 1; B5.27-run-page). In a fight the Map drawer draws the act top to bottom in a
   narrow column. The run page draws the same act left to right (frames `fight-map` and `run`). A player reads the
   route again in a new direction.
6. **At 16:9 sizes the fight's place shrinks to a strip** (worst 1; LN314 finding 3). At 1280x720 the backdrop band is
   about 85 px: the cathedral city reads as a row of arches, and the trench's tank is cut off (frames `fight` and
   `grabbed` at 1280x720 against 1440x900). The 16:9 sizes stand between bare slate bands (40 px a side at 1280x720,
   96 px at 1920x1080, 128 px at 2560x1440), and the picture stops at a hard edge.
7. **A scene's picture draws no one who speaks** (worst 1; B5.14-scene-shown). Every scene picture is the same flat rose
   stick figure of Scuff on an empty floor under the act's skyline (`client/standins.tsx scenePicture`), whoever speaks:
   `scene-a1-late` is Colonel Grimshaw and a trooper, and `scene-a1-mid` is an Attendant and Lord Alabaster. Kept finals of
   the trooper, the Attendants, Wheels, Velvet and Lord Alabaster are in the build, and the fights and the opening stash
   draw them. LN372 forbids a new picture batch, not a stand-in built from kept finals.
8. **The title, new-run and ending pages are bare** (worst 1; L61). Small buttons are centred on flat slate at every
   size. At 2560x1440 the new-run page's four buttons take about 250 by 140 px. The ending is "YOU WON" or "YOU LOST"
   and TITLE, with no picture and no line (frames `title`, `new-run`, `ending-won`, `ending-lost`). Title and new run are
   the shell's (`packages/shell/src/app/Title.tsx`, `NewRun.tsx`). The ending is the client's (`client/views.tsx
   Ending`).
9. **Parts look alike** (worst 1; B5.29-look-alike, by analogy). The stand-in draws a part by its name's class
   (`client/standins.tsx partPicture`). So Marble, Bell-Metal and Hook Bearings share one picture, and Shrine Nose,
   Patchwork Deck and Cracked Deck share one grey deck shape. A part reward can offer two identical pictures (frame
   `reward-part`: Marble Bearings beside Bell-Metal Bearings). The run bar tells owned parts apart only by these
   pictures.
10. **A stash met on the map is a bare page** (worst 1; B5.27-run-page). Frame `stash-stop` is two part tiles and Leave
    on slate. The opening stash (frame `stash`) stands its parts on the stash plate, with Wheels and Velvet.
11. **Still standing from p0: the sticker reads END TURN during the replay** (worst 1; L100). Frame `ride-bail-moment`:
    the trooper's bayonet is still mid-hit while the sticker already says END TURN for her next turn. The fixer kept the
    sticker live for `screen.pending-choice`.

Not found, on the owner's rows through this lens. L74, L60, L108: intents are a glyph and a number, statuses are chips
under their owner, and sentences sit in tooltips. L100: a pending choice (Grabbed, Whistled) keeps the hand and draws
why the sticker is off. LN294: coin is in the bar on every page. B5.24-harder-shown: a hard fight on the map is ringed
twice and wears its pay. L57-figure-size: figures stand large at every size. LN314 finding 4: the metal dead read as
riveted grey metal. LN281: the knights wear bell helms and tabards, with none of its cues.

## Asks a fixer should file

My paths are this report and my notes, so I filed none:
- To `harness`: `screen.clipping` misses a word cut inside a part's tile (found 1).
- To `harness`: the shell's `button` rule sets a card's rules in the display face (found 3).
- To `harness`: the shell's title and new-run pages draw nothing of the game (found 8).

## Decisions

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| Filed no ask; named them above | Write `run/asks.jsonl` | The brief's paths: my report and my notes only | File the three above |
| Looked at a copy of the lane's build, not a fresh build | Build the lane's client | The build postdates every client source, and a build writes the lane's `dist/` | Rebuild with `pnpm yard play --game only-skating --build` and look again |
| Did not report the card names I saw cut when I swapped the display face to Arial | Report them | The card's name fit measures in the page, and my late swap did not make it fit again, so the cut is not proven | Load the page on a machine without Arial Narrow |

## Late notes

Read at the start, at each append to my notes, and before finishing: LN257 to LN393, 56 rows, none added while I worked.
How each is taken is in my result.

## Done and open

**Done.** I audited every frame at every grid size and seven sizes off the grid. I played two runs by mouse, Regular
and Hard, title to ending. I hovered 279 tooltips. I read the aimed state, the drawers and the type faces.

**Open**, worst first:
- Found 1 to 11, for the fixer.
- Not done: tooltips at 2560x1440 past `fight` and `line-open` (the probe was cut off by the machine's restart);
  tooltips on pages other than the seven; a live resize filmed frame by frame (the gate's `screen.resize-sweep` holds
  it); the motion levels; touch long-press.
