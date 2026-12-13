# T3 r1 p0 draft-codex: report

This seat ran one draft by another model family, headless with `codex exec`. It did not write the draft and does not
judge it.

## The draft

- **Draft:** `docs/yard/only-skating/mechanic/draft-codex.md` (593 lines) in the gameplay lane's checkout (the folder
  `pnpm yard stage where T3 --game only-skating` prints). It is uncommitted: the integrator or the stage's end
  commits it.
- **Simulation:** `work/sim/skate.py` (Python, standard library only, one process) and what it printed,
  `work/sim/output.txt`, in the seat's scratch folder (`pnpm yard stage scratch T3 --game only-skating --round r1
  --part p0 --seat draft-codex`). Codex kept two earlier trial outputs and a recheck beside them. To run it again from
  the lane's root: `PYTHONDONTWRITEBYTECODE=1 python3 <scratch>/work/sim/skate.py`.
- **What the draft says it is:**
  - **Scarce thing:** safe touchdowns. A turn has room for one touchdown, and only the work banked there comes with
    it (line 5).
  - **Turn:** play tricks that steer the board around three contacts (Flat, Rail, Lip) and bank force at a contact.
    At the turn's end, Land at the contact reached (strike with that bank plus two per half turn), Roll Out on the
    apron (6 raw HP, always legal), or Coast (line 7, section 2 at line 9).
  - **Bail:** a bail costs 3 Skin and wipes the line, and never ends the turn. Going past 720 bails.
  - **Counts:** the core counts are the contacts' Banks and the spin's degrees. Wax and Tracks are line ingredients.
    Wear is the price of waiting behind Block (section 8 at line 112; section 6 at line 94).
  - **Risk:** the dark gods' wrapped gifts (Speed, Air, Grip, Nerve, Luck) are sold at the stash and at every Rest.
    Each gift is a debt in Skin. A bail or a hit that reaches Skin calls the debt, and the bill is paid at a later
    turn's start (section 4 at line 40).
  - **Hidden intent:** none. Every foe intent is shown (line 210).
- **Engine size, as the draft gives it** (section 9 at line 139): a middling defining module and client, dominated
  by the changing ground and the landing forecast, and large content and art work for fifteen parties. K1 to K12 are
  each sized there. It names asks for T4 to file: `T4-contact-goal`, `T4-map-junction-and-offer` and, if needed,
  `T4-keep-scry-pick`. It also leans on the open asks `T2-party-mark`, `T2-tip` and `T2-ending-by-fact`.

## The owner's example (LN263, LN264)

The draft builds it first, with the dated row `2026-12-13 LN264 — A landed 720 lets a debt go, and the gods say "yeah,
consequences are for other people.", as given.` (line 29). A clean touchdown at exactly four half turns waives the
oldest live debt, and the line is said once. The run keeps a fact for the ending (`everWaived`) (line 31). Its change
list (line 33) says no figure of the example moved. Two things around the example changed on the sim's evidence:

1. A Rail-only Fakie 360 was added, and a debt is now called on a bail or a hit to Skin and not at the fight's clear.
   The first probe had one 720 run in 12 and no waiver.
2. The Street scaler, Wall Transfer, was repriced.

## The gate, part by part

The gate is the `gate` words of the T3 row in `yard/harness/graph.ts`. The table says where the draft gives each
part. Whether each part holds is the session's judgment.

| Part | Where in the draft | What it says |
|---|---|---|
| The module's contract fits (DESIGN 6.1, `X4-contract.md`) | Section 16, "The contract", lines 324 to 367 | Defining module `line` and risk module `bargains`, each member by member: role, `secondWay: false`, state and `init`, `writes`, tuning and `check`, `cardOp`, `canPlay` and `enemyOp`, hooks and `beforeBlock`, the end payload (`land`, `roll`, `coast`), public events and `cleared`, `value`, `observe`, `cardText` and `scales`, and `progress`. What `plan.ts` would hold is at line 363: modules, growth systems, the risk resource, archetype tags `rail`, `air`, `street`, statuses, promises and forks for T5. |
| Three or more growth systems (L9) | Section 11, lines 188 to 206 | Three that multiply: draft and tier, board fittings, and access through hand growth and stacked looks. A fourth is the gifts. Three routes: Rail (scaler Long Grind, reads Wax), Air (Coping Drop, reads half turns), Street (Wall Transfer, reads distinct Tracks). |
| The risk module writes none of the defining module's state (L62) | Section 16, line 354; section 4, line 52; line 361 | `bargains` writes itself, player HP, Block, Energy, draw order and bonus, arrivals and the ending fact, and no member of `line`. Bills use `loseHp` at a later turn's start and touch no part of the line. T4's probe snapshots `line` around every risk member. |

