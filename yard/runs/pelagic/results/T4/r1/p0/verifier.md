# T4 r1 p0: verifier

Stage: the mechanic in text. Lane: `yard/pelagic/T4` at 1a939f8c4. I checked against the rule text (`docs/yard/pelagic/mechanic/synthesis.md`), the plan's 31 promises (`yard/games/pelagic/bible/plan.ts`) and the owner's rows in `run/late-notes.md`. I did not rely on the builders' summaries or on their tests. I changed no code in the lane and made no commits. Every break ran on a scratch copy, and I restored the copy after each one.

## What I ran

- **The stage gate in the lane** (`pnpm yard check --stage T4 --game pelagic`): all ten checks pass. content.board-ways examined 847, content.card-words 144, content.map-made 1500, engine.promise-examples 31, mechanic.contract 8, mechanic.scales 71, mechanic.scales-said 71, page.look-alike 72, research.entries-list 0, research.names-list 4133. A second copy gives the same ten passes.
- **The game's tests**: 473 pass across both vitest projects. The `game` project alone runs 449. The other 24 are in `yard/games/pelagic/test/foes.test.ts`, which uses `vi.mock` and so runs only in `game-isolated`. The integrator's count of 449 leaves those out.
- **101 deliberate breaks of the game's rules** (promises 1 to 31, plus cards and keepsakes). For each one I ran the full test suite of both projects. 84 were caught and 17 survived (every test passed with the break in place). One survivor is not a finding, so that leaves 16 untested rules (see below).
- **9 breaks of what the checks read.** scales-said, card-words and contract caught 7 of them. Two passed their check (C6 and C7, below).
- **A probe for LN2017**, written as a test in the copy.
- **The text game** (`node packages/protocol/bin/play.ts --game pelagic --seed 3`), dev seed only. I closed it after the run.

## Findings

### Rules a player meets

