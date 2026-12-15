# T3 r3 p0 draft-codex: report

This seat ran one draft by another model family, headless with `codex exec`. It did not write the draft and does not
judge it.

## The draft

- **Draft:** `docs/yard/only-skating/mechanic/draft-codex.md` (705 lines) in the gameplay lane's checkout (the folder
  `pnpm yard stage where T3 --game only-skating` prints). It replaces round 1's codex draft at the same path. It is
  uncommitted: the integrator or the stage's end commits it.
- **Simulation:** `work/sim/rail.js` (plain JavaScript, no imports, one thread) and what it printed,
  `work/sim/readings.txt`, in the seat's scratch folder (`pnpm yard stage scratch T3 --game only-skating --round r3
  --part p0 --seat draft-codex`). Three trial outputs beside them are marked superseded in the draft (line 489). To
  run it again: `node rail.js` from that folder.
- **What the draft says it is:**
  - **Scarce thing:** cover. The Energy and hand that could put another trick in the line are the ones that could keep
    Scuff on her board through the pursuers' turn (line 5).
  - **Turn:** play tricks into one moving line, then land it on a foe for a known result, or ride it through the shown
    attacks and the next patch of uncertain ground (line 7).
  - **Base:** it keeps the line of rounds 1 and 2 and lists what it changes (section 2 at line 11).
  - **The unknown at the turn's end (this round's reason):** section 3 at line 31. Every foe move stays shown. After the
    last foe acts, a riding line meets a fresh footing check. It slips on 1 face in 6 when the last trick is a Manual
    or matches the open spot, and on 3 in 6 otherwise. Sand adds a face. Hold, then a live Grip gift, catches a slip.
    A bail scrapes the first standing foe for a quarter of the raw trick values and loses the rest of the line.
    Promises 3, 8, 9 and 30 are restated at line 45. The Forewarned's hidden cycle is dropped: no intent is hidden
    (section 14 at line 248).
  - **Other changes from the kept page:** Breath and Winded go. A bill brings a Bailiff with a health toll on arrival.
    Gifts work once a fight. Ridden adds 6 to a landing. A stalled exchange adds Crowd and costs health (section 8,
    line 130). An innate one-Energy Push is always lit as the answer to every soft lock (section 9, line 134).
  - **Counts:** the core counts are the line, spin and debts. Ridden, Hold, catches and the bail mark serve the line.
    Footing, Crowd, Sand, spot and passage marks support them (section 10 at line 149).
  - **Pool written for:** 108 card definitions and 28 board parts, with the section 8 floors applied (line 182).
- **Engine size, as the draft gives it** (section 11 at line 193): K1 to K12 against what T4 built. The two largest
  pieces are a shared-core phase after the foes' turn and its forecast (M), and the ground (module M, client M). The
  fifteen parties are content and art L. It names four asks for T4 to file: `T3-surface-phase`, `T3-due-room`,
  `T3-push` and `T3-spot-pays`.

## The owner's examples (LN263, LN264, LN318)

Both are built first with dated lines (section 5 at line 72):

- `2026-12-13 LN263 and LN264: a landed 720 lets a debt go, and the gods say "yeah, consequences are for other
  people.", as given.` (line 74). Four half turns, one debt let go, oldest first, and the line said once. No number
  moved.
- `2026-12-13 LN318: the gods give one gift unasked at the stash and each Rest, and Scuff is left with its later bill,
  as given.` (line 78). It is played as an arm. The draft keeps the offer a choice, on its measure: the unasked arm won
  14 and 13 runs of 16, where judging won 16 and 16.

The change list heads with both (line 13).

## The gate, part by part

The gate is the `gate` words of the T3 row in `yard/harness/graph.ts`. The table says where the draft gives each
part. Whether each part holds is the session's judgment.

