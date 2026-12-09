# T5 r4 p0 looker-rules: notes

- Start. Lane `yard-trunk-lanes/gameplay` at e79ffa93f (trunk merged into lane after r3 checkpoint 9ff3c5d77), clean tree.
- Late notes read: LN1..LN35. LN35 is this round's: read every first-act string the text game shows against
  docs/yard/harness/WORDS.md; chassis text (stage line, status line naming foe twice, first game's furniture) is an
  ask to harness, in left; open holds only this lane's defects.
- Read r3 looker-rules and r3 fixer reports. Verdict T5.json: one fork open (spike-bill).
- Played seed 1000411 Hard, whole act 1 (Fold, Stones, Bread Store, Ice Cave elite, Woken Bear, Great Tor), won at 5 HP
  on the Tor. Session dir: scratchpad t5r4-looker-rules/hard1. Late notes re-read: still LN1..LN35.
- Candidate findings so far:
  - row.ts rowProblem: Rubble row refused as "card #11 is not in your hand" (false: it is in hand; junk left out of view).
  - row.ts refusals name ids only ("card #3 is 2 wide", "taken by card #1").
  - players/src/forecast.ts: a rowProblem refusal reads "cannot be done now." with no reason; doc says refused rows say why.
  - words.ts faceLine "#2, #1 reach it" ids only; static help example names Pick #1 (not in hand on turn 1).
  - A taken card arrives bare (tier 0); starter slate; measured decks (players/decks.ts ADDS) hold taken cards at 1-3.
    Taken Pick/Mattock on the Fell cannot dig (bare is two below bluesilver). Measures read a stronger deck.
  - "Exhausted: N" counts standing things (port.ts keeps them in exhausted; protocol text.ts) - chassis word.
  - Tier names (slate, bluesilver, bare) in forecast/seam with "+" on hand; "fires at bare".
  - Noise "..."/"o.." meter unexplained; "mark", "noise level" unexplained; tell line "in a turn or two after its tell".
  - Rise note shown only after Rise appears; "a stack".
- Delve fast tests at e79ffa93f under 2 lock slots: 18 files, 314 passed, 1 todo.
- New: reward pool (core rewardCards) leaves out every starter-rarity kind: Pick, Mattock, Chisel, Drive Home, Brace,
  Swing Through, Read the Grain, Drystone Wall, Lampstone, Cairn are never offered. Fell's four fork decks each hold
  1-3 of them (scratch bin/pool.ts). Mason can never take a second wall.
- Confirmed: "Work: Rubble on 1" with Rubble #11 in hand -> "card #11 is not in your hand"; forecast "cannot be done now."
- probes-r3 forecast refusal test checks only a parse refusal (block 0), not a rowProblem one.
- Late notes re-read before writing: LN1..LN35, no new rows. Writing report.
- Final late-notes read: 35 rows, LN1..LN35. Report written to results/T5/r4/p0/looker-rules.md.
