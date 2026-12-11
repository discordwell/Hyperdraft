# A check for one card far stronger than the rest

You asked on 2026-12-10: "do we not have a harness check that would detect for something like drive home that's just
much more powerful than the other abilities?"

**What the harness had.** A measure of scaling cards only: cards whose damage grows with a count. It ran from the pool
stage on, after you first play. And it let a card the starter deals off, because every deck carries it. Drive Home was
exactly that card, so nothing failed. The stages measured it at about two thirds of the strongest player's damage and
wrote it down as an open item.

**What it has now.** One check for every game, from the stage that sizes the fights (two stages before you first play)
to the end. It reads every card you can hold two ways:

- How much of the starter's damage each starter card deals, against how often you play it.
- How much health each card is worth beside the ordinary cards, played the way the game deals it.

A card fails when it does most of the work with nothing arranged. The failure names the card, its number, the next card,
and the fix in your words: make it need arranging, or raise two rivals to its height. Never a cap. A centrepiece that
needs its partners passes, however strong it is beside them.

**Is your question answered?** For your case, yes. Drive Home as you played it fails on every set of seeds: 58% of the
starter's damage for 28% of the effort. Your first game's pool passes. Not yet for every case:

- A reward card about as strong as Drive Home, one you pick up rather than start with, slips through.
- On the second game's next build the verdict depends on the seed.
- It does not see Raise the Fold, which the last mechanic referee called far ahead of everything else.

What it reads of each game today:

| Game | The check | What it sees |
|---|---|---|
| The second game as you played it | **fails Drive Home** | 58% of the starter's damage for 28% of the effort |
| The second game on the trunk (round 4) | **fails Drive Home** | about half the damage for a quarter of the effort |
| The second game as its next stage will see it (round 6, being built now) | turns with the seed | Cairn far ahead on one set of seeds, nothing on another; Drive Home just under the line with the lab's player, over it with a stronger one; the Fold reads as worth nothing |
| The first game | FIRSTGAME-ROW | FIRSTGAME-WHY |
| The third game | passes: nothing to read yet | still the template's five cards |

**The line, and how you move it.** You gave no number, so two are proposed:

- A starter card fails when its share of the damage is 18 points over its share of the effort.
- Any card fails when it adds at least 1.6 times what the next card adds, and at least a twentieth of your starting
  health a fight.

They live in `yard/harness/targets.ts` as `strength.work` and `strength.times`, and every stop page lists them. Say "fail
more" or "fail less", or give a number.

---

## For the maintainer

The builder's report is `yard/notes/harness-HQ-build.md`; the independent check, with every table and seed, is
`yard/notes/harness-HQ-check.md`. This unit's commits on `yard-hq`: the check (the builder's), then the checker's seven
fixes, each with a test.

### What each live game's next stages meet

The check gates T5, A3, A6 and F3. It is a band: a fail sends the stage round again, and at the round ceiling the gap is
listed on the stop page. It never blocks a merge.

| Game | Next stage that meets it | Today | Right? |
|---|---|---|---|
| delve | T5 round 8, after T4 round 4 (running; its gates passed at 21:38) | on the trunk's build: fails Drive Home, 51% of the damage for 26% of the effort, +24 to +25 points against a line of 18. On the lane's round 6 build: LANE-SHORT | the trunk's fail is right; on round 6 the verdict is noise on Cairn and blind to the Fold |
| beast | T5 round 1, after T4 round 1 (ready; its module in the harness lane, uncommitted) | passes, nothing to read (the template) | right today; when the pen lands its Fright as lost health, `untrusted` until the harness credits lost health to a card |
| four-dollars | none: finished | FIRST-SHORT | FIRST-RIGHT |

T5's job now writes the measure into the run folder, where the gate reads it, so the gate does not measure twice.

### What is not built

Worst first; the check report has the evidence for each.

1. A reward card about as strong as Drive Home passes: the slot reading sees health, and a plain guard is worth nearly as
   much. The reading to build next is the starter's-work reading for each reward card (the starter with the card added).
2. The lab's player is too weak for the second game's round 6: the verdict turns with the seed and the width, and the
   Fold reads as worth nothing where whole runs put it far ahead (LN90).
3. Core's `loseHp` carries no source, so the balance read's crediting names a module's lost health Bleeding whatever
   card its event names: the third game's pen will read `untrusted`. HP's to build (core and `harness/stop/balance.ts`).
4. A module that names the wrong card in its event is invisible to the starter's work.
5. The work's noise test is a bound above zero, not above the line; its effort counts a card's name once a step.
6. Relics are not read; two equally broken reward cards hide each other; a full-health fight does not see a run's costs.
7. The routes check names its result by absolute path in verdicts (HP's; the same fix as here).

### After the merge, on the trunk, from `yard/`

Each is safe to run twice: the measure reads its cache, keyed by content and engine, and the check overwrites its verdict.
The measures write under `runs/<game>/jobs/hq-check/`, which git ignores and the disk plan prunes, so the live run folders
are not touched.

```sh
node_modules/.bin/vitest run packages/discover/test/strength.test.ts packages/discover/test/strength-seeds.test.ts packages/discover/test/strength-cache.test.ts
node_modules/.bin/vitest run --config harness/test/vitest.config.ts bold-far-stronger strength-run jobs
pnpm yard ledger check
pnpm discover:strength --game delve --workers 2 --out runs/delve/jobs/hq-check/delve/lab/strength.json
pnpm yard check --check bold.far-stronger --game delve --runs runs/delve/jobs/hq-check --workers 2
pnpm discover:strength --game beast --workers 2 --out runs/beast/jobs/hq-check/beast/lab/strength.json
pnpm yard check --check bold.far-stronger --game beast --runs runs/beast/jobs/hq-check --workers 2
pnpm discover:strength --game four-dollars --workers 2 --drafts 0 --out runs/four-dollars/jobs/hq-check/four-dollars/lab/strength.json
pnpm yard check --check bold.far-stronger --game four-dollars --runs runs/four-dollars/jobs/hq-check --workers 2
```

The first game's measure takes about 20 minutes on 2 slots; the second's and the third's about a minute. Then the suites: `node_modules/.bin/vitest run --config harness/test/vitest.config.ts`, `pnpm typecheck`, `pnpm game --workers 2`.
