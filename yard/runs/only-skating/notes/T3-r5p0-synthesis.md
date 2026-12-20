# T3 r5 p0 synthesis: notes

Seat `synthesis`, stage T3 (mechanic) of `only-skating`, round r5, part p0.

## Log

- Started. Read the brief, `run/late-notes.md` (LN257 to LN639, 211 rows) and the three judges' reports.
- Judges agree on the simulations' order (draft-1, then 2 and 3, then 4, then codex). They disagree on god tricks:
  judge-buildable wants draft-1's one-shot deeds (safe-wait has no state to hold), judge-bold wants draft-2's lead
  rule at standing size with a bill, judge-rows wants the lead rule with Dead Hang rewritten. To decide.
- Read the five reports and pages (draft-1 whole; drafts 2, 3, 4, codex by the judges' lines), `attempts/SIDE-BY-SIDE.md`,
  the story's 3.2, 3.3, 6.4 to 6.9, 7.4 and "To T3", the engine's `mechanic.ts` members, the plan's shape
  (`bible/plan.ts`, `Plan` in `harness/checks/types.ts`) and the open asks. Late notes re-read: 211 rows, unchanged.
- Frame is fixed by LN636: shared core once, one switch `bargain`, six questions open. All five drafts keep it.
- Probes in my scratch (a copy of draft-1's `osk3.py`, patched by `patch5.py` into `osk5.py`; under the worker lock,
  2 slots; 150 dev + 150 confirm seeds a cell):
  - Switches: `spin_on` (all | tricks), `ults` (True one-shots | False | lead), `jump` (lead | always), `dh` (held | skip),
    `sig` (0 | 2 | 3), drafter `none` for the census.
  - Calibration with every graft on: base wins 45.0% at health factor 0.20 (session) and 1.40 (codex).
  - Batch 1 (`main1.json`, 100 cells, 30,000 runs). Session arm: spin on trick points only -1.3 +-2.1 (no effect on
    whole runs or on the order of deck plans); the 720 inside the lead rule -5.3 +-3.0 on the base and -6.0 on the
    even mix (it does not pick out the mix); signature line +2.0 +-3.5; Dead Hang held against skipped +0.7 +-1.6;
    even mix still +27.7 over focus and splash, random draft +29.7. Codex arm: signature line +9.0 +-3.8 on the base,
    +17.0 on one kind, +0.3 on the even mix; cap of two against three: no difference in either arm; the 720's lead
    rule: 0.0. Frame under the grafts: greedy -18 / -45, judge +4.0 +-3.2 / +6.7 +-4.8, all -45 / -45, never rides
    -22 / -45, staller -16 (session).
  - So the judges' "route 1" (spin multiplies plain points) is not the cause of the session arm's flat deck choice in
    this frame: by kind the base reads spin 95, grind 47, Hands 33, flip 5. The cause is question 6 (only spin
    multiplies), which is the owner's.
  - My cell `blind` was a wrong policy name (the sim's is `blind1`); rerun in batch 2.
- Late notes re-read at this append: 211 rows, last LN639, unchanged.
- Batch 2 (`main2.json`, 74 cells, 22,200 runs) and the park (`park1.json`, 12 cells). Rules `F` = trick points only,
  lead god tricks standing with the 720 at four spins always, Dead Hang held, signature line with three fifths.
  - The 540 alone (the starter, the card, nothing after; session arm), beat Lord: at health factor 0.4, 97.0% with spin
    on every point and 91.7% on trick points; at 0.7, 80.0% and 38.0%; at 1.0, 41.3% and 0.0%. The starter alone: 0% at
    all three. Codex arm at 1.4: 30.7% and 26.0%. So the trick-points rule is what answers LN512 and LN297; it costs
    drafted decks nothing.
  - Signature line on and off (F): codex base +8.3 +-4.0, a strict one-kind deck +2.3 +-1.7, even mix +1.0 +-2.0;
    session +2.0 +-3.3, +1.3, -1.0. Codex with it on: one kind with its bridges 64.0, focus and splash 45.0, strict one
    kind 43.0, random 15.7, even 3.0.
  - The offer under F, paired: judge +4.7 +-2.9 (session), +6.7 +-4.8 (codex); blind -50.0 and -45.0; all -50.3 and -45.0;
    the power with no debt +7.7 and +14.7. Greedy -21.3 / -44.7; never rides -27.3 / -45.0; safe road -4.3 +-4.6 / -9.3
    +-6.6; staller -17.3 +-4.3 (session), 0.0 (codex).
  - The session arm's shape (is the even mix a product of soft acts?): at factor 0.20 and the Receiver at 4,500 the even
    mix is +28.3 over focus and splash. With foes' hits at 1.3 and the health moved from the Receiver into the acts:
    0.4 / 1,800: base 36.0, even 37.3, random 42.0; 0.6 / 900: base 33.0, even 24.0, random 26.3, one 26.7. So where the
    acts bite, focus and a splash is level with or ahead of the mix. The theory holds; it is tuning for T5, not a rule.
  - The park, placed kits: no secret ending in either arm, with or without the grafts (the throwaway's player; LN626).
- Decided: D1 wipe-out keeps the line (both arms); god tricks by the lead kind, standing, the 720 at four spins always,
  Dead Hang holds the hit; spin multiplies trick points; signature line uncapped; closing-in from the last landing; the
  seen rule in Act 1 as a rule; rail Bailiffs on Velvet's account and her own; one pool with each arm's numbers.
- Late notes re-read at this append: 211 rows, last LN639, unchanged.
- Batch 3 (`main3.json`, 40 cells, 12,000 runs): the decided rules, with a god trick checked as she rides (the reading the
  Ride on button can say), `R`. God tricks on against off, paired: session base +2.0 +-2.3, one kind +3.3 +-3.0, strict
  one kind +5.7 +-3.5, even mix +0.7 +-1.3, random 0.0; codex +1.7, +0.7, +2.0, +2.0 +-1.6, +2.3. Strict grind decks 12% to
  37% in the session arm with Last Rail. Dead Hang held against skipped -0.3 +-1.1 and -0.7 +-1.3. The frame holds: judge
  +4.0 +-2.7 and +7.3 +-4.9; blind and all lose every run; greedy -22.3 / -45.3; never rides -28.0 / -45.7; safe -4.7 / -9.3;
  staller -17.0 +-4.4 (session). She rides on 37% and 31% of turn ends.
- L62's own words ("never takes progress already made on the defining mechanic") decide the Kick's Bailiff: his hit
  takes the flips' saving for that turn, never a symbol. Readers count other cards' symbols, never their own.
- Writing the page: `docs/yard/only-skating/mechanic/synthesis.md` in the gameplay lane.
- Late notes re-read at this append: 211 rows, last LN639, unchanged.
- Wrote the page (19 sections; the plan is section 11: 53 promises, 4 forks, 5 growth systems, 6 routes, 11 counts).
- Filed five asks in `run/asks.jsonl`: `T3-most-health`, `T3-arm-read`, `T3-rest-service`, `T3-reward-first` (to
  harness), `T3-page-adds` (to graphics). `T3-park-bailiffs` (draft-1's) is not needed under the decided reading.
- Wrote the report: `run/results/T3/r5/p0/synthesis.md`. No code or harness path touched; nothing committed.
- Open, in short: the session arm's even mix (the level, then question 6); the secret ending unreached; flip weakest;
  gifts not level; LN530, LN574 and the seen rule unread; core's five needs.
- Late notes re-read at the finish: 211 rows, last LN639, unchanged.