The stage text's other parts are in these places:

- The scarce thing: line 5.
- The turn: line 7 and section 2 at line 9.
- The dark gods: line 40.
- The fifteen parties and the three bosses on their own turns: line 60.
- No safe place to wait: line 92.
- No soft lock: line 96.
- The counts, with the pool size (80 types) and the share floors: line 112.
- The example fight, *Boots on the Stair*: line 160.
- Hidden intent: line 208.
- The copy checks: line 212.
- The built things, what is made, and each spot's optional trick: line 274.
- The run layer and the zine's page, with `MapRules`: line 305.
- The research's T3 questions by id: line 369.
- The simulation: line 424.
- Names: line 531.
- Decided in its seat: line 541.
- Done, with every late note: line 557.
- Open: line 587.

## Its simulation, as it printed

- **Population:**
  - Fights: the 23 fights this seat's brief named from story section 7, one fight for each of the fifteen parties
    plus the six hard fights and the three bosses.
  - Seeds: 12 fixed seeds, 311 to 322, so 276 fights per player.
  - Players: random, greedy and searching (a beam of 8), plus a slow waiter.
  - Scaler arms: three routes, each run three ways, 276 fights each.
  - Run layer: 12 paired runs, one arm offered the gifts and one refusing all, 267 fights each. Average final deck
    is 30.33 cards.
- **Player check (LN315), on the searching player:**
  - Cards played: 2.98 to 3.22 a turn on every turn number.
  - Energy left unspent: at most 0.02 on any turn.
  - Affordable plain play left in hand: at most 1.1% of turns.
  - No stall at turn 3, so nothing was mended.
  - The drafter took 488 of 534 offers by output, fit and duplicate cost. The draft code holds no rarity.
- **Head to head, same 276 fights each:**

  | Player | Wins | Mean net Skin lost | Mean turns | Fights with a hit of 30 or more |
  |---|---|---|---|---|
  | Random | 213 | 33.03 | 5.99 | 0 |
  | Greedy | 272 | 9.69 | 4.33 | 3 |
  | Searching | 276 | 7.29 | 3.50 | 14 |
  | Slow | 241 | 29.19 | 8.13 | 9 |

  The searching player had a close alternative on 76.8% of turns. The draft calls the margin over greedy modest.
- **Scalers, read three ways** (mean largest surcharge per fight, with the max in brackets; alone / with partners /
  among filler). The last column is hits of 20 or more, with partners / among filler.

  | Route | Alone | With partners | Among filler | Hits of 20 or more |
  |---|---|---|---|---|
  | Rail · Long Grind | 0 | 4.46 (24) | 2.49 (24) | 29 / 22 |
  | Air · Coping Drop | 0 | 2.84 (27) | 0 | 7 / 0 |
  | Street · Wall Transfer | 0 | 0.53 (21) | 0 | 7 / 0 |

  The draft's own reading: Rail's filler reaches its partner peak, which it calls a leak. Street's access is poor
  (lines 468 and 590).
- **LN315's five readings** (lines 470 to 515):
  1. **720s and waivers.** In the offered arm, 3 of 12 runs landed a 720: 0 events in Act 1, 3 in Act 2 and 1 in
     Act 3. One Act 3 landing waived a Grip debt. In the refusing arm, two Act 2 runs landed one 720 each.
  2. **Who buys and what it wins.** All 12 offered runs bought, 44 gifts from 57 offers. Every pair won both ways.
     Net Skin lost per fight was 3.60 with gifts and 2.75 without. Fights with a hit of 30 or more: 39 with gifts,
     37 without.
  3. **What the gifts gave and what they cost.** 44 gifts gave 35 Energy, 23 draws, 284 Block, 53 Skin healed and 24
     cards ordered. 43 bills took 338 Skin.
  4. **Cruise and starter cards.** No starter card, even upgraded, feeds Wax, degrees or Tracks. Every online-route
     fight was won (Rail 108 fights, 10 one-turn clears; Air 78; Street 146), so the draft says the cruise question
     stays open.
  5. **Parties.** All fifteen parties changed at least one decision against a matched neutral foe. Four (the Teeming,
     the Owing, the Mummers, the Forewarned) changed a third of the turns or more. *Wanted* changed none. The bosses
     changed 24/66, 18/79 and 72/95 turns.
- **Safest slow line (LN180):** 241 of 276 won, 29.19 Skin lost, 8.13 turns. The searching player: 276 won, 7.29 Skin
  lost, 3.50 turns.
- **Soft-lock search (LN154):** all 276 planted-state fights ended, 273 of them won. No fight reached the 60-turn
  watchdog. The draft lists the repeated resets it met: eaten ground, holds, bite heals, bails and empty purses.
