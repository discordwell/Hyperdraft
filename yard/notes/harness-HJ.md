# Harness unit HJ: scaling that is arranged, and fights that ask

The owner, after five runs of the second game's slice on Hard (BRIEF 5.24): a player should break the game a little,
in more than one way, and each way has to be arranged; "you don't want something where it's just 'use it by itself' or
like the card that gets more powerful when you just place it at the end". And: the last boss sits and does nothing, the
first turn hits a hand with no defence, and a harder fight gives nothing for being harder. The harness had proved a
bold pool by "the starter plus one card clears the growth line", which rewards the card that needs nothing. HJ makes the
harness ask for what he asked, in every game. It names no game; the first and second games are where it is proved.

Branch `yard-hj` (builder A's scaling measure; builder B's fight checks, merged from `yard-hj-b`; the checker's merge
and fixes; the trunk at `12e746944` merged). Builders' reports: `harness-HJ-a.md`, `harness-HJ-b.md`. The check:
`harness-HJ-check.md`.

## What now exists

### What a pool must give: routes

| What | Where | How to run it |
|---|---|---|
| The scaling measure: scalers read from content as data, each read alone, with partners it finds, and among filler; verdicts self-starting, strong, arranged, rides, dead; what arranging costs; routes merged; each route's share of the strongest player's wins | `packages/discover/src/scalers.ts`, `routes.ts`, `routes-report.ts`, `bin/routes.ts` | `pnpm discover:routes --game <id>` writes `<runs>/<id>/lab/routes.json` and `.md`; `--scales <module>#<export>` stands in for a module that states nothing yet |
| `Mechanic.scales(game, card)`: what a module's card grows with, in the module's words | `packages/core/src/mechanic.ts`; `docs/yard/harness/X4-contract.md`, "What HJ added" | read by the measure |
| `mechanic.scales`, gate at T4: a module whose game's cards carry its data states `scales` for each, as words | `harness/checks/mechanic/scales.check.ts`; plant `mechanic.scales-unstated` | `pnpm yard check --check mechanic.scales --game <id>` |
| `bold.spike-proved`, band at A3 and A6: no scaler clears the growth line alone or among filler | `harness/checks/bold/spike-proved.check.ts`; plant `bold.self-starting-scaler` | reads the measure's file |
| `bold.routes`, band at A3 and A6: at least `routes.count` (2) separate arranged routes clear the line | `harness/checks/bold/routes.check.ts`; plant `bold.two-routes-one` | the same |
| `bold.one-route`, band at A6 and F3: no route rides every win the measure read | `harness/checks/bold/one-route.check.ts`; plant `bold.one-route-wins` | the same |
| The line and its rows | `harness/targets.ts`: `routes.line` 2.5 (controls on the first game), `routes.count`, `routes.one-route`, advisory `routes.count-reference` and `routes.share-reference`, LIMITS `routes.*`; ledger row `B5.24-routes` (every game), L124 bound to `bold.spike-proved` | `yard ledger check` |

### What a fight must give

| What | Where | How to run it |
|---|---|---|
| What a fight asks of the player, turn by turn, and what it pays, as data | `packages/sim/src/fight-asks.ts`, `fight-pay.ts` | `pnpm sim:asks --game <id>` |
| `fights.boss-acts`, gate at A4, F1, F3: a boss or elite whose foe turns ask nothing more than `fights.quiet-line` (45%) of the time under random play fails | `harness/checks/fights/boss-acts.check.ts`; plant `fights.idle-boss` | `pnpm yard check --check fights.boss-acts --game <id>`; a game the shell draws reads people's recorded runs too (`YARD_HUMAN_RUNS=<folder>`) |
| `fights.first-turn`, advisory at A4, A6, F1, F3: fights where a quarter of opening hands hold no answer and lose a tenth of the hero's health | `harness/checks/fights/first-turn.check.ts`; plant `fights.first-turn-bare` | the same |
| `fights.harder-pays`, gate at A4, F1: an elite out-pays every plain fight of its act in what a player sees | `harness/checks/fights/harder-pays.check.ts`; plant `fights.elite-pays-plain` | the same |
| `screen.harder-way`, gate at T7, G2, G4, J1, F1, F6: the harder way is offered, marked, and its pay drawn; no page offers one way alone | `harness/checks/screen/harder-way.check.ts`; plant `screen.harder-way-unmarked` | after `pnpm gfx --game <id>` |
| Rows and lines | ledger `B5.24-boss-acts`, `-first-turn`, `-harder-pays`, `-harder-shown`; LIMITS `fights.*` | |