| Part | Where in the draft | What it says |
|---|---|---|
| The module's contract fits (DESIGN 6.1, `X4-contract.md`) | Section 18, "Gate part 1", lines 351 to 375 | `line` (defining, `secondWay: false`) and `debt` (risk, `secondWay: false`), member by member: `writes`, state, `init`, `cardOp`, `canPlay`, `endTurn` payloads `land:<uid>`, `ride` and `pass`, hooks, a new phase hook after the foes' turn, `intentHidden` always false, `value`, `progress`, `hub.menu`, `hub.apply`, `hub.leave` and `hub.worth`, and `hooks.afterDraw` for Speed (LN344). The plan's tags, statuses, `scales` and 30 promises are at line 381. |
| Three or more growth systems (L9) | Section 13, line 231 | Four: the deck, fixes, board parts and gifts, each with how it is earned and what it multiplies. Three routes: Quick (Roll Away reads flip-to-grind joins), Held (Hang On reads catches) and Spin (Late Flip reads half turns). Bargain is an overlay. |
| The risk module writes none of the defining module's state (L62) | Section 18, line 369 and line 379 | `debt` writes itself, player health, Energy, draw and enemy presence. Nerve and Grip are read by `line` as permission for its own reaction. A T4 test plants a nonzero line, spin and Hold under each risk hook and asserts the line is unchanged. |

The stage text's other parts are in these places:

- The scarce thing: line 5. The turn: line 7 and section 4 at line 54.
- How the module's `value` prices an open line, footing included: line 68.
- The dark gods, the offer and the weighing's rule (LN345): section 6 at line 82, the rule at line 100.
- The fifteen parties and the three bosses: section 7 at line 102.
- No safe place to wait: section 8 at line 130. No soft lock: section 9 at line 134.
- The counts, each with its sentence, and the pool with the share floors: section 10 at line 149.
- The example fight, *The Closed Bridge*: section 12 at line 221.
- Hidden intent: section 14 at line 248. The copy checks: section 15 at line 252.
- The built things and what is made: section 16 at line 314.
- The run layer, the zine's page and `MapRules`: section 17 at line 341.
- The research's T3 questions by id: section 19 at line 434.
- The simulation: section 20 at line 487. Names: section 21 at line 619.
- Decided in its seat: line 629. Done, with every late note: line 641. Open: line 699.

## Its simulation, as it printed

- **Population:** the 44 cases of `content/act1.ts` to `act3.ts` (18, 14 and 12). The first 16 dev seeds (from
  1000003) and the first 16 confirm seeds (from 2000003), step 7. 16 whole runs per pool per arm. Each case grid plays
  every case once on each seed: 704 fights per pool per arm. One route through each act's stops is sampled; the whole
  branching map is not drawn.
- **Players:** random, greedy and searching (a beam of three orders per depth that averages the footing branches).
- **Player check (LN315), searching player:** 2.67 to 3.20 cards played a turn on every turn number. Energy unused at
  most 0.5 (turn 7, two visits). An affordable plain play left in hand on 14 of 1,429 turn ends. No stop at turn 3.
  The drafter scores cards by what they do for the deck. On the same offer the starter takes Melon, and a deck that
  holds Quick's partners takes Roll Away.
- **Head to head:**

  | Player | Whole runs won, dev / confirm (of 16) | Case fights won, dev / confirm (of 704) |
  |---|---|---|
  | Random | 0 / 0 | 624 / 613 |
  | Greedy | 16 / 16 | 699 / 695 |
  | Searching | 16 / 16 | 704 / 704 |

  The draft says the searching player does not beat the greedy one by a clear margin: both reach the run ceiling. 184
  landings of 65 or more on each pool.
