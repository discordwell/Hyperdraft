# ends: notes (lane pelagic/ends, ~/wt/ends, page 5561, camera 5562 on w1: ~/play/ends/o.sh; saves ~/play/ends/*.json, made by last.ts, make.sh, hp.py)

As it was on 986de66f97 (filmed 07:20-07:50), the squid (ordinary), the shark (hard), Glim (boss):
- The hunter is pale and crossed-eyed from the moment the plan kills it: nothing about it changes at the last blow.
- The last blow is any blow: contact at 420-620 ms, its sound the same strike.light/mid/heavy as the ones before.
- Its death is not heard at all (`defeated: silent`): 1.7 s of silence, then fight.won as the page has already turned.
- Every one falls the same: tilts 65 degrees and slides down behind its own plate; the plate (0) stands where it was, over the body.
- It never lands: the page turns as it reaches the bed. Bosses: the same 1.5 s.
- The reward (ordinary): the fight fades, three cards stand in dim water; nobody lies there, nothing comes from anywhere.
- Catch in the bar jumps 0 -> 25, heard twice (catch.in), seen nowhere.

08:42 moment 1 (last blow, death by kind of body) landed c27b3ccae9 on pelagic/screen. Film: `W=2 EV=40 ~/play/ends/many.sh "save:ids"`; never edit in ~/wt/ends/yard while it runs.
Next: moment 2, the reward page (client/stops.tsx `Reward`, client/turns.ts rows, skin/stops/fallen.ts); then bosses' longer ends (Broadbill, Glim, Carmine); then Maren's death (scene.ts lost()).

10:12 ADDENDUM-149 points 1, 2 (89a1adb8cc), 8, 12 (dd5405ad7c) landed on pelagic/screen. Files: client/ended.tsx (both endings, runSaid), slope.tsx `ended`, ends.ts HERS/lesson, turns.ts "fades", turns-won.ts, beaten-at.ts.
Tools in ~/play/ends: z.sh (film one save), still.sh MS saves (pictures of a page; SIZE=844x390), roads.ts (makes k-*.json = she dies at END TURN, o-*.json = the ending's page; mid1 boss1 mid2 boss3 won), land.sh.
Next: bosses' longer ends (Broadbill one long furrow, Glim's light out and the water dark, Carmine loses his red; Gloves, Holdfast in the new turn); other hunters in the new turn; mouse play 1728x934 and 844x390; Fast; MOTION off; whole client suite (log /tmp/ends/suite.log).

## 11:49 the bosses' deaths landed 3167eeffde; now the page after a loss without its box
- client/hers.tsx (new): Fell (Maren lying, who beat her, Gang), Gang (her whole deck of followers down the road, places by placesRound), used by slope.tsx `ended` and ended.tsx Won. skin/her-lies.ts her drawing, ART.fell(act). PgObs.hunts = run.closed.length.
- ended.tsx: one line (endingSaid) at the lower left, TITLE and NEW RUN in END TURN's band. No Strip, no heart, no catch, no LastRuns (the title has them).
- To do: film the motion (k-boss1 = dies to Gloves at END TURN), phone 844x390, MOTION off, fast click, tests run.test look.test, land, a still into ~/coordinator/stills/ends.jpg, board line; then the suite's result ~/play/ends/suite.log.
## 13:00 bar 7 landed: bf24309f2b
- sand of a beaten hunter in the bed's colour: e8f35c1c3f (bedIn in skin/shore.ts).
- a boss's way in: Scene.dusks (dark from the page's first frame), Board.nears, sameHunt, Scene.leaps (a press moves the loom as far as the replay), fight.tsx LOOMS (controls), live.floor (sand). Test looms.test.tsx "finds her on her way down".
- tools: ~/play/ends/gate.sh BOSS MS STEP 1426 801 "times" (map -> boss), gates.ts makes gate-*.json; gate-plain (hard fight at 768 242).
- suite2 (a58c4d9c6e): 630 of 631, promised.test timed out on a crowded worker.
- NEXT: from a boss's death to the next act; o-first / o-second2 stills.
## 13:17 landed 08a859ba6f (boss's death -> next act; map waits for a moved mouse; she lies whole at the first stop)
- tools: prizes.ts (prize-*.json = page after a boss), next.sh PRIZE "times" (cards -> act picture -> slope).
- NOW PIECE 4 (frame.md 4, "who comes along"): lane fallen is dead since 01:20 (agent ae10de43..., transcript silent), taken by me 13:17. Files: stops.tsx Reward/Keepsakes, lying.tsx, turns-won.ts.
  Conditions: the hunt's water stays, no headline; beaten one lies as he fell; three animals side by side, still while she reads; cards at ONE height, size as now; no word smaller, no more presses; phone; a stranger's 3 s still test; still to ~/coordinator/stills/who.jpg; keep 560x130 free at the foot from x 70 (phone 390x80 right foot) for client/stays.tsx.