### The stage texts

T3 (draft, judge, synthesis) asks each archetype for a route the player arranges, ranks down one that asks nothing and
names a cap as never the answer; T5 names the weaker arm of a fork as the one that leaves a self-starting scaler or one
route winning every run; A3 and its seats run the measure on the joined pool and report each route; A6 reads the
routes bands; A7's breakers name a solved game by its route; A4 and G2 ask for a boss that acts, an answerable first
turn and a harder way that pays and is marked. Each is within its page and names no game (`harness/brief/test`).

## On the games as they stand

- **The second game** fails what the owner found, by play, by the measure and by the checks: Drive Home laid last
  carries every run (69 to 74% of the owner's damage in four runs of five; both wins); the measure finds 0 arranged
  routes and five self-starting scalers; Aldous Stowe is the idle boss (63% quiet under random play; 4 of 4 of his
  turns in the owner's play); Maren's first turn cannot be answered from any starter hand and a wall is missing from
  about 30% of hands at the Tor, the Ice Cave and the Bear; its elites pay nothing a player sees; its run page never
  offers the elite.
- **The first game** fails the routes bands as its 5.10 rule built it (ten self-starting spikes, one arranged route,
  Grit held in every win), and passes the fight checks.

## What each game's next stages must do

**The second game.**

1. Its lane writes the course's `scales` (`games/delve/mechanics/course/`): Drive Home reads the fires before it this
   Work; Burst the Vein the ore dug; Topple the health of the walls to its left (the measure's stand-in,
   `notes/harness-HJ-a/delve-scales.ts`, missed it); each spike the turns. `mechanic.scales` then passes.
2. The pool stage (A3) reworks the routes and runs the measure: Drive Home keeps its height and takes its count from
   something the player builds or chooses, not from any card laid before it; Temper and the other spikes read a count
   the player arranges rather than the Works that pass; at least two separate arranged routes clear the line. Read
   Drive Home at the tier the forge gives it, by hand, until the lab does (below): one forged copy is the owner's case.
3. The acts stage (A4): Stowe asks something most turns (his examples are directions: ranks called down to cut through,
   something with the sun); Maren's first turn gets an answer the starter can hold, or she opens without reach; the
   starter's first turns are answered more often than 70%; each elite pays something seen (a relic, a rare-only offer,
   more ore), and the run page offers, marks and pays it (`screen.harder-way`).
4. Its Act 3 is read on people's runs: point `YARD_HUMAN_RUNS` at the owner's runlogs, which are untracked in the
   session's worktree (`yard/playtests/runlogs`); its sim player takes no card and never reaches Act 3.

**The first game.** Nothing changes unless the owner asks: he called its Hard well tuned. If its pool stage runs again,
its spikes (Bad Temper, The Long Con, Airtight Case, Dead to Rights, Mean Drunk) each take a count the player arranges,
at full height, and Paper Trail's arranged route is joined by a second.

**The third game** (at T1): its mechanic drafts name routes with what each asks the player to arrange; its T4 module
states `scales` with the module.

## Not built

- **The run's growth.** The lab reads cards at the starter's tier, so a card the forge raises (the second game's one
  Drive Home) is read at its smallest. Reading each scaler at the tier a run reaches is the next measure.
- **Turn counters are over-read.** Fights stretched to nine turns at ten times the health let a counter that grows each
  Work grow; on Hard's own fights the second game's spikes cost a strong player runs (the trunk's balance read). The
  growth line prices neither noise nor short fights.
- **Shares by holding.** A deck rides a route when it holds one of its starting cards, so a starter-held scaler rides
  every deck and a large merged route nearly every one. A share by damage dealt would read what carried a win.
- **Foresight.** A route that needs setup over several turns is seen only as far as the lab's pilot plans.
- **`mechanic.scales` reads a statement's shape, not its truth**; a module that states too little passes it and the
  measure reads less.
- No harness job runs the measure (the A3 integrator does); relics are not partners; defensive scaling is not read;
  the first-turn probe reads one card, not two together; the second game has no careless player of its own.
- The owner's latest request, relayed with this run (the second game's figures in a block-world, voxel look), is the
  graphics side's, not this unit's.