- This seat ran the sim again from the lane's root. Exit 0 in 5.6 s, and the output was byte-identical to
  `output.txt`.

## How it ran

- **Command:** `codex exec` (Codex CLI 0.177.1) on `gpt-6.2-sol` at reasoning effort `xhigh`. That model is the
  `worker` and `default` of the `codex` block in pstack's `models.json` on `main`.
- **Sandbox:** `workspace-write`, rooted at the lane, with no network. The seat's scratch folder was the one added
  root, and `YARD_SEAT_SCRATCH` and `TMPDIR` were set to its `work/` folder.
- **The run:** one thread, `01a27054-48b8-70c1-ab20-ded73489d206`, process 93947. It started at 16:55:01Z and ended
  on its own at 17:17:16Z with exit 0.
- **Finish markers:** the exit marker carries that pid. The stream holds that one thread and ends in one
  `turn.completed`.
- **Usage:** 46 shell commands; 4.33 M input tokens (4.16 M cached) and 63.6 k output. No follow-up turn was sent.
- **Warnings:** the user's Codex config printed two (`multi_agent` deprecated, hook trust bypass). This seat passed
  neither.
- **The brief as sent:** `brief.md` in the seat's scratch folder. It is the stage text with this round's rows
  applied, LN315's five readings and its player check, the 39 questions of research section 8.2 and the seven of 8.1
  that name T3, the 23 named fights, the blind rules and the one path to write. It gave no seat direction: no late
  note gives seats different starting points, and the seat briefs differ only in name.
- **Audit, from the stream** (`audit.py` and `audit.txt` in the scratch folder):
  - **Changes:** Codex wrote only its one path in the lane, by shell. Lane status with the mechanic folder excluded
    is empty, and a search for files changed since the launch shows only `docs/yard/only-skating/mechanic/draft-codex.md`.
  - **Blind kept:** no command opened or listed another draft or seat. Three commands were flagged, and none was a
    breach. Two are `git status` naming its own path or excluding the folder. The third matched the word "kill" in
    the draft's own text. In `run/` it read only `late-notes.md` (at the start, mid-way and before finishing),
    `run.json`, `asks.jsonl` and the T2 referee's report.
  - **Git and processes:** git use was read-only. There was no login, logout or `sr`, and no `/tmp`. No process was
    left.
  - **Names:** this seat ran `belongs.py check` on the draft again: exit 0, no output. The draft, the sim and its
    output hold no absolute path, hostname or account name.

## Late notes

The file was read at the start, at each append to the notes and before finishing. It held 23 rows through the run:
LN257 to LN274, LN281 to LN283, LN314 and LN315. LN315 arrived after this seat's brief was generated, and the codex
brief carries it word by word. The draft lists each row's disposition in its Done table (line 561).

## Asks filed

None. The asks the draft names are for T4 to file.

## Decided in this seat

| Choice | Alternative | Evidence | How to overrule |
|---|---|---|---|
| The sim's fights are 23 named from story section 7: one fight for each of the fifteen parties, the six hard fights and the three bosses. | Let the draft pick its own fights. | LN315 asks the drafts be compared over the same fights, and reading 5 needs every party. | Give the next round's codex brief another list. |
| Codex calls the Act 2 boss the Cook. | Use his story name. | LN282 renames him at T7. | Name him in the brief. |
| `gpt-6.2-sol` at `xhigh`. | `gpt-6.2-astra`, the `strongest`. | The operator's sheet maps astra to sol at xhigh under an Opus parent. Every earlier codex draft of the yard ran sol at xhigh. | Pass `-m` in `run.sh`. |

## Done

The brief was written and sent. The draft ran headless to its end on its own thread. This seat audited its record,
ran its sim again with the same output, and ran its names check again. Nothing was judged.

## Open, worst first

1. As the draft reports, the gods' power was measured on a sample that cannot show what it is worth. Both arms won
   12 of 12 runs, the offered arm lost more Skin, and only one waiver landed.
2. As the draft reports, Street's partners land its spike only 7 times in 276 fights, and Rail reaches its partner
   peak among random cards.
3. As the draft reports, several parties barely change the player's play. *Wanted* changes none, and the Sisters,
   the Licensed, the Huntsman and the Oathless change little.
4. As the draft reports, the core and client are unbuilt and unproved. That covers the lethal waiver, overlapping
   bills, offers at map visits, a second look across two windows and the always-legal apron. Its T4 asks are named
   but not filed.
5. As the draft reports, the sim stands in for the story's map. It leaves out follow-ups, spot payoffs, the statuses'
   readers and in-fight offers.
6. The draft is uncommitted until the integrator or the stage's end commits it. The sim stays in the seat's scratch
   folder.
