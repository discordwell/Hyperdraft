# Harness unit HT, builder B: progress notes

Owns: `packages/discover` (not strength*.ts, lab.ts, harvest.ts), `harness/checks/{content,balance,bold,fights,players}`,
`harness/targets.ts`, `harness/jobs`, stage texts T1, T3, T5, A1, A2, A3, A4, A6, the ledger rows its checks hold.
Scratch: `yard-ht-scratch/b/` (outside every checkout).

## 2026-12-11

- Read harness-HS.md, harness-HS-check.md, harness-HS-b.md, BRIEF 5.24 and 5.29. HS's scratch (`yard-hs-scratch/`) is
  gone: the owner-board boss reading must be made again.

## Item 1: a boss threatens (LN74)

- Scratch `own/`: `yard/games/delve` and `yard/packages` at 2e351b611 (the build the owner played), node_modules linked
  to this branch's. The branch's core cannot replay his runs (3 of 5 refused at actions 400-500: the core moved);
  the build's own core replays all five with every state hash matching (`tools/owner-steps.ts`).
- **The owner's own Aldous Stowe fight** (run r-23b58354, fight 20; booked by the sim's AskBook from his own steps):
  t1 nothing, t2 nothing, t3 a Household's 30 taken whole by walls laid on his turn 1; won on turn 4 at 40 of 40
  health. That is "pauses for two turns and then he doesn't do stuff", exactly. HS's reading counted the walls'
  `walled` event as "a change on the board" and the raise of his strength as threats: the turn read busy.
- Data shape (before code): a foe turn keeps what it TOOK from the player who was there (health, Block he laid, his
  cards put out of play; health a status it gave takes before the next foe turn), what it would take BARE (had he
  ended his turn at once: health and cards; the core's `none` payload, one forked step), and what it SET UP (raised,
  arrived, status, card, board). A turn threatens when it took something or bare would have; a set-up turn counts when
  a turn within `boss.due-within` after it threatens (it came due); else it is idle. Standing defence that takes a hit
  whole takes nothing. Set aside: crediting a raise only to the raised foe's own hits (the sim books no foe by hit);
  a status's cost to the player's output (Weak); a bare reading of more than one turn.
- Theory before rebuilding: the owner's own fight reads 100% idle (1 of 1 turns after set-up); the strongest player
  on his boards reads most turns idle (walls hold the household; Stand in the Glare's raise never comes due because
  he dies first), so it fails; the trunk's bosses mostly pass (they hit every turn); a set-up-then-ramp pattern and a
  slow burn pass by construction.