- **This round's reading (searching player, ride share of turn ends, then bails a run):**

  | Rules | Dev | Confirm |
  |---|---|---|
  | Hidden footing (the draft's rule) | 11.6%, 3.31 | 12.9%, 4.06 |
  | Shown attacks, no footing check | 6.4%, 1.63 | 8.9%, 2.69 |
  | The same footing, result shown | 8.0%, 2.44 | 9.8%, 3.38 |

  The footing draw itself causes 13 and 11 bails; uncovered hits cause 36 and 50. By act, hidden footing rides 15.4% /
  17.4%, 7.5% / 9.9% and 10.7% / 9.6%. In default runs Stalefish, Everybody Falls, Marble Bearings and Grip paid 0
  times. Ridden paid a landing 0.69 times a run, and the bail's Bailiff came 0.63 / 1.06 times a run.
- **The offer:**

  | Arm | Runs won, dev / confirm (of 16) |
  |---|---|
  | Judge each offer, any subset | 16 / 16 |
  | Refuse every gift | 16 / 16 |
  | Take everything shown | 6 / 6 |
  | One or none, judged | 16 / 16 |
  | One gift given unasked | 14 / 13 |

  The judging player refuses 65%, 50% and 53% of offers by act on dev, and 63%, 50% and 50% on confirm. Nerve is 13 of
  50 and 15 of 56 gifts taken. On the larger round-1 gifts (LN349), judging and refusing both win 16 / 16, and taking
  everything wins 3 / 2.
- **Scalers, read three ways** (mean added raw damage a landing; alone / with partners / among random cards):

  | Route | Dev | Confirm | Runs won, dev / confirm |
  |---|---|---|---|
  | Quick · Roll Away | 0 / 5.46 / 0.82 | 0 / 5.31 / 0.76 | 16 / 16, none with a 720 |
  | Held · Hang On | 0 / 2.61 / 0.11 | 0 / 2.09 / 0.23 | 14 / 14, none with a 720 |
  | Spin · Late Flip | 0 / 6.96 / 1.78 | 0 / 7.74 / 2.11 | 16 / 16 |

- **LN315's five readings:**
  1. **First 720 by act:** 8, 7 and 0 on dev; 8, 8 and 0 on confirm. **First let-off:** 4, 11 and 0 on dev; 3, 11
     and 2 on confirm.
  2. **Power taken:** every judged run took a gift at least once. Judging and refusing every gift both won 16 of 16.
     Judging ended 7.88 / 0.75 skin higher.
  3. **Debt cost:** 17 and 22 arrivals cost 94 and 125 health, about 5.5 each. The gifts gave Energy, kept half
     turns, Block (267 / 243 through Nerve) and draws (204 / 170 through Luck).
  4. **Cruise:** runs with an Act 1 let-off lose less in later plain fights than the others. A freed gift dealt dead
     moves them back up. No scaler pays in the starter.
  5. **Parties:** against a matched neutral foe, eight parties changed the order or target at least once. Three
     changed how the turn ended, and each rarely.
- **Safest slow line (LN180):** won 633 / 627 of 704, lost 60.2 / 61.2 health, 13.7 turns a fight. The finishing
  player won 704 / 704, lost 10.5, 3.0 turns.
- **Soft-lock search (LN154):** every recurrence fight ended (slow 213 / 201, random 12 / 9, greedy 0 / 2). The
  denial plant ended 704 / 704 in each pool and won none. No fight reached the 65-turn censor.
- This seat ran the sim again from its folder: exit 0 in 23.6 s, output byte-identical to `readings.txt`.

## How it ran

- **Command:** `codex exec` (Codex CLI 0.177.4) on `gpt-6.2-sol` at reasoning effort `xhigh`, the `worker` and
  `default` of the `codex` block in pstack's `models.json` on `main`.
- **Sandbox:** `workspace-write` rooted at the lane, with no network. The seat's scratch folder was the one added
  root, and `YARD_SEAT_SCRATCH` and `TMPDIR` were set to its `work/` folder.
- **The run:** one thread, `01a27801-1a69-7510-a907-4da87b34fd0a`, process 96408. It started at 04:41:07Z and ended
  on its own at 05:07:17Z with exit 0.
- **Finish markers:** the exit marker carries that pid. The stream holds that one thread and ends in one
  `turn.completed`.
- **Usage:** 67 shell commands; 10.9 M input tokens (10.6 M cached) and 72.0 k output. No follow-up turn was sent.
- **Warnings:** the user's Codex config printed the same warnings as round 1 (`multi_agent` deprecated, hook trust
  bypass, an unavailable design-tool connector). This seat passed none of them.
- **The brief as sent:** `brief.md` in the seat's scratch folder. It is the stage text with this round's rows applied.
  It quotes the step back's reason word for word from the journal's round 3 entry and points to its sources. It adds
  one task item, "places the unknown at the end of a turn". The sim's one population is the story's 44 cases on dev
  and confirm seeds from the start, with one run count. The sim's readings: the strongest player's bails a run and
  ride share beside every hit shown, the offer's three arms, and LN315's five readings. The brief carries the 53
  late-note rows, the blind rules and the one path to write. It gives no seat direction: no late note gives a sketch,
  and the five seat briefs differ only in name and the operating paragraph.
