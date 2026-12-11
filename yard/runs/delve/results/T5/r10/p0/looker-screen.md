# T5 r10 p0: looker-screen

Stage T5 (probes) of `delve`, round 10, a look-fix round after round 9's fixes. My lens is the screen at every size of
the size grid, with every control and every state. I changed no code.

- **Lane:** gameplay (`yard-trunk-lanes/gameplay`) at `82671b52a` (the trunk merged over the round 9 checkpoint
  `bc84b4de8`). Its tree was clean from start to end.
- **What round 9 changed.** Nothing under `games/delve/client` or `packages/shell`. It changed the mechanics (the
  first hand, the leaf, the search, `foldFresh` "whole") and the words (hits name their foe, Temper's words, the ring
  line, V7's refusal, the ladder, the ore line, the seam).
- **Build:** I copied the lane to my scratch folder (`yard-trunk-lanes/delve/scratch/T5/r10/p0/looker-screen/`, called
  `scratch/` below) and built the client there. The copy takes `art-runs/yard-delve/final` from the graphics lane.
- **Tools:** round 9's shooter and probes (`scratch/lane/yard/zz-look/`). My states are in
  `scratch/lane/yard/games/delve/client/test/zz-states.test.tsx`, written to `scratch/states.jsonl` and
  `scratch/states3.jsonl`.

## What I read

All at 1024x768, 1280x720, 1440x900, 1920x1080 and 2560x1440, each on a fresh page:
- **Every scripted frame**, 35 of them: 175 photographs (`scratch/shots-frames/`).
- **25 states of my own**: 125 photographs (`scratch/shots-states/`, `scratch/shots-states3/`).
  - First hands under round 9's rule: the plain starter on three seeds, the mason's deck in fights 1 to 3, the
    smith's and the cairn road's.
  - Two Folds (LN111): in hand, laid in one row, standing, and a wall laid beside them.
  - One Fold with one wall, and one Fold with three walls, laid and standing.
  - Temper fed by bluesilver edges, so the first hand deals it. Drive Home in hand.
  - V7's refusal (a Mattock and a Pick aimed at a standing wall). F7's wide card (a Pick aimed at a Mattock's span).
  - Three things beside the course.
- **Pressed and hovered** at 1024 and larger: V7's refusal, the wide Mattock, the tooltips of Temper, Raise the Fold
  and the Pick in hand, and of the second standing Fold.
- **The client's suite and its typecheck**, and the shell's frames pass.

## The gate

`bold.far-stronger` (band). Round 9's gate passed it, `examined 22`, at this head (`run/verdicts/T5.json`). My lens
moves no part of it.

## Findings

**S1 (worst 2). On the fight page, a standing Raise the Fold says its number grows, which it never does. Two Folds
standing look alike, and nothing says only one counts.**
- **Shows.** States `two-folds-standing`, `fold-step-standing` and `fold-wall-standing`, at all five sizes.
  - A standing Fold wears three chips: its health, its health after the Work, and a spike chip that reads "0".
  - The spike chip's tooltip reads "Raise the Fold: 0. Its number grows each time it fires, with no limit." The Fold's
    spike grows by 0 (`kinds.ts` `fold`, `spike: { grows: 0 }`), so it stays 0 after every Work. The chip is false,
    and it shows nothing the Fold counts.
  - With two Folds and one drystone wall standing, both Folds wear the same three chips (10, →15, 0). The
    rule says "Two Folds do not add up: the larger counts". Nothing on the course says which Fold counts or that the
    second adds nothing. Only the block's hover says "If two of these stand, only one counts", in the card's general
    words (132 words).
  - What the Fold does each Work shows only as the foe's forecast: 118 → 113 with two Folds and a wall, 88 → 78 with
    one Fold and a wall, no card laid. No block says that its wall strikes, or for how much.
  - In the hand, the Fold's face still reads "+undefined×" (V10). It is cut to "+undefined›" on a laid Fold at 1024.
    The first hand deals the Fold first in every mason fight (states `mason-1` to `mason-3`).
- **Why it matters now.** LN111's defect is a second Fold that sinks the mason. A player on this page sees the second
  Fold drawn exactly like the first, with a number that claims to grow. The page gives no sign that it is dead weight.
- **Again.** `scratch/shots-states/shots/two-folds-standing@1440x900.png`. In the copy's `yard/`:
  `node zz-look/probe.ts <scratch>/states.jsonl two-folds-standing 1440x900 "sel:[data-block]"`. Hover a Fold's spike
  chip.
- **Cause.** `client/course.tsx` line 228 gives every spike chip one fixed line ("Its number grows each time it fires,
  with no limit."), whatever the spike's `grows`. The client draws no count for the Fold (ask `T4-road-ops` asks for
  "each scaler's count from standing.ts", and names only the face line).
- **Whose.** Graphics. Wanted, by an ask (or an amendment to `T4-road-ops`):
  - the spike chip says what the card's number is, or a spike that never grows shows no number;
  - a standing Fold shows its count: the drystone walls standing and the step they make;
  - a Fold that the Work does not count is marked as not counting.

**S2 (worst 0.5). V7's refusal is two sentences, and only the first ends with a full stop.**
- **Shows.** State `v7-aim-mattock`, block 1 pressed. At 1024, 1280 and 2560 the bubble reads "Drystone Wall is on
  block 1. Lay Mattock on free blocks (2, 3 and 4)". It fits inside the window in two lines (300 x 51 at 1024).
- **Cause.** `mechanics/course/data.ts` `rowWords` `holds`: the second sentence has no full stop. This lane's own path.

## Still present, and already routed

Each of these waits on a filed ask. This round's counts:

- **V1** (ask `T5-frames-starter`, graphics):
  - The frame script now makes 35 frames (r9: 37). It misses a fourth moment, "spikes: no Temper in the hand", since
    round 9's first hand deals an unfed Temper as any card. So `tor-flat` and `tor-stood` are gone too.
  - The client suite reads 68 failed of 268 (r9: 67). The new failure is `rendered.test.tsx` "a thing that stands on
    the course says what it does when hovered": no frame `tor-stood`. The ask already names `tor-stood`.
- **V2** (ask `T5-client-loop`, harness): `tsc -p games/delve/client` fails with the same 6 errors. `pnpm game` still
  neither typechecks nor tests the client.
- **V4** (asks `T5-beside-marks`, `T4-beside`, graphics): state `three-beside` is unchanged. One fire mark, "1 ×3",
  stands at x -15 at 1024 and x -24 at 1440.
- **V5** (ask `T5-frames-reload`, harness): `node packages/shell/gfx/run.ts --game delve --workers 1` reads "35
  frames, 43 pictures, 22 failing". Now `hall-8` throws, not `tor-flat` as the ask says. On fresh pages only `hall-8`
  and `hall-8-row` fail.
- **V6** (ask `T5-offscreen-marks`, harness): V4's mark still passes the off-window check.
- **V8** (ask `T5-loosed-beat`, graphics): no beat for `loosed`. `beats.tsx` and `COURSE_EVENTS` are unchanged.
- **V9** (asks `T4-drive-op`, `T4-road-ops`; LN107): a hand that holds Drive Home is a blank page. My `drive-hand`,
  `hall-8` and `hall-8-row` are blank at all five sizes, with "Cannot read properties of undefined (reading
  'replaceAll')".
- **V10** (ask `T4-road-ops`): the Fold's face reads "+undefined×" (S1).

## What holds

- **V3 is fixed.** `T4-lr-keeps` is declined, and `T5-lightroom-leaves` no longer claims a Guard.
- **V7 is fixed on the page.** The bubble is two short sentences over block 1 and fits at every size (S2 is its stop).
- **The wide card reads on the page.** A Mattock laid on block 3 spans blocks 3 and 4. A Pick aimed there is refused
  with the hover "Mattock is already on block 3".
- **Round 9's words reach the tooltips:**
  - The Pick reads "Hit the front foe for 5."
  - Temper's tooltip (106 words) and the Fold's (121 in hand, 132 standing) stand inside the window at 1024 and 1280.
  - The seam chip and the run bar say ore "is yours when the fight is won", as the text game now does.
- **The new first hands draw well.** The mason opens with the Fold and a wall. A one-foe meadow fight deals no
  Lampstone first. The smith without a worked edge opens with the wall and the Lampstone. Every one reads no error,
  no missing control and no facts problem at all five sizes.
- **The rest is clean.** Apart from the Drive Home pages (V9), all 300 photographs read no page error, no missing
  control and no facts problem.

## Done, and open

Done:
- 175 photographs of the scripted frames and 125 of my own states, each on a fresh page at the five sizes of the grid.
- V7's refusal and the wide card pressed and hovered at 1024 and larger. Four tooltips read for size.
- The client's suite and typecheck, and the frames pass.

Open, worst first:
- S1: for this round's fixer, by an ask to graphics.
- S2: this lane's own path.
- V1, V2, V4, V5, V6, V8, V9 and V10: routed. Each waits on the asks named above.

Not looked at:
- The reward page and the run page. No frame holds them (V1). The client and the forge are unchanged since round 9,
  whose own states drew both clean.
- The text game. The first-timer and rules lookers read it. Round 9's new words were read where the drawn page shows
  them.
- The resize sweep and `pnpm gfx:input`. These belong to the graphics lane's next T7 round.
