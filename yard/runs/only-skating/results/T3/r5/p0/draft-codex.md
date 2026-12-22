# T3 r5 p0 draft-codex: the operator's report

This seat ran one draft by another model family and kept what it wrote. It judges nothing.

## What was done

- **The draft:** `docs/yard/only-skating/mechanic/draft-codex.md` in the gameplay lane, 841 lines, written whole by
  Codex. It replaces the parked round 3's codex draft. No other path in the lane changed.
- **The simulation:** `work/sim/skate.js` (plain JavaScript, one process) and the output it printed, `work/sim/output.txt`,
  in the seat's scratch folder (`pnpm yard stage scratch T3 --game only-skating --round r5 --part p0 --seat draft-codex`).
  This seat ran it again from `work/`: exit 0, 13.7 s, output byte-identical to the kept one.
- **The run:** `codex exec`, model `gpt-6.2-sol` at reasoning effort xhigh, sandbox workspace-write on the lane with the
  seat's scratch added. One thread, one turn, ended by `turn.completed`. The start and exit markers carry the process id;
  the exit marker says exit 0 after 19 min 55 s. 54 shell commands. 8.08 M input tokens (7.84 M cached), 53.7 k output
  tokens. The brief, event stream, error stream, exit marker and last message are in the seat's scratch folder.
- **The brief:** the stage brief's own sections, word for word (the game, the owner's rows, the lines carried, the gate,
  late notes at launch, the send-back, inputs, the task), with only its operating lines left out. Around them: why this
  round runs (the owner's send-back; LN559, LN627 and LN636 on the two attempts), where Codex works, what it may read,
  the late notes rule, a read list, the simulation's readings from LN315 and the owner's words, the judges, the draft's
  headings and what its last message holds. Two notes were added: `run/results/T3/r4/` does not exist, and Codex keeps
  its notes in the seat's scratch folder.

## The audit

- **Paths.** Only `docs/yard/only-skating/mechanic/draft-codex.md` changed. `git status` outside the mechanic folder is
  empty, and no file outside that folder is newer than the start marker. Codex ran no git command that writes. It did not
  log in or out. No process is left running.
- **Blind.** In the mechanic folder Codex read only its own draft, `synthesis.md` and `attempts/`. Its reads in `run/`
  stayed on the allowed list. It read no other seat's brief, notes, scratch or draft. The audit flagged six commands,
  all harmless: "kill" and "pnpm" inside text it was writing, and `synthesis.md` or a `git status` that excluded the
  folder.
- **Names and privacy.** The names check (`yard/tools/research/belongs.py check`) exits 0 with no matches. The draft,
  the simulation and its output hold no absolute path, hostname or account name.
- **Late notes.** The draft's Done section lists all 211 rows, LN257 to LN639: 163 taken and 48 not mine. Codex read
  the file at its start and again before it finished. This seat read it at the start, before launch, during the run and
  before this report: 211 rows each time.

## The draft, in its own words (from its last message and its page)

- **Scarce:** each turn gives Scuff one chance to put her line on the ground before the next hits.
- **Turn:** play cards to build a line, then Land on a foe or Ride through the incoming damage and build on it next hand.
- **The fork (LN636):** one run switch, `collection = session | codex`, over one shared core (line, cases, foes, map,
  rewards, spot symbols, feat table, Last Park, body marks, players). Each attempt's own bill, debt matching, gift timing,
  landing curve, flip and Grip rules and first numbers sit behind it. The six questions of the side by side's section 5
  are listed as open in section 3.
- **Counts:** core counts are line points, Spin, Grind, Hands, Flip, Grip, the added riding hit, blessings and debts.
- **Engine size:** medium defining and risk modules, medium work for the hearing and the last park, large content and
  art work across both arms.
- **Growth:** five systems (draft density, board fixes, board parts, blessings, run route), section 16. Each kind has its
  own scaler. Read alone, with partners and among filler, the extra damage was: Spin (Wind Up) 0, 10.29 to 12.70, 3.88
  to 4.84; Grind (Dig In) 0, 18.88 to 35.08, 6.52 to 7.49; Hands (Hang On) 0, 27.39 to 34.64, 10.58 to 11.74; Flip (Late
  Flip) 0, 25.01 to 34.38, 7.82 to 10.60.
- **Simulation numbers:** each arm played 49 placed cases on 6 dev and 6 confirm seeds, plus 6 whole starts per pool.
  Placed wins (random, greedy, search): session arm 223, 275, 275 dev and 224, 279, 280 confirm; codex arm 207, 264,
  273 dev and 211, 266, 277 confirm. The searching player kept playing into late turns. No whole-run policy won a run.
  One session-arm search run beat Lord Alabaster. Take-all, refuse-all and judging all won nothing.
- **LN315's readings:** judging cleared 3 and 3 debts in the session arm (dev, confirm) and 3 and 0 in the codex arm,
  mostly in Act 1. Starter cards fed none of the four scalers. A cruise is unproved. The end choice moved for 12 and 14
  of 16 parties in the session arm and 10 and 10 in the codex arm.
- **Slow line and soft lock:** slow play lost more health, took more turns and placed lower in every panel. All 15
  suspected stalls ended. The session arm's billed waiter still found 41 dev and 42 confirm late waivers, so the
  weak-foe stall stays open.

## The gate, part by part (from the draft's section 22)

1. **The module's contract fits (6.1, X4-contract):** section 22 gives the member table, the hooks in engine order, the
   close rules and what `plan.ts` would hold. Sections 4 and 15 give the order `turnEnd` runs in, and sections 8 and 9
   give the bill and outcome payloads.
2. **Three or more growth systems (L9):** section 16 gives five, with what each costs and what it multiplies. Section 17
   says how a fix differs from a new card.
3. **The risk module writes none of the defining module's state (L62):** only `debt` writes bills, clears and purchases.
   Only `line` changes the bar, the receipt and the riding state. Anything that crosses goes as an event or a read-only
   query. Two deliberate write failures are named as T4 examples.

## Carried and dropped (the draft's section 25)

Carried from the kept page: Land and Ride, health carried between fights, aimed spill, the four kinds, the 720, weak
starters with no symbols, the gods' gifts with costs, the Bailiff, scouting, party wants by place, the stop spine, rare
services, monotone progress, the L62 line, the neutral foe. Dropped: Breath, spent Hold, losing the whole line, a bill
that comes only on a bail, the Bailiff taking the gift, and a flat offer tied to the boss schedule.

## Asks the draft names, not filed

The draft's Open section lists asks in JSONL form "for the operator". This seat filed none (decision below):
- To harness: `T3-hearing-prelude` (new); `T3-hub-at-stop`, `T3-line-goal` and `T3-cans` (already in `run/asks.jsonl`,
  open, filed by an earlier round).
- To graphics: `T3-ride-receipt` (new).
- To owner: six questions, one for each of the side by side's section 5 questions (`T3-collector`, `T3-debt-kind`,
  `T3-gift-timing`, `T3-secret-stake`, `T3-velvet-receipt`, `T3-length-damage`).