1. **Mussel Shell does nothing.** Its rule `mostHealth` is read only by `mechanics/fall/words.ts`, `value.ts`, `data.ts` and `content/terms.ts`. Core has no rule that raises Maren's most health from a keepsake. It is still in the keepsake pool (`content/keys.ts`), and value still prices it. A player can take it and get nothing. Worst 2.
2. **The shop does not lean, and promise 21's shop half holds only in a test.** `shopWeight` and `shopMissing` in `mechanics/fall/lean.ts` are called only by `test/lean.test.ts`, and core's shop calls neither. Promise 21 says "the shop always shows one card of a colour the deck lacks". In play nothing makes that true. engine.promise-examples still counts promise 21 as shown, because lean.test.ts names it. The file says the shelves belong to the trunk (LN2068a), and F12's `shop-lean` arm is just as dead. Worst 2.
3. **F7's `ink-line` arm is dead.** `tuning.mech.fall.inkLine` ("oneShot" or "lasting") is read by no module. The `inkLine` in `mechanics/ink/fight.ts` is a text line with the same name. So flipping F7 changes nothing. Worst 2.
4. **The deck foe (F1's other arm) is not the designed foe.** `rivalMana = (s) => s.bold` in `mechanics/fall/rival.ts`. It has no sources, and its plays come from the hunter's move patterns. A player who costs the hunter health each turn, bites each turn, or keeps an empty floor holds it at mana 0. It then plays only its smallest strike, Eat and Call. This tilts any F1 comparison. `as-built.md` marks it "differs", but a player sees a foe that does far less than the synthesis says. Worst 2.
5. **"This round, your followers" pumps miss a follower that joins later in the round (LN2017).** In the probe, Light Up ("Your followers get +1/+0 this round") is played, then a practised Rockfish joins ready. The Rockfish strikes at 2, its printed power, not 3. Out of the Cloud has the same shape. LN2017 is the owner's rule placed at T4: "An effect that says it marks everything also marks what arrives after it". Promise 31 covers only lasting rules, and the pumps are built as one-shot stamps. See the decision below. Worst 2.
6. **The text game's cards show no cost and no body.** A card in hand reads "Lanternfish: Shoal." Its cost shows only when it cannot be played ("[cannot play: N short]"). This confirms the integrator's open item 3. Worst 2.
7. **Words that mean two things (LN450).** "bite" means both food eaten and Maren's Bite. "rest" means both Rested and the Rest stop. "Glow" means both the colour and the Glowing floor. Worst 1.

### Rules no test holds (breaks that survived)

The game handles each of these correctly today. But a change that broke it would pass every test. Each one needs a test that plays the real path.

| Break | Rule left untested | Worst |
|---|---|---|
| P3d | Promise 3's "ten cards": `handCap` 12 passes. The test reads `economy.handCap`, so nothing states ten. | 1 |
| P6c | Promise 6's "a body swallowed by Gape leaves nothing". A guard Gape swallows still sinks. The test calls `followerDies("swallowed")` directly and never plays Gape in `block.ts`. | 1 |
| P9b | Promise 9's block rule, first step (a kin blocks what it kills and lives through): removing it passes. | 2 |
| P9d | Promise 9's block rule: a kin that blocks the smallest striker it can kill, not the biggest, passes. | 2 |
| P9c | A Dazzled kin still blocks. This leaves Dazzle untested at the block, along with Firefly Squid and every other card that dazzles. | 2 |
| P13d | Promise 13's "and carry Through": a Bold hunter's strikes without Through pass. | 2 |
| X1 | A Glow card played does not glow the floor. | 2 |
| X4 | Looks are not reset at the turn's start, so Pick Through's "this turn" reads an earlier turn. | 1 |
| X5 | At glow strikes land on an unlit floor (The Long Arms, an Act 2 elite). | 2 |
| X7 | Beckon pulls nobody (Dragonfish, Stoplight Loosejaw, Auntie Glim). | 2 |
| X13 | Glass Bottle feeds on every death, not only the first. | 1 |
| X17 | Hot Light vents for each follower, not each Shoal follower. | 1 |
| X18 | Curl Up practised: the follower does not eat when it lives. Promise 27's example says it covers this row of 11.6. | 1 |
| X20 | A Grabbed kin still acts (no `hesitate`). | 2 |
| X22 | No `shoalStrike` trigger fires: Lantern Shark's fry never joins, and Barreleye never draws. | 2 |
| X23 | Pyrosome vents with any one Shoal striker beside it, not two. | 1 |

P4b (the round lets a new follower strike) also survived, but it is no finding. Core refuses the payload at `problem` before the round runs, so the break changes nothing a player can do.

### The harness's checks

8. **engine.promise-examples counts a comment as a promise's example (C7).** I renamed the title of promise 11's only test in `test/turn.test.ts`, and the check still passed. It reads the whole text of each test file, and the section comment `// ---- promise 11: damage wears off` names the promise. The check's own `needs` says a test must name the promise "in its title". A promise whose test is deleted while the comment stays still counts as shown. Worst 1. This belongs to the harness.
9. **mechanic.contract cannot see grow's order (C6).** I made grow give orders only to followers after the last one named, which allows one order only. mechanic.contract still passed, and only `test/payload.test.ts` caught it. This is the known gap behind ask T4-grow-orders. Listed as open, not new.

The other check breaks were caught. C1 (plan's ink words changed) and C2 (scales states no count for a damage clause) failed scales-said; C2 also failed 6 tests, while mechanic.scales passed it. C3 (Pick Through at 64 words) failed card-words. C4 (value writes its state), C5 (ink writes the fall, L62), C8 (a face without pocket) and C9 (progress falls) failed mechanic.contract.

## Decisions

- **LN2017 against the "this round" pumps.** I report Light Up and Out of the Cloud as missing later joiners. Magic locks the affected set when the effect resolves (611.2c), but the owner's row is worded for every effect that "says it marks everything", and these cards say so. To overrule: the owner says the "this round" pumps lock at play.
- **P4b is no finding.** Core checks `problem` first, so the break is the same game from the player's seat. To overrule: show a path that reaches the round's step without `problem`.
- **P11c counts as caught.** The hunter healing every turn sent one test worker into a loop that never ended. I stopped that worker; the run recorded 22 failures first. To overrule: say a hang is not a catch, and I add a time limit to the test.

## Late notes

I read `run/late-notes.md` at the start, at each append to my notes, and before finishing. It held 85 rows (LN2001 to LN2085) each time, unchanged. The result lists each row as taken or not mine. Taken rows are the ones placed at T4 that I checked against the build, with the findings above. LN2019, LN2020 and LN2021 are not mine (The King Below, per LN2022). Rows placed at other stages are not mine either.

## Done

- Gate: all ten checks pass in the lane and in a copy.
- Tests: 473 pass across both projects.
- 101 rule breaks run: 84 caught, 17 survived, 16 of those findings.
- 9 check breaks run: 7 caught, 2 passed their check (C6 is a known gap, C7 is new).
- LN2017 probe run, text game played, and the dead rules confirmed by reading their callers.

## Open

- Findings 1 to 7 are for gameplay. Mussel Shell, the shop lean, the deck foe, F7 and the text game's card line are the ones a player meets.
- The 16 untested rules in the table need tests on the real path.
- Finding 8 (promise-examples reads comments) and ask T4-grow-orders (contract cannot read grow's order) are for the harness.
- The shop's shelves and the catch ranges wait on the trunk (LN2068).
- The builders say the boss keepsake is rolled from both bosses' keepsakes, and that practice on non-basic sources changes nothing (the integrator's open items 4 and 5). I did not verify either.
