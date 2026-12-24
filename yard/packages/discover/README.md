# @yard/discover

A player that learns a game nobody explained to it, and reports what a strong
player would learn.

It is handed a `Game` (content plus rules) and the shipped strongest preset. It
knows the engine's schema: a deck, a card face, an operation, a fight, a legal
action. It knows no content. No card, relic, enemy, status, case, lead, flag or
person id or name appears in `src/` or `bin/`, comments included, and
`test/no-ids.test.ts` fails if one does.

## Run it

```
pnpm discover --game @yard/content-noir#noir --hard --budget full
pnpm discover --game @yard/content-noir#noir --hard --bill
pnpm discover --game ./path/to/game.ts#game --fights caseA,caseB --hp 40
pnpm discover:pass DIR
pnpm discover:plant --seeds 1,2,3
pnpm discover:look --game @yard/content-noir#noir --report DIR --uses cardA,cardB --shuffles 24
pnpm discover:render DIR
```

| Flag | Meaning |
|---|---|
| `--game module#export` | The game: a package this one resolves, or a file path. |
| `--hard`, `--act N` | Difficulty and the act the runs stop after. |
| `--budget small\|full`, `--set key=value` | The budget, and one number of it (`src/discover.ts`, `Budget`). |
| `--fights a,b --hp N` | Play these cases and no whole run (a game with no run layer). |
| `--stress K` | Every enemy's HP times K in the lab. |
| `--seeds 1,2` | The seeds of the pass. Default 1 and 2. A claim is a finding only when it holds at every seed; with one seed every claim prints "one run, not a finding". |
| `--second JSON\|none` | The second pilot that reads every held lab claim again (the rollout pilot by default). |
| `--bill` | Print the bill (each stage's arms, fights and thread-hours at fight costs measured here) and stop. A pass prints it first anyway. |
| `--gauntlet` | Print the fights each seed plays (every boss of the act and the cases where the reference's runs die most) and stop. |
| `--workers N` | Worker threads. Default 2. |
| `--out DIR` | Where `bill.md`, `pass.md`, `pass.json` and one `seed-N/` folder a seed (`report.md`, `report.json`, `cache.jsonl`, `stages/`) go. |
| `--deadline M` | After M minutes, skip the stages that can be given up (the best build read card by card, the pilot refit, the regret) and write the report from what there is. |
| `--no-cache` | Keep nothing on disk. |

A discovery on a real game is hours of fights. Three things make that workable
on a shared machine:

- **It resumes.** Every fight, recorded run and regret job is kept in
  `DIR/seed-N/cache.jsonl`, keyed by the game's content hash and everything that
  decides the result. A stopped run started again plays only what is missing,
  and a larger budget plays only what is new.
- **It can be read while it runs.** Each stage writes what it found to
  `DIR/seed-N/stages/NN-name.json` as it ends.
- **First things first.** The shell-level findings are confirmed before the
  search and the horizon is read right after it. `--set refit=0 --set regret=0`
  leaves the pilot study for a second pass from the same folder.

`pnpm discover:pass DIR` writes `pass.md` and `pass.json` again from the seed
folders a pass left in DIR (seeds run apart, or one stopped and resumed).

`pnpm discover:look` reads single claims of a finished report (a card's uses,
a card's value, an upgrade, a pair) on fresh shuffles, in the report's shell or
best build, as many as are asked for.

## What it does

| Stage | Method | Output |
|---|---|---|
| Reference runs | The preset plays whole runs, recorded. | The gauntlet (per tier, the cases that cost it most, at the HP it entered them), what a run can hold, its picks and card uses. |
| The shell | The start deck, or the reference's median build when the start deck loses half the gauntlet. | The deck each thing is first read in. |
| Card values | Each card in (2 copies in the shell), each card of the best build out, each other card into the best build. | A value in a weak deck and in a strong one. |
| Uses | Each card with one use switched off by a change to the content: never playable, no text on being spent, no marks when spent. | What each use is worth; the best use; cards the pilot loses by playing. |
| Upgrades | Each card's upgrade in the shell; one upgrade at a time on the best build; all of them. | Which upgrades matter. |
| Pairs | Every pair among a candidate set on a few fights, the most promising on all. Read by HP left and by damage a turn. | Pairs worth more than their two cards. |
| Relics | Each relic into the shell and into the best build. | Relic values. |
| Build search | An evolutionary search inside what a run can hold, then one confirmed step from the best build's card-by-card reading. | The strongest builds and what they are made of, by tags read from card data. |
| The pilot | Every number of the pilot's leaf doubled and halved on the best builds; a ladder of pilots. | A refit pilot when it wins on held-out fights; uses read again by it. |
| The horizon | Each mechanic (a tag) as a package in the shell, and a short build search, read again with every enemy's HP times 1.5. | What gains when fights are longer: the stand-in for the acts after. |
| Whole runs | Each kind of action between fights forced on (always, or instead of its sibling choices) or never, on the reference's seeds. The tool's line (its values, its pilot, its forced kinds) on fresh seeds. | What an upgrade, a heal, a shop visit and a harder fight are worth; what a run spent each way can hold; the gap. |
| Regret | Turn-start positions: the pilot's plan against a search with 4 times the beam and 16 times the nodes, each plan played to the end of the fight on re-drawn worlds. | HP a turn the pilot leaves, and what the better plans do differently. |

## How it knows

- **Unit.** HP left as a gauntlet fight ends. A lost fight counts minus 40% of
  max HP.
- **Paired.** Every build plays the same fights on the same shuffles. A
  difference is a mean of per-fight differences with its 95% interval.
- **Confirmed.** A flagged claim is measured again on shuffles the search never
  saw. It "holds" when that second interval is on the claim's side. A claim
  left open (mean on its side, interval across zero) gets twice the held-out
  fights, twice at most; the largest reading decides.
- **Outliers.** "Far more than its peers" is more than 3 robust standard
  deviations (from the median absolute deviation) from the other things of its
  kind, with its own interval clear of zero.
- **Saturation.** The outcome saturates: two cards that each save a fight
  cannot save it twice. Pairs are therefore also read by damage a turn.
- **As piloted.** Every lab number is "as this pilot plays it". The report
  names the pilot, measures its regret, and reads uses again when the pilot is
  refit.

## Proof on planted content

`@yard/content-plant` generates a game of 13 reward cards with three plants
(a pair that multiplies, a card whose spending beats its play, an upgrade worth
far more than the others) and three decoys (big printed numbers with a cost, a
weak text on being spent, an upgrade that changes nothing). Which card holds
which role, and the numbers, come from the seed.

`pnpm discover:plant` runs the tool on planted games and prints a verdict.
`test/plant.soak.test.ts` holds one seed. On seeds 1 to 6 the tool found all
three plants and called no decoy good (`yard/notes/discover.notes.md`).

## The second proof: a game the builder never saw

`@yard/content-probe` was written by the independent check (`yard/notes/discover-verify.md`). Its plants are of other
shapes: a pair by enabling (one card costs more energy than a turn gives and cannot be played without the other), a
card that pays only at three copies, a trap (the biggest printed hit, which makes its target hit harder for the rest
of the fight), and a day off that beats the reference's own mix. `pnpm discover:probe-truth` measures each plant
without the tool; `pnpm discover:probe` runs the tool and prints what its report says and read;
`test/probe.soak.test.ts` holds it.

| Plant | Fights given (13 runs) | Whole runs (5 runs) |
|---|---|---|
| The pair by enabling | found 13 of 13 | found 5 of 5 |
| The three-copy card | missed 13 of 13 | found 1 of 5 |
| The trap | never called good | never called good after the fix |
| The day off (a moderate effect) | not played | found 3 of 5 |

The three-copy card is the open miss: every card is read at two copies, and the search adds cards by that value.

## Layout

| File | Holds |
|---|---|
| `src/lab.ts`, `arms.ts` | A fight from a build; cached, paired arms; build edits. |
| `src/shape.ts` | Masks and stress as changes to the content. |
| `src/tags.ts` | What a card does, named by the engine's operation kinds. |
| `src/stages.ts` | Values, uses, upgrades, pairs, relics. |
| `src/search.ts` | The build search and its bounds. |
| `src/later.ts` | The horizon: mechanics and a build search under stress. |
| `src/pilot.ts` | The leaf refit and the pilot ladder. |
| `src/cache.ts` | Results kept on disk. |
| `src/harvest.ts`, `runs.ts` | Recorded and forced whole runs; the gauntlet, the bounds, the gap. |
| `src/regret.ts` | The regret judge. |
| `src/discover.ts`, `report.ts` | The loop and its report. |
| `src/plant.ts`, `probe.ts` | A report read against a planted game's answers, and against the probe game's. |
| `src/census.ts`, `census-read.ts` | Whole runs by arm, paired by seed: how one arm's run is dealt and played, which the growth, cause, routes and strength measures share. |
| `src/growth.ts` | Whether taking cards pays (`pnpm discover:growth`): four drafters, the next cards' cost, where the engine meets. |
| `src/breadth.ts` | The growth and player-cause measures breadth first on a budget: a first pass of every arm, then the arms not settled at their line widened, the result written after every pass, what a measure spent kept beside its cache (`--budget H`, `--no-budget`, `--first N`, `--estimate`). |
| `src/code-stamp.ts` | What a chunk of whole runs rests on of the code: the files its runs load, read without types or comments. |
| `src/boss.ts` | What each boss and elite does on its turns (`pnpm discover:boss`). |

## Limits

- Values are for the gauntlet's fights (elites and bosses of one act), not for
  ordinary fights or later acts. `--stress` and the whole-run "later value" are
  stand-ins for later acts.
- The search is bounded by what whole runs held (the 90th percentile of cards
  added, removed, upgraded and relics held), one set of bounds for each way of
  spending a run that was played. The runs are the reference player's, so a
  better drafter could reach builds outside every set.
- The best build is the best for the gauntlet's fights. An act whose fights
  can be outlasted returns a build that outlasts them. The horizon stage is the
  check on that, and it is a stand-in, not a later act.
- Pairs are tried among a candidate set (the best single cards and the best
  card of each tag), not all pairs, when the pool is large.
- The pilot is the engine's turn search. The refit moves its leaf's numbers; it
  does not change the leaf's form.
- A card kept in hand over turns is not a separate use: only play, spent text
  and marks are switched off.