## Decided in this seat

- **Model.** `gpt-6.2-sol` at xhigh. pstack's `models.json` `codex` block gives default and worker `gpt-6.2-sol` and
  strongest `gpt-6.3-astra`, and the operator sheet runs astra as sol at xhigh under this parent. This matches rounds 1
  and 3. To overrule: run the seat again on `gpt-6.3-astra`.
- **What Codex could read.** In the mechanic folder: `attempts/` as well as `synthesis.md` and its own draft, since
  LN636 says to build on both attempts. In `run/`: also `results/T3/r3/` (the parked round's codex report) and
  `journal.jsonl` (the send-back rows). To overrule: name the paths to remove and run the seat again.
- **LN636 against "commit to one design".** The brief told Codex that the row wins where the two differ, because late
  notes outrank the brief. To overrule: say the draft commits to one arm.
- **Asks not filed.** This brief lets this seat write only its report and notes. Three of the harness asks already
  exist. The six owner questions are the ones LN636 leaves open, and five drafts and a synthesis follow. Filing them
  is left to the synthesis. To overrule: file the lines above from the draft's Open section.

## Open, worst first (the draft's own list)

1. No arm of the paired searching player wins a whole run. The simple pilot and the big late foes need their own
   diagnosis. The safe road, upgrade and focus/splash/mix comparisons are unread. The session arm's full card catalog
   and the codex arm's hearing solver were not played.
2. The six fork questions stay open (LN636).
3. In the codex arm, the judging buyer refuses every confirm offer. In the session arm, a billed waiter can still clear
   a debt after the first turn (LN562, LN563).
4. Pool and endgame: each gift and each fix tested against an alternative on the same state, a full pool and its seen
   share, more than one non-spin route through the Receiver.
5. Integration: the hub, optional-goal and cans asks stay open. The visual handoff needs priced ends, spot-kind tags on
   cases and receipt beats.
