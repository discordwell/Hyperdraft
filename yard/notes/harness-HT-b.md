# Harness unit HT, builder B: a boss that threatens, fights that end, cards read where they are meant to work

You said of the boss you played: "he basically pauses for two turns and then he doesn't do stuff", and that "he has
to do things to threaten you, the player." The harness read him as busy. It now reads each boss turn by what it cost
you, and it fails him on your own fight.

What the harness now catches, in every game, before you play:

- **A boss that never touches you.** Each boss turn counts only when it costs you health, Block you laid or a card,
  or when it would have cost you had you done nothing that turn. A raise or a board move counts only if it lands
  within two turns. Your own fight with Aldous Stowe, replayed from your saved run on the build you played: he did
  nothing for two turns. Then the household's blow fell on a wall you had laid on turn one, and you won the next turn
  at full health. The check now fails him: 1 of 1 turns after his set-up did nothing. The old reading counted the
  wall being struck and his strength rising as threats, so it passed him.
- **A fight nobody can finish.** If neither the strongest player nor one five times as wide can end a fight, the stage
  fails. The failure names the seed, the board and why the fight never ends. The fix is always in the rules: what
  repeats must cost more each time it repeats. A turn limit or a skip button is never allowed. A fight only the
  weaker player gets stuck in is listed as that player's fault.
- **A card that breaks the game once raised.** Each card is read again at every tier a run raises cards to by the
  second act, so a card that is ordinary as found and far too strong a tier up now fails. On your second game it now
  fails Temper: with the starter raised one tier, Temper adds three and a half times what the next best card adds.
- **A card judged in the wrong deck.** A card that draws or finds cards is judged again in a deck that has grown.
  It is called a dud only if it is weak in the bare starter and in the grown deck too.

What each reading reads on the three games today is in the table below, each with the guess I wrote before running
it.

---

## For the maintainer

Branch `yard-ht-b` (pushed). Builder A's commits are merged in as they landed (`f5cb24e5f`, `0f21202ab`, `9091b5579`
and their neighbours), so the checker sees what this branch was tested against. Notes:
`yard/notes/harness-HT-b.notes.md` (each theory before its run). Scratch: `yard-ht-scratch/b/` (the owner's build
`own/`, tools `tools/`, readings `read/`; the owner's stepped runs were removed, and `tools/owner-steps.ts` makes them
again for `tools/owner-boss.ts`).

### Built, item by item