- **Audit, from the stream** (`audit.py` and `audit.txt` in the scratch folder):
  - **Changes:** Codex wrote only its own path, by shell. Lane status outside the mechanic folder is empty, and
    nothing outside it is newer than the launch marker.
  - **Blind kept:** in the mechanic folder it opened only `synthesis.md` and its own file. In `run/` it read only the
    allowed list: late notes, `run.json`, `asks.jsonl`, T3 r2's revise and referee, T5 r3's fixer and lookers,
    `verdicts/T3.json`, `verdicts/T5.json` and a listing of `lab/`. Seven commands were flagged, and none was a
    breach. Three wrote the draft, whose own text holds "kill" or "pnpm". Two searched its own files for private paths
    with "/tmp" in the pattern. Two ran `git status` on its own path or with the folder excluded.
  - **Late notes:** read at the start, mid-way and before finishing.
  - **Git and processes:** git use was read-only. There was no login, logout or `sr`, and no `pnpm` run. No process
    was left.
  - **Names:** this seat ran `belongs.py check` on the draft again: exit 0, no output. The draft, the sim and its
    output hold no absolute path, hostname or account name. The draft's Done table lists all 53 late-note rows.

## Late notes

The file was read at the start, at each append to the notes and before finishing. It held 53 rows through the run:
LN257 to LN274, LN281 to LN283, LN314 to LN323, LN326, LN324, LN325, LN327, LN329, LN331, LN343 to LN353, LN358, LN361,
LN369, LN372 and LN373. The codex brief carried every row. The draft lists each row's disposition in its Done table
(line 643).

## Asks filed

None. The asks the draft names are for T4 to file.

## Decided in this seat

| Choice | Alternative | Evidence | How to overrule |
|---|---|---|---|
| The brief quotes the step back's reason word for word and adds one task item to answer it. | Send only the generated stage text, which names the round a step-back but not why. | The journal's round 3 entry gives the reason. The stage cannot be judged on it if the draft never hears it. | Send the next codex brief without it. |
| The sim's population is every case of `content/act1.ts` to `act3.ts`, on the first dev and confirm seeds of `packages/sim/src/seeds.ts`. | Round 1's 23 named fights. | The stage text now says "the story's cases, dev and confirm seeds from the start". | Name another list in the brief. |
| Codex may read the kept page and its own round 1 draft, and not `draft-1.md` to `draft-4.md`. | Blind to the whole mechanic folder. | The kept page is the last round's result, an input of every seat. The four other files are this round's drafts, being written now. | Change the blind list in the brief. |
| `gpt-6.2-sol` at `xhigh`. | `gpt-6.2-astra`, the `strongest`. | The operator's sheet maps astra to sol at xhigh under an Opus parent. Round 1's codex draft ran on sol at xhigh. | Pass `-m` in `run.sh`. |

## Done

The brief was written and sent. The draft ran headless to its end on its own thread. This seat audited the stream,
ran the sim again with the same output, and ran the names check again. Nothing was judged.

## Open, worst first

1. As the draft reports, the run ceiling hides the player margin. Greedy and searching both win 16 of 16 runs, and
   late landings are frequent and cheap, which the draft reads as near a cruise.
2. As the draft reports, the parties still barely change how a turn ends: three of fifteen change it, each rarely.
3. As the draft reports, the ride's payoffs stay thin. The footing check raises rides and bails, but Ridden's landing
   payoff is rare. Stalefish, Everybody Falls, Marble Bearings and Grip paid 0 times in default runs.
4. As the draft reports, judging the gifts ties refusing them on wins. Taking everything is the worst arm.
5. As the draft reports, the new phase hook, the deferred boss start, Push and the spot payouts are contracts only. Its
   four T4 asks are named but not filed.
6. The draft is uncommitted until the integrator or the stage's end commits it. The sim stays in the seat's scratch
   folder.