### Piece 4, the design (13:25)
- The page after a hunt = the hunt's own water, not a picture of another place: client/stilled.tsx (new) lays sea3d(backdrop) + cast3d(act) (glass.ts keeps both canvases) and draws plain Figures: Maren alive at her hunt place (gaze follows the pointer), the beaten one at rest as end.ts leaves him; Ground (sand) at the foot; the hunt's `backdrop` from o.won. Without WebGL castFlat + svg(coast()).
- Offers: DOM. Each card (size as now, one height) stands in the sand like the hand; over it its animal (ART.crew img, faces left to her) that came out of the weed; a trick/source = its picture in a bubble that drifts in. Pointed at: she looks and holds an arm out. Taken: card and animal go to her deck, the others turn round and swim home (view-transition names pelagic-left-i in turns-won.ts).
- No headline (REWARD, KEEPSAKE plates go; region aria-label stays). PASS / LEAVE lower right in END TURN's band. Keepsakes (hard, boss): lie before him in the sand, same water; others of beaten.ts `who` (pack, barrel) as extra figures.
- "won" turn: nothing moves but the hand going down; her gang fades. goesDown/wonTurn's carrying goes.
- Files: reward.tsx (Reward, Won, cardsUnder), lying.tsx (also the Treasure: keep that place), turns-won.ts, skin/stops/fallen.ts + beaten.ts (what is then unused goes), beaten-at.ts, homing.tsx comesOut (catch from him to the net: keep).

## 14:25 PIECE 4 (who comes along), built, before landing
- reward.tsx `Won`, stilled.tsx (the hunt's own canvases go on), board/left.ts (what a hunt leaves), turns-won.ts. The Treasure keeps lying.tsx.
- Mended on the way: her ink arm went black in any hunt where she let it down (skin/cephalopods.ts, art/skin.test.ts holds it); `data-line="said"` took the line's name in a page's turn, so the turn after those two hunts was dropped (turns.ts); a card taken while the catch still swam was seen twice (homing.tsx: one host `data-aloft`).
- The shell holds presses 300 ms after a replay the player did not start; a cut's own 300 ms before that lets them through. So from 0.3 to 0.6 s after the cards stand a press does nothing. Not mine to change (App.tsx, store.ts holdInert).
- turns.browser.ts is red on a busy worker with and without this change (600 ms).
- Stranger, one glance: won, take one of three, PASS for none: right on both stills. Unsure: "15 catch" a cost or a gain; LEAVE: none, or go on.

## 14:30 LANDED bd814a593d piece 4. Next, from the coordinator (14:20): (1) the view that goes down to the beaten one stands still 0.27 s at its start; (5) a boss's second sentence (OwnRule in board/water.tsx) fades in only once her cards are dealt, in the space kept for it, both at once with MOTION off.

## 15:19 LANDED abf3478266: no standstill from the last blow to the page after it; a boss's second sentence after the deal
- ends.ts endMs/toldOf: the fall is told 300 ms shorter than it lasts, for the shell's cut. fight.tsx WON (data-won): hand sinks, all else fades while he falls; turns.ts cleared(): then the page comes by a cut, no view transition. board/left.ts: paints (the hunt's two 2D canvases, fade 260 ms in stilled.tsx), held (who was in the mouth), riders come along.
- water.tsx useWaits: the later sentence waits for replayKind null after looming.
- tools: ~/play/ends/diff.sh NAME FROM (how much moves from picture to picture), prof.ts (what React spends on the page after); z.sh now films on worker 2 by itself.

## 15:34 LANDED 435069e7bd: the hunt's kin go off to the right after it (board/left.ts kin, stilled.tsx away), one made of ink goes with the paint (inInk). The list is done; last message given. Tools film on w1 through heavy.sh now (cam.sh, z.sh, diff.sh); page server on 5561 stopped: node packages/shell/bin/live.ts --game pelagic --port 5561 starts it again.