| Item | What | Commits |
|---|---|---|
| 1. A boss threatens (LN74) | `content.boss-threatens` rebuilt on what each foe turn cost the player who was there. A turn is a threat when it took health, Block the player laid, or a card of his (a wall broken), or when it would have taken health or a card had he ended his turn at once. That is one forked step on the defining module's payload of a turn that does nothing (`bareTurn`). A set-up (a raise, someone brought in, a status, a card, a board move, standing defence worn by a hit it took whole) counts when a turn within `boss.due-within` (2, proposed) after it threatens. Health a status the foes gave takes between their turns is booked to them. People's own recorded fights are booked as they played them (`recordedBoards(..., { people: true })`) and judged apart. The two set-up turns and the first-turn kill stay as they were. A result booked by the old reading is stale (`reading: 2`). Plant `content.boss-walled` (the owner's fight). The fault names the cause: hits on old walls, raises that never land, moves a held piece stops. A4's text says it. | `bb914ceba`, `8e02fa5d6` (the harvest under the lock), `d2d9e45df` |
| 2. Every fight ends (gate) | `fights.every-fight-ends` (new row `B5.29-fights-end`) reads A's `FightEnds` at `runs/<game>/lab/fight-ends.json`. When the reading is missing or of other content, the gate makes it with `pnpm sim:ends`, and T5's job makes it too, through `harness/jobs/ends-chunk.ts`. It fails each fight neither player ends, one fault per fight, with the seed, the board and why. It lists A's "slow" fights as the game's and the player's stalls as the player's; `content.player-cause` lists the player's stalls too. The fix text and T5's and A2's texts say the mend is the rules (what repeats costs more each time), never a turn limit, a cap or a control that skips the fight. Earliest stage T5 (the first with whole runs of the acts' fights). It also gates A1, A3, A4, A6, A7, F1, F3, F4 and F6, the stages that change rules or content, plus F6, where every gate is read at one head. Plants: `fights.both-block` (a real fixture change: the cold open's foes only raise Block and the starter's cards only block; it fails as the game's in 6 of 6 dev runs) and `fights.only-wide-ends` (a reading, the control: listed, passed). | `8afefbc1d`, `f217a2d05` |
| 3. Strength at the tiers a run reaches (ask T5-strength-tier) | `pnpm discover:tiers` (`src/tiers.ts`, `bin/tiers.ts`, `src/tiers-report.ts`) reads every card a player can hold again, in the starter raised to each tier the strongest player's decks hold at act 2's boss, or every tier up to `Tuning.topTier` where no run reaches that boss. The card itself is at the tier and is read against the dead card on the strength measure's gauntlet, judged tier by tier with the strength measure's own `judgeContext`. `bold.far-stronger` fails a card that carries the raised starter, naming the tier and the card's reading at the starter's tier. The gate makes the reading, and T5's job does too (`tiersChunk`). The lab's slot may name a tier (A's `fightStart`, `9091b5579`). A regression test covers `buildKey`, which keyed a tiered deck with the deck as found, so a raised deck read cached fights. Plant `bold.far-stronger-tier`; a played test on the scaffold (a Heavy whose upgraded face hits 160 is ordinary as found and carries the deck a tier up). | `0143948f2`, `1d0ae70da` |
| 4. The census in the deck a card is meant for (HS not-built 7) | Each card that fails in the bare starter is read again in the deck the census's own table drafter grows through the run (it takes the offered card of the highest bare pay above zero), against a dead card in its place. Verdict "grown" passes (LN79). A dud's fault states both pays. | `ec266afb2` |
| 5. Rows waiting on a holder | LN73 by `bold.routes`, LN78 and LN80 by `content.dud-census`, LN89 by `content.player-cause`. Each of those checks now holds a game's rows (`gameRows`). LN76 by T1's brief line, observed in `balance.growth-pays`'s evidence. | `8e02fa5d6` |
| 6. Asks | beast T5-strength-out (`madeRuns`), delve T3-rides-by-damage and T4-routes-copies (routes.ts), delve T5-strength-tier (item 3), the five LN holders (item 5) | `7f9433cb5`, `d4be8ea5b` |

### Each ask, answered for every game (the checker files them: `pnpm yard ask --game <g> --answer <id> --by "harness HT" --how "<the sentence>"`)

The second game (`--game delve`):

- **T5-strength-tier**: `bold.far-stronger` reads every card again at each tier a run's growth gives by the second act (`pnpm discover:tiers`: the starter raised to the tier, the card at it, against the dead card), and fails a card that carries the raised starter as it fails the starter's scaler (`0143948f2`).
- **T3-rides-by-damage**: a deck rides an arranged route only when it holds a partner beyond the copies the starter deals, so a starter that deals the scaler and a partner no longer rides it by construction (`d4be8ea5b`).
- **T4-routes-copies**: the routes measure takes a partner again when its next copy's gain holds on fresh fights, so a scaler that counts copies of a kind reads with up to three of them (`d4be8ea5b`).
- **LN73-holder**: held by `bold.routes`, which now holds a game's rows: a build that left Drive Home's route the only one to reach the line fails it, and `bold.one-route` fails one route riding every winning deck (`8e02fa5d6`).
- **LN76-holder**: held by T1's brief line ("How the reference games make a growing deck worth more than a thin deck's consistency"), observed in `balance.growth-pays`'s evidence, which fails a game where no drafter beats taking none (`8e02fa5d6`).
- **LN78-holder**: held by `content.dud-census`: while Light the Room pays nothing for its place in the bare starter and in a grown deck it fails, with its cause measured (`8e02fa5d6`).
- **LN80-holder**: held by `content.dud-census`, which passes Struck Lode as feeding the run (LN81: its ore spent on raises, the deck no weaker); a change that took its ore away would fail it as a dud (`8e02fa5d6`).
- **LN89-holder**: held by `content.player-cause`, which reads the census's player against a search five times as wide: a player that does not lay the Cairn first is beaten on those turns and named the cause, and every census, growth and boss reading then reads untrusted (`8e02fa5d6`).
- **T5-census-smith**: not answered (not built): the census now reads a failing card in a deck its table drafter grows, but not a road on a population inside its range (worked edges capped); the tier measure reads the smith's cards with every edge worked, which is the other end of the range.
- **T3-routes-tier**: not answered (not built): the lab now deals a slot at its tier (A's `9091b5579`) and the strength measure reads at the tiers, but the routes measure's partner search does not yet search raises of the deck's own cards. The tier measure's even raise is no substitute there: with every card of the starter raised, a scaler that counts worked edges is fed for free and reads as starting by itself, not as an arranged road; the search must take "raise this card" as a partner.

The third game (`--game beast`):

- **T5-strength-out**: a measure the gate makes when it is missing or stale (the strength measure, the tiers, the census, growth, boss, player-cause and fight-ends readings) is made and read under the game's scratch beside its lanes when the check runs in a lane with no `--runs`, never in the lane's tree (`7f9433cb5`).

Asks of both games that are not this builder's: the words and screen asks (builder C's), the players' and the chassis's (builder A's: T3-wave-leaf, T5-first-morning, T5-relic-value, T5-search-order, T5-unknown-passed, T4-probe-held, T4-probe-dares).

### What the checker must merge

- **Builder A's commits** are merged into this branch as they landed (up to `6e7eaf167`); merge A's branch on top and
  take A's side in `packages/sim`, `packages/core`, `packages/discover/src/{lab,harvest,strength*}.ts`.
- **`package.json`**: one script, `"discover:tiers": "node packages/discover/bin/tiers.ts"`, beside A's `sim:ends`.
- **`harness/ledger/rows.json`**: one new row, `B5.29-fights-end` (held by `fights.every-fight-ends`), and the holders
  of LN73, LN76, LN78, LN80 and LN89 (each `pending` before). No other row was touched.
- **`harness/targets.ts`**: LIMIT `boss.due-within` (2, proposed); `boss.threatens`'s `what`, `line` and `note`.
- **The fight-ends make**: the gate and T5's job call `pnpm sim:ends` with the ladder's strongest rung's flags and
  `--hard --runs <census.runs> --workers N --out <file>` (A's bin takes no `--summary`, so T5's chunk runs
  `harness/jobs/ends-chunk.ts`, which writes the chunk's line). If A renames the script or its flags, `endsScript` and
  `endsArgv` in `harness/checks/fights/every-fight-ends.check.ts` follow it.
- **`packages/discover/src/types.ts`**: `Slot` has an optional third member, the tier (A's `fightStart` reads it).
- **`harness/test/stage/game-lanes.test.ts`**: one test (a measure the gate makes stays outside a lane's tree).
- `pnpm typecheck` on this branch is red only in `games/delve/client` (the trunk's own) and in A's merged
  `packages/core/test/run/map-either.test.ts` (`Property 'stop' does not exist on type 'Action'`, line 29): A's file,
  left as it is.

### Not built

1. **The boss reading by a player as strong as the owner.** On the owner's own boards, the build's one-turn search
   meets Aldous Stowe's blow (he kills it in 2 of 6 fights), so his raise comes due and his idle share is 20%, under the
   line. The owner killed him before he struck. The check fails him only because it reads people's fights too. A
   reading by A's stronger player in `censusPlayers` (`packages/discover/bin/players.ts`) would read nearer the owner.
2. **Asks T3-routes-tier and T5-census-smith** (above).
3. **A deck raised as a run raised it.** The tier measure raises every card of the starter to the tier. A focused run
   raises a few cards higher and leaves the rest. The decks at act 2's boss decide only which tiers are read.
4. **A grown deck frozen at the first act's end.** The census's grown deck is the table drafter's through the whole
   run. Each route's deck is read only where a routes result is passed to the census (as before).
5. **`sim:growth` as a check** (HS not-built 3): still a command.
6. **The fight-ends and tier readings of the first game**: not read. Its reference rung's whole runs took about an
   hour for 24 (the boss reading's harvest), so `sim:ends` at the census's 200 runs costs hours there.
7. **A tier where every fight is won at full health shows no card**: the second game's tier 4 reads every card near
   zero. Reading the lab at a higher stress there would show it.

### What each reading reads today (read only; each theory written in the notes before its run)

The players: "t2" is the ladder's strongest rung each game names (the one-turn search; on the first game with its own
leaf), as the checks read it. The owner's build is 2e351b611 (content bcb6d3d98d2a7de2), replayed with its own engine
from scratch copies.

| Game | Reading | My theory before | What it read |
|---|---|---|---|
| First, the trunk | every boss and elite (the reference rung, 24 runs x 3, 513 fights, about 2.6 hours on a loaded machine) | Hale passes; the last boss fails far over the line | **Hale's Sluice Gate Nine passes (11%)**; act 1's bosses (2 to 9%) and elites (5 to 20%) pass. **Fail**: Ashworth's Mirrors, Graves's fight, 62% of 797 turns (his Block turns take nothing and would take nothing bare: "his Block and Guest hold a deck that cannot break him"); the Ashworth House, the last boss, 38 to 63% in the three of its ten forms the runs reached (0% in the lab, from the starter, whose deck cannot block his hits); the Athenaeum Choir 53%, Pour Night 33%, Benny's Envelope 31%, Every Death in Harrow 29%. Right on Hale and the last boss; the act 2 and 3 elites were not foreseen |
| First, the trunk | the dud census, the strongest player, 40 dev runs an arm (4,080 runs, 1.7 thread-hours) | not written before it ran (it was run to reach the three cards below) | the starter wins 0 of 40; a place costs +0.45 [+0.12, +0.78] fights a run; **no card fails**: Stack the Deck +0.15 [-0.11, +0.41], Follow the Trail +0.17 [-0.11, +0.46], Night Shift +0.28 [+0.01, +0.54] (HS read them +0.08, +0.06 and +0.05 at 100 runs: the margin is inside the noise either way), so the census reads none of them in a grown deck |
| First, the trunk | the three card-finding cards in the deck the census's table drafter grows (the table from that census; 40 runs an arm, 46 min) | each pays more there than in the bare starter | the grown deck wins 3 of 40 runs where the bare starter wins none. **Night Shift +1.39 [-0.99, +3.76] and Stack the Deck +1.41 [-0.62, +3.44]; Follow the Trail -0.99 [-2.46, +0.48]**, none beyond the noise. By the census's rule, on HS's 100-run bare reading (all three under the line) Night Shift and Stack the Deck pass as paying in a grown deck and Follow the Trail fails. Right for two, wrong for Follow the Trail |
| Second, the owner's build | Aldous Stowe as the owner played him (his runs r-23b58354 and r-dec59f9b; every state hash of the five runs matched) | idle | **fails**: 1 of 1 turns after the set-up did nothing (his walls took the household's hit whole; he won the next turn at 40 of 40) |
| Second, the owner's build | Aldous Stowe on the owner's boards, played 3 times each by t2 | most turns idle | **20%** (2 of 10), under the line: t2 is weaker than the owner, and Stowe's Great Blow (40) kills it in 2 of 6 fights, so the raise before it comes due. Wrong |
| Second, the owner's build | the rest on his boards (t2) | not written | Great Tor 10%, Ice Cave 11% pass; Sea Serpent 51%, Maren 77%, Two Cage-Tenders 89% fail: from turn 4 or 5, t2's walls take every hit whole for 10 to 25 turns and never break |
| Second, the trunk (T5 r10 content) | every boss and elite (24 runs x 3, 17 s) | Great Tor passes, Maren and the Serpent fail, the act-3 bosses fail in the lab | **all pass**: Ice Cave 1%, Great Tor 0%, Thing in the Lake 0%, the Mason 0%, the Shield-bearer 0% and the King 14% (the last three in the lab: no run reached them). Wrong: the trunk's bosses are others than the owner's build's, and their hits reach the player |
| Second, the trunk | each card at the tiers a run reaches (`discover:tiers`, 351 s; no run of 24 reached act 2's boss, so tiers 2 to 4) | Temper carries at 2 to 4 | **Temper fails at tier 2**: +25.5 a fight, 3.4 times Cairn (+7.5), bound 2.5, where at the starter's tier the trunk's strength measure reads it 2.2 under the median card. At tier 3, Temper +14.6 and Cairn +11.4 (none carries). At tier 4 every fight is won at full health and no card shows. Right at 2, wrong at 3 and 4 |
| Second, the trunk | whether every fight ends (`sim:ends`, 40 dev runs, 7 s) | every fight ends | **passes**: 263 fights, the ordinary ones over by turn 5 (far fence 12); none cannot end; the Great Tor runs 13 to 14 turns for both players in 6 fights, listed as slow. Right |
| Third, the trunk | every boss and elite (156 s) | pass, under 15% | **all pass**: the Counting Man 0%; A Thousand Eyes, the Hall Monitor, Side by Side 0% (in the lab). Right |
| Third, the trunk | whether every fight ends (`sim:ends`, 40 dev runs) | fails as the game's: Cell Nine's loop (S21) | **passes**: 290 fights, ordinary ones over by turn 3 (fence 10); none cannot end; six slow (the Barricade 12 and 19 turns, Cell Nine 19, the Hall Monitor 14, the Counting Man 12 and 13), listed. Wrong: S21 was found on the T5 r4 lane's content by a looker's walk, and 40 runs of the trunk's content do not meet a loop |
| Third, the trunk | each card a tier up (`discover:tiers`, 87 s) | no card carries | **passes**: the strongest, A Prize Nobody Asked For, adds +1.5 a fight against a median card's +1.0. Right |

### What each live game must change for its next stage (one sentence each)

- **The second game, T7 and its next gameplay stage**: nothing to use this work; its next stage that changes rules
  meets `fights.every-fight-ends` and `bold.far-stronger` at the tiers, which fails Temper at tier 2 (+25.5 a fight,
  3.4 times Cairn) and asks the stage to make what Temper lifts need arranging or raise two rivals to it, never to cap
  it or its tiers.
- **The third game, T7 and its next gameplay stage**: nothing to use this work; its seats' `yard check` in a lane now
  leaves the lane clean, and its next stage that changes rules meets `fights.every-fight-ends`, which would fail a
  fight like S21's Cell Nine (40 runs of the trunk's content meet none) and asks for a rule that makes what repeats
  cost more, never a control that ends the fight.
- **The first game**: nothing; its records do not move (its module has no growth past tier 1 that this reads
  differently, and no check here writes to its content or its text).

### The commands, from `yard/` on the trunk after the merge

- `node_modules/.bin/vitest run --config harness/test/vitest.config.ts --maxWorkers=2` (475 of 475 on this branch,
  one worker), `harness/brief/test` (90), `harness/checks/story/test` (50, 1 skipped), `harness/test/dryrun` (38),
  `harness/test/stage` (69).
- `node_modules/.bin/vitest run packages/discover/test/boss.test.ts packages/discover/test/census.test.ts packages/discover/test/tiers.test.ts packages/discover/test/routes.test.ts packages/discover/test/routes-seed.test.ts packages/discover/test/no-ids.test.ts`
- `pnpm yard ledger check` (ok on this branch).
- The answers, each with the sentence above: `pnpm yard ask --game delve --answer T5-strength-tier --by "harness HT"
  --how "..."`, and the same for delve's T3-rides-by-damage, T4-routes-copies, LN73-holder, LN76-holder, LN78-holder,
  LN80-holder, LN89-holder, and beast's T5-strength-out.