- Built (bb914ceba). On the owner's build (2e351b611, `tools/owner-boss.ts`, the build's own engine and t2): Aldous
  Stowe as he played him 1 of 1 turns idle (fails); by t2 on his boards 2 of 10 (20%: t2 is weaker than he was, and
  Stowe's Great Blow kills it in 2 of 6 fights, so the raise before it comes due). Theory was wrong on the player side:
  I said "most turns idle"; it is 20%. The other bosses there: Great Tor 10%, Ice Cave 11% (pass); Sea Serpent 51%,
  Maren 77%, Two Cage-Tenders 89% by t2 (fail: after turn 4 or 5 every hit falls on walls t2 has built and never
  breaks one, for 10 to 25 turns; bare the walls still hold). Walls have health in delve (course/index.ts
  strikeWalls), so a wall struck is worn, not paid: it counts when it breaks or lets a hit through (`worn`).

### The trunk's games, theory before each reading (0b1c75329; scratch outputs, read only)

- delve: Great Tor passes (~10%); Maren and the Sea Serpent fail (40-70%: the same walls); the act-3 bosses, read in
  the lab at ten times the starter's health, fail (long fights behind walls). The player is held untrusted there.
- beast: hits land every turn (nerve), the bosses pass under 15%.
- four-dollars: Hale passes (he kills 42% of the expert's runs that reach him); the last boss (Graves; 0 to 8 health
  over 20 to 79 turns) fails far over the line, if any run or the lab reaches him.
- Read (bb914ceba, discover:boss, 24 confirm runs x 3, the ladder's strongest): delve trunk 17 s: Ice Cave 1%, Great
  Tor 0%, Thing in the Lake 0%, Mason (lab) 0%, Shield-bearer (lab) 0%, King (lab) 14%: all pass. My theory (Maren,
  Serpent fail) was of the owner's build: the trunk's delve has other bosses (Mason, King) and its hits land (health
  taken in most turns). Wrong. beast 156 s: Counting Man 0%, the three elites (lab) 0%: right.
  four-dollars: running (slow: the reference rung).

## Item 2: every fight ends (8afefbc1d)

- A pushed only types (`f5cb24e5f`, sim/src/fight-ends.ts), merged here. Gate `fights.every-fight-ends` (row
  B5.29-fights-end, new), plants `fights.both-block` (real fixture change; read when `readFightEnds` lands, test
  skipped until then) and `fights.only-wide-ends` (a reading: control, listed). The make: `pnpm sim:ends` script
  looked up in package.json (A's bin name not known); args `--game --<ladder strongest flags> --hard --runs 200
  --workers --out` (+ `--summary` in T5's job). Checker: align with A's bin.
- f217a2d05: A's readFightEnds merged (3c58b7768); the real plant `fights.both-block` fails as the game's (6 of 6 dev
  runs). A's fault "slow" listed as the game's. T5's job chunk via `harness/jobs/ends-chunk.ts` (A's bin takes no
  --summary). A's merged `sim/test/hub-on-reward.test.ts` fails typecheck (`StepResult.state`): A's, noted.

## Item 3: strength at tiers (0143948f2)

- The lab's slots carry an optional tier; `jobs.ts` starts lab fights through `tiered.ts fightAt` (lab.ts `fightStart`
  is A's and drops tiers: checker may fold fightAt into it). buildKey keyed tiered decks with untiered ones (bug, test).
- `pnpm discover:tiers`: each tier the strongest player's decks hold at act 2's boss (else up to topTier), the starter
  raised evenly to the tier, the card at the tier vs the dead card; judged by A's `judgeContext`. Raising
  `starterTier` was rejected: delve's module calls an edge "worked" only above the starter tier, so Temper would read
  no worked edges.

## Item 4: census in a grown deck (ec266afb2)

- Each card failing in the bare starter read again with the census's own table drafter (whole runs; table = bare pay);
  verdict "grown" passes. Set aside: freezing the deck at act 1's end; the routes' decks (already read where a routes
  result is passed).

## Item 5 and 6

- 8e02fa5d6: LN73 -> bold.routes, LN78 and LN80 -> content.dud-census, LN89 -> content.player-cause (gameRows on each);
  LN76 -> T1's brief line, observed in balance.growth-pays's evidence. The boss and tier harvests now hold one lock slot.
- 7f9433cb5: beast T5-strength-out (madeRuns: a gate's made measures go to the game's scratch in a lane).
- d4be8ea5b: delve T3-rides-by-damage (partner beyond the starter's copies), T4-routes-copies (a partner's next copy).
- Not built: T3-routes-tier (a partner search over raises; the tiered slots of item 3 are its base), T5-census-smith.

### Theories before the remaining readings (trunk games, scratch outputs)

- discover:tiers delve (starter tier 1, top 4): Temper carries the raised starter at tiers 2 to 4, failing far-stronger
  there, while it reads weak at the starter's tier (the ask's -1.7). beast (0 to 1) and four-dollars (0 to 1): no card
  carries at tier 1.
- sim:ends (40 runs each): beast fails as the game's (Cell Nine's loop, S21); delve ends (no stall reported on the
  trunk); four-dollars lists Graves as slow (20 to 79 turns), not as the game's that cannot end.
- READ discover:tiers delve (1 worker, 351 s, 6900 fights; no run of 24 reached act 2's boss, so tiers 2 to 4): Temper
  carries the starter raised to tier 2 (+25.5 a fight, 3.4 times Cairn's +7.5, bound 2.5): fails bold.far-stronger
  there. At tier 3 Temper +14.6 and Cairn +11.4 (no card carries); at tier 4 every fight is won at full health and no
  card shows (saturated). Theory (carries at 2 to 4): right at 2, wrong at 3 and 4.
- 09:30: four-dollars boss reading still harvesting its 24 reference runs on one thread (started 08:28, ~65 CPU
  minutes): the reference rung's whole runs of the first game take minutes each (it drafts and lives to act 3), where
  the census's bare-starter runs take about a second. beast sim:ends 40 runs running on one worker.
- Plan after: delve sim:ends 40 runs; four-dollars census at 40 runs an arm, strongest only (theory: of the three
  card-finding cards that failed by hundredths, two or three pay in the grown deck; ~40 min on two workers).
- READ sim:ends delve (t2 prior, Hard, dev 0-39, 1 worker, 7 s): 263 fights, fence 12 turns (median 5); 0 cannot end,
  6 slow (the Great Tor at 13 to 14 turns, both players), 0 the player's: the gate passes and lists the Tor. Theory
  (delve ends): right.
- READ sim:ends beast (t2 prior, Hard, dev 0-39, 1 worker): 290 fights, fence 10 (median 3); 0 cannot end, 6 slow
  (the Barricade 12 and 19 turns, Cell Nine 19, the Hall Monitor 14, the Counting Man 12 and 13), 0 the player's:
  passes, lists them. Theory (fails as the game's, Cell Nine's loop): wrong on the trunk's content at 40 dev runs; S21
  was found on the T5 r4 lane's content (run seed 1001515, a looker's walk). Dev index 1515 read alone: 8 fights,
  the Counting Man slow at 7 turns.
- READ discover:tiers beast (0 to 1, 1 worker, 87 s, 3300 fights): no card carries the starter raised to tier 1 (the
  strongest, A Prize Nobody Asked For, +1.5 against a median +1.0). Theory: right.
- Text digest sample (packages/sim/test/text-digest.test.ts) at 241be20ba's parent with A's merges: 2 of 2.
- READ discover:boss four-dollars (the reference rung, 24 confirm runs x 3, 513 fights, 9509 s wall: the reference
  rung's whole runs and the lab's long fights; the harvest ran outside the lock on the code before 8e02fa5d6):
  Hale's Sluice Gate Nine (act 2 boss) 11%: passes. Act 1 bosses 2 to 9%, elites 5 to 20%: pass. Fail: Ashworth's
  Mirrors (Graves, act 3 elite) 62% of 797 turns ("nothing" 490: his Block turns take nothing and would take nothing
  bare); the Athenaeum Choir 53%, Pour Night 33%, Benny's Envelope 31%, Every Death in Harrow 29%; the Ashworth House
  (the last boss) 38 to 63% in the three of its ten variants runs reached (the rest, read in the lab from the starter
  at ten times its health, 0%: there its hits land on a deck that cannot block them). Theory (Hale passes, the last
  boss fails far over the line): right; the elites of acts 2 and 3 failing was not foreseen.
- READ discover:census four-dollars (strongest only, 40 dev runs an arm, 1 worker, 4080 runs, 1.72 thread-hours):
  the starter wins 0 of 40; a place costs +0.45 [+0.12, +0.78] fights a run; **no card fails at 40 runs**: Stack the
  Deck +0.15 [-0.11, +0.41], Follow the Trail +0.17 [-0.11, +0.46], Night Shift +0.28 [+0.01, +0.54] (HS read them
  +0.08, +0.06, +0.05 at 100). So the census read none in a grown deck.
- Theory before reading the three in the grown deck directly (tools/fd-grown.ts: the census's table from this
  result, 40 runs an arm): each pays more in the grown deck than in the bare starter (more to find there).
- READ the three in the grown deck (tools/fd-grown.ts, the table from the 40-run census: every card pays above zero
  there, so the drafter takes the best offered card each time; 40 dev runs an arm, 2 workers, 46 min): the grown dead
  arm wins 3 of 40 (the bare starter 0). Night Shift +1.39 [-0.99, +3.76], Stack the Deck +1.41 [-0.62, +3.44],
  Follow the Trail -0.99 [-2.46, +0.48]. Theory (each pays more grown than bare): right for Night Shift and Stack
  the Deck by their means, wrong for Follow the Trail; none beyond the noise. By the census's rule, at HS's 100-run
  bare reading (all three under the line), Night Shift and Stack the Deck would pass as "grown" and Follow the Trail
  would fail.
