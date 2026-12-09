# T3 r2 p0 referee: notes

- Started. Lane: yard-trunk-lanes/gameplay (head ba18543e; the revise's work is uncommitted there). I write only this file and results/T3/r2/p0/referee.md. No code changed.
- Late notes read at start: LN1 to LN22, 22 rows (the brief lists LN1 to LN20; LN21 and LN22 came after it was generated).
- Read so far: the brief, worker.md, late-notes, the revise's report and notes, round 1's referee report and notes (my probe scripts are there), verdicts/T3.json (round 1 judged failed: contract not built; findings 1 to 3; the first minute; the row's lost growth), asks.jsonl (no open ask addressed to gameplay).
- Next: the lane's synthesis.md whole (1481 lines), sim.ts where round 2's rules are, results-r2.json, example.txt, --selfcheck, graph.ts's gate, rows.
- Read the lane's synthesis.md whole (round 2: 19 sections, "What round 2 changed", "The other way: Dusk", 6.4's eight signatures, 13.1 to 13.11, 23 promises, 16 breaks, 10 forks), the revise's report and notes.
- CHECKED, holds: `sim.ts --trace 7 --deck starter+temper --seed 7` prints example.txt byte for byte; `--r1 --trace 7 --deck starter+temper --seed 5` prints example-r1.txt byte for byte; example-r1.txt and results-r1.json are HEAD's example.txt and results.json unchanged. Section 9's table agrees with the trace at every number. `--selfcheck` holds (exit 0); with `--set leafR2=false` it reports the leaf fault, with `--set cap=99` the course of nine (exit 1).
- CHECKED against results-r2.json, all agree: 13.2 (1.4%, 2.8%, 2.7%, 3.0%; stricter 30.4%, 28.3%, 37.1%; never-dig 0.0%, 5.5%), 13.3 arms and the decided bill row, 13.4 the Fell's nine rows and carry, 13.5 every cell, 13.8 kit, limits, props.
- Seen in the numbers, for the report:
  - Light (13.5, search, strike): the starter loses 9.8 a several-foe fight; with the Lampstone never laid 7.3; with a Brace in the Lampstone's place 7.0. So the starter's Lampstone costs health when laid and a Brace in its slot is better. One-foe fights: laid 5%, dead in hand. The share it is laid at (15.8%) moves with a price handed to the leaf (darkPrice: 8% without).
  - Bill: Struck Lode's "silent" control keeps its ore heard, so its +0.0 in the decided row compares the rule with itself. F1's own measure (with the spike less with a Pick) is negative in 10 of 12 cells: a deck with its spike loses LESS to arrivals than without. Against the silent control: +0.0 to +3.4 health an act, beside a lift of 10 to 90 points of acts cleared.
  - Dig: inside the Fell every step of digging costs acts (86.3% never, 78.8% at 44% of the ore, 41.3% at 76%, 31.3% at 94%); the pay is in the Salt by arithmetic (the Salt's deck with nothing forged clears 8.8%). 13.4's own single-fight rows: the dig costs 3.8 health a fight, 1.3 of it noise: 2.7 says "the dig's price is its noise, not the hits it gave up".
  - First minute: the count fell on a wall that keeps its block (a flat wall is "something built"). Stricter count 30.4% / 28.3% is above round 1's 18.9% / 16.3%. The Fell's order share against the worst order fell 56.7% to 47.3% (not like for like: leaf changed).
  - The first-hand rule holds up to two built things and a spike is a built thing: a deck with two or fewer opens every fight with its spike in hand.
- yard-x4 worktree holds packages/core/src/mechanic.ts (X4 in progress); neither the trunk nor the gameplay lane has it yet.
- Late notes re-read at this append: LN1 to LN22, 22 rows, unchanged.
- X4 as built (yard-x4 worktree, branch yard-x4, head ce2bccf6; docs/yard/harness/X4-contract.md there): answers the eight of T3-contract under other names (beforeBlock for playerHit; endTurn.search seeds/grow and problem for plans/accepts; draw; run.init/run.close; no engine path for a told arrival, the module keeps the list; intentHidden; CardInstance.tier for level; order fixed by role). NOT built, by its own notes: module actions between fights (the forge spending ore: promise 23's `hub`), a count of a card's tier for core's operations (6.4's seventh), and A.2's won, progress, features, frameTags (6.1's rows; promise 16 and one deliberate break name `mechanic:check` reading progress). It moves plan.ts to bible/plan.ts, written by T4 (T3-plan-path). Not on the trunk or in the gameplay lane at my read.
- Names: Dazzle, Burst the Vein, Ravenous, shy/shies, lies flat, strikes unseen, the first hand, hone: grepped in the "Belongs to one game" list: none on it ("burst" is in the list's own generic words for a creature; "darkness that attacks, by our own rule" is its generic for Don't Starve's row). Story: "whetstone" is gone from the story's three places; the one left is the note saying why not.
- L117 against 2.10: 2.10 says an arrival "shows its intent at once (L117)"; on the Fell it comes in behind the front, unlit, so its intent is unread (example turn 4: "Starving Wolf (just in): ? (unread)"). It still does not act the turn it comes in.
- MY PROBE (scratchpad t3r2ref/probe3.ts on a scratch copy of sim.ts with CFG, under, R1, DEFS exported; one slot of the worker lock, waited about three minutes for it; the leaf player; the Fell's 7 fights; starter x 25 dev seeds, four decks x 13). It reproduces the revise's numbers exactly (round 1 18.9% / 16.3% on 777 and 1,661 turns; round 2 1.4% / 2.8% and stricter 30.4% / 28.3% on 1,112 and 1,866 turns). New:
  - a count that leaves out what stands and does not change a row (walls, lampstones): round 1 43.0% / 35.5%; round 2 67.3% / 57.0%.
  - free blocks at a turn's start, mean: round 1 3.57 / 3.30; round 2 2.81 / 2.84. Turns on three free blocks or fewer: 32.8% / 41.8% then 81.7% / 75.6%. On two or fewer: 6.6% / 19.0% then 30.3% / 30.9%.
  - first turns that lay the wall and the lampstone both: 8.6% / 6.9%.
  - the leaf player (the digger): won 100% then 83.4% (starter), 100% then 90.7% (decks); health lost a fight 9.5 then 22.5, 10.0 then 19.2.
- I started `--mode kit:12` to rerun one table; it waited five minutes for a slot (8 of 8 held by other runs) and I stopped it to give the probe its place. Not rerun.
- Running: `--r1 --set leafR2=true --mode starter:25` (round 1's rules under round 2's leaf, the searching player) for the order probe like for like.
- Late notes re-read at this append: LN1 to LN22, 22 rows, unchanged.
- LIKE FOR LIKE (the revise's own mode, run by me: `sim.ts --r1 --set leafR2=true --mode starter:25`, one slot, 23 s once it had the slot; beside results-r2.json's `starter`): the bare starter, the Fell's 7 fights x 25 dev seeds, the searching player, the same mended leaf.
  - order of the chosen cards beats the worst order by 5 health: round 1's rules 66.1%, round 2's 42.6% (results-r1.json with round 1's leaf: 65.2%, so the leaf is not the cause).
  - ...beats an order taken at random by that much: 44.8% then 24.5%.
  - a player who values each card alone lays another set: 87.0% then 75.2%; and that set is worse by that much: 49.6% then 16.7%.
  - the count as written: 23.7% then 2.7%. Won 100% then 89.1%; health lost a fight 9.4 then 18.8; turns 871 then 1,120.
  So on the starter the named count fell by nine tenths while each measure of whether order and position matter fell by about half or more. Cause read from my probe: four turns in five are laid on three free blocks or fewer (mean 2.81 free against 3.57). Round 1's own 13.9 found the same of a three-block Fell (31.1% against 51.1%).
- Story 5.3, the Fell's house line: "Keep a light by you. Past it, you can't see what's coming." The simulation's starter loses health by laying its light (9.8 against 7.3 never laid, 7.0 with a Brace in its place).
- Verdicts settled. No owner row contradicted. Partly: LN2 on the Fell, P1, LN14 (5), LN19 (same fights), L123, the gate's first part. Findings: 1 the first minute moved on a flat wall while order fell (7); 2 light on the Fell does not pay (6); 3 a spike's bill small, Lode's control not silent (5); 4 section 6 against X4 as built (4); 5 words (2).
- Late notes re-read at this append: LN1 to LN22, 22 rows, unchanged.
- The probe, so a fixer can run it again. Make the copy first: the lane's `docs/yard/delve/mechanic/synthesis/sim.ts` with its two `../../../../../yard/packages/` imports made absolute and one line appended, `export { CFG, under, R1, DEFS };`, saved as `simcopy.ts` beside the probe. Run from the lane's `yard/`. `<L>` is the lane's root.

```ts
// Referee's throwaway probe (T3 r2 p0). Plays a scratch copy of the revise's sim (simcopy.ts: the lane's sim.ts with
// absolute imports and CFG, under, R1, DEFS exported). Writes nothing in the lane; prints JSON.
// The Fell's seven fights, the leaf player: the bare starter x 25 dev seeds, the Fell's four decks x 13 dev seeds,
// under round 1's rules (the R1 preset) and round 2's (the defaults).
import { withSlots } from "<L>/yard/packages/lock/src/index.ts";
import { seedsOf } from "<L>/yard/packages/sim/src/seeds.ts";
import { FIGHTS, ARCHETYPES, playFight, makeLeafPlayer, Rng, under, R1, DEFS } from "./simcopy.ts";

type Tally = { turns: number; free: number; free2: number; free3: number; plain: number; strict: number; passive: number; both1: number; first: number; fights: number; won: number; hpLost: number };
const tally = (): Tally => ({ turns: 0, free: 0, free2: 0, free3: 0, plain: 0, strict: 0, passive: 0, both1: 0, first: 0, fights: 0, won: 0, hpLost: 0 });
const PASSIVE = new Set(["wall", "lamp"]);

function probed(t: Tally) {
  const inner = makeLeafPlayer(false);
  return (s: any, rng: any) => {
    const lays = inner(s, rng);
    t.turns++;
    const free = s.built.filter((b: any, i: number) => b === null && !s.frozen[i]).length;
    t.free += free;
    if (free <= 2) t.free2++;
    if (free <= 3) t.free3++;
    const laid = lays.map((l: any) => ({ id: s.hand[l.h].id as string, end: l.b + (DEFS as any)[s.hand[l.h].id].width - 1 }));
    const builds = laid.some((x: any) => (DEFS as any)[x.id].built);
    const faceDig = s.seamOre > 0 && laid.some((x: any) => (DEFS as any)[x.id].digs > 0 && x.end === s.len - 1);
    const rime = s.frozen.some(Boolean);
    const any = s.built.some((b: any) => b !== null);
    const anyNotFlat = s.built.some((b: any) => b !== null && !(b.card.id === "wall" && b.health <= 0));
    const anyActive = s.built.some((b: any) => b !== null && !PASSIVE.has(b.card.id));
    if (!any && !rime && !builds && !faceDig) t.plain++;
    if (!anyNotFlat && !rime && !builds && !faceDig) t.strict++;
    if (!anyActive && !rime && !builds && !faceDig) t.passive++;
    if (s.turn === 1) {
      t.first++;
      if (laid.some((x: any) => x.id === "wall") && laid.some((x: any) => x.id === "lamp")) t.both1++;
    }
    return lays;
  };
}
const pct = (a: number, b: number) => Math.round((1000 * a) / Math.max(1, b)) / 10;
const show = (t: Tally) => ({
  fights: t.fights, turns: t.turns, won: pct(t.won, t.fights), hpLost: Math.round((10 * t.hpLost) / Math.max(1, t.fights)) / 10,
  plain: pct(t.plain, t.turns), strictFlatNotCounted: pct(t.strict, t.turns), wallsAndLampsNotCounted: pct(t.passive, t.turns),
  meanFreeBlocks: Math.round((100 * t.free) / Math.max(1, t.turns)) / 100, turnsOnTwoFreeOrFewer: pct(t.free2, t.turns), turnsOnThreeFreeOrFewer: pct(t.free3, t.turns),
  firstTurnsWithWallAndLampBoth: pct(t.both1, t.first),
});

await withSlots(1, async () => {
  const out: any = {};
  const fell = FIGHTS.filter((f) => f.place === "fell");
  for (const [name, change] of [["round 1", R1], ["round 2", {}]] as const) {
    under(change as any, () => {
      const st = tally();
      for (const seed of seedsOf("dev", 25)) for (const f of fell) {
        const r = playFight(f, "starter", seed, probed(st), new Rng(seed ^ (f.n * 977)));
        st.fights++; if (r.won) st.won++; st.hpLost += r.hpLost;
      }
      const dk = tally();
      for (const seed of seedsOf("dev", 13)) for (const f of fell) for (const a of ARCHETYPES) {
        const r = playFight(f, a, seed, probed(dk), new Rng(seed ^ (f.n * 977)));
        dk.fights++; if (r.won) dk.won++; dk.hpLost += r.hpLost;
      }
      out[name] = { "the bare starter": show(st), "the Fell's four decks": show(dk) };
    });
  }
  console.log(JSON.stringify(out, null, 1));
}, { what: "delve T3 r2 referee probe" });
```

- REPORT WRITTEN: results/T3/r2/p0/referee.md. No row contradicted; six partly; ten readings; five findings (worst 7: the first minute moved on a flat wall while the order measures fell). Nothing in the lane was changed by me.
- Late notes re-read before finishing: LN1 to LN22, 22 rows, unchanged.
- DONE.
