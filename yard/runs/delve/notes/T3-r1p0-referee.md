# T3 r1 p0 referee: notes

- Started. Lane: yard-trunk-lanes/gameplay. I write only this file and results/T3/r1/p0/referee.md. No code changed.
- Late notes read at start: LN1 to LN19, 19 rows.
- Read: the brief, the synthesis's report and its notes. Next: the lane's docs/yard/delve/mechanic/synthesis.md whole, sim.ts, results.json, example.txt; the gate's words in graph.ts; the ledger's rows for the game; story synthesis section 13; judges.
- Read the lane's synthesis.md whole (19 sections), the report, the synthesis's notes, graph.ts's gate, rows.json (202 rows), BRIEF 5.10, DESIGN 5.5 and 6.1, design-generic A.2, research section 2 and the "Belongs to one game" list, story 5.3, 6, 7.4, 13.
- CHECKED, holds: example.txt reproduces byte for byte (`sim.ts --trace 7 --deck starter+temper --seed 5`); section 9's table agrees with the trace and with the rules by hand (every number). results.json's numbers agree with sections 13.2 to 13.6 (table, probes by place, spike arms on both pools, silent, chain, kit, fell). Three asks are in asks.jsonl, valid; none open to gameplay.
- Seen in sim.ts: "order is worth 5 health" = the chosen order against the WORST order of the same cards, in leaf units (10 units = 5 of Wren's health OR 10 of a foe's, about one slate Pick). The blocks-as-energy player values each card alone with order ignored, so it never lays a position card: its comparator is weaker than the reference game's player, who also orders cards. The shares are upper readings.
- MY PROBE (scratchpad probe.ts, reads sim.ts, writes nothing in the lane; one slot of the worker lock; the leaf player; 12 dev seeds, 20 fights x 4 decks; 66 s):
  - Turns with nothing standing, nothing built, no rime and no dig on the face (the turns a sequenced budget turn could stand in for): the Fell 16.5%, the Salt 5.9%, the Hall 7.0%; the bare starter on the Fell 18.9% (25 seeds). So LN2 holds in play on a fairer comparator.
  - What the dark costs a deck with no light (every foe lit for nothing against as decided; edge, mason, lode): the Fell's several-foe fights 1.0 to 1.5 health a fight (36 fights an arm, all won both ways); the Hall's fights 15 to 19: 6.1 to 9.1 health a fight (60 an arm), wins 98/100, 100/100, 78/85. A lampstone costs a block for the fight. On the Fell a light cannot earn its block at these numbers.
- Late notes re-read at this append: LN1 to LN19, 19 rows, unchanged.
- Sim against the rules, read in sim.ts: faithful where checked (one arrival a Work at the fight's level, due one or two turns after the tell; a win cancels told noise arrivals; only dug noise goes to the act's count). Gaps in the written rules the sim settles silently: a wall built on the last block (the face) in the example; Struck Lode's ore is added to oreDug (so Ring the Vein and progress count it) but not to the act's count; a wall fired twice mends in the Work it is built.
- MY PROBE 2 (scratchpad probe2.ts; 25 dev seeds; the leaf and the searching player; the Fell): the starter with a Lampstone added. Fights 1, 3, 5 (several foes): the Lampstone was laid in 0 of 75 fights by each player. All seven fights: 1 of 175 (leaf), 0 of 175 (search). Health lost: starter 9.5 / 8.1, +Pick 11.3 / 9.8, +Lampstone 11.3 / 10.0. On the Fell no player spends a block on a light.
- packages/core/src/mechanic.ts does not exist (X4). games/delve/bible/ holds story.ts only: no plan.ts. The game's brief.md names bible/plan.ts as T3's.
- Story synthesis still says whetstone at lines 671, 719, 803.
- Verdicts settled: no row contradicted. Partly: P1, LN19 (same fights), LN14 (4)(5), L123, gate part 1. Readings listed for the owner: the Fell's four blocks and no widening before Act 3; six drawn; position points right only; the ladder's last step no steeper in ratio than its first; a win cancels a ring's bill and rings are not carried; three caps in DESIGN 5.5's spelling; the base against two judges of three; walls hit by noise's arrivals read as the chassis's step.
- Late notes re-read at this append: LN1 to LN19, 19 rows, unchanged.
- The probes' scripts are below, so a fixer can run them again from yard/ in the lane (they import the lane's sim.ts by path; put the lane's root in L).

```ts
// probe.ts
// Referee's throwaway probe (T3 r1 p0). Reads the synthesis's sim; writes nothing; prints JSON.
import { withSlots } from "<L>/yard/packages/lock/src/index.ts";
import { seedsOf } from "<L>/yard/packages/sim/src/seeds.ts";
import { FIGHTS, ARCHETYPES, playFight, makeLeafPlayer, Rng } from "<L>/docs/yard/delve/mechanic/synthesis/sim.ts";

const STANDS = new Set(["wall", "lamp", "whet", "temper", "fold", "lightroom", "lode"]);
const DIGS = new Set(["pick", "mattock"]);
const W: Record<string, number> = { mattock: 2, sledge: 3 };
const POS = new Set(["swing", "grain", "chisel"]);
type Tally = { turns: number; standing: number; builds: number; faceDig: number; rime: number; plainLoose: number; plainStrict: number; plainWithPos: number };
const tally = (): Tally => ({ turns: 0, standing: 0, builds: 0, faceDig: 0, rime: 0, plainLoose: 0, plainStrict: 0, plainWithPos: 0 });

function probed(t: Tally) {
  const inner = makeLeafPlayer(false);
  return (s: any, rng: any) => {
    const lays = inner(s, rng);
    t.turns++;
    const standing = s.built.some((b: any) => b !== null);
    const rime = s.frozen.some(Boolean);
    const builds = lays.some((l: any) => STANDS.has(s.hand[l.h].id));
    const faceOpen = s.seamOre > 0;
    const faceDig = faceOpen && lays.some((l: any) => DIGS.has(s.hand[l.h].id) && l.b + (W[s.hand[l.h].id] ?? 1) - 1 === s.len - 1);
    const handDigs = s.hand.some((c: any) => DIGS.has(c.id));
    if (standing) t.standing++;
    if (rime) t.rime++;
    if (builds) t.builds++;
    if (faceDig) t.faceDig++;
    const loose = !standing && !rime && !builds && !faceDig;
    if (loose) t.plainLoose++;
    const strict = loose && !(faceOpen && handDigs);
    if (strict) t.plainStrict++;
    if (loose && lays.some((l: any) => POS.has(s.hand[l.h].id))) t.plainWithPos++;
    return lays;
  };
}
const share = (t: Tally) => Object.fromEntries(Object.entries(t).map(([k, v]) => [k, k === "turns" ? v : Math.round((1000 * v) / t.turns) / 10]));

await withSlots(1, async () => {
  const out: any = {};
  const seeds = seedsOf("dev", 12);
  // A. What share of turns holds something of the course that a sequenced budget turn lacks?
  const byPlace: Record<string, Tally> = { fell: tally(), salt: tally(), hall: tally() };
  for (const seed of seeds) for (const f of FIGHTS) for (const a of ARCHETYPES) {
    const t = byPlace[f.place]!;
    playFight(f, a, seed, probed(t), new Rng(seed ^ (f.n * 977)));
  }
  out.turnKinds = Object.fromEntries(Object.entries(byPlace).map(([k, v]) => [k, share(v)]));
  const st = tally();
  for (const seed of seedsOf("dev", 25)) for (const f of FIGHTS.filter((x) => x.place === "fell")) playFight(f, "starter", seed, probed(st), new Rng(seed ^ (f.n * 977)));
  out.turnKindsStarterFell = share(st);
  // B. What the dark costs a deck with no light: the same fights with every foe lit for nothing (the kit's colour).
  const dark: any = {};
  for (const place of ["fell", "hall"] as const) {
    const fights = FIGHTS.filter((f) => f.place === place && f.foes.length > (place === "fell" ? 1 : 0) && f.n !== 20);
    for (const a of ["edge", "mason", "lode"] as const) {
      const arm = (lit: boolean) => {
        let won = 0, lost = 0, n = 0;
        for (const seed of seeds) for (const f of fights) {
          const r = playFight(lit ? { ...f, kit: ["colour"] } as any : f, a, seed, makeLeafPlayer(false), new Rng(seed ^ (f.n * 977)));
          n++; if (r.won) won++; lost += r.hpLost;
        }
        return { fights: n, won: Math.round((1000 * won) / n) / 10, hpLost: Math.round((10 * lost) / n) / 10 };
      };
      dark[place + " " + a] = { dark: arm(false), litForNothing: arm(true) };
    }
  }
  out.dark = dark;
  console.log(JSON.stringify(out, null, 1));
}, { what: "delve T3 referee probe" });
```

```ts
// probe2.ts
// Referee's throwaway probe 2 (T3 r1 p0): does a Lampstone earn its block on the Fell? Writes nothing; prints JSON.
import { withSlots } from "<L>/yard/packages/lock/src/index.ts";
import { seedsOf } from "<L>/yard/packages/sim/src/seeds.ts";
import { FIGHTS, playFight, makeLeafPlayer, makeSearchPlayer, Rng } from "<L>/docs/yard/delve/mechanic/synthesis/sim.ts";
await withSlots(1, async () => {
  const seeds = seedsOf("dev", 25);
  const out: any = {};
  for (const [who, mk] of [["leaf", () => makeLeafPlayer(false)], ["search", () => makeSearchPlayer(false)]] as const) {
    for (const set of [[1, 3, 5], [1, 2, 3, 4, 5, 6, 7]]) {
      const fights = FIGHTS.filter((f) => set.includes(f.n));
      for (const deck of ["starter", "starter+pick", "starter+lamp"]) {
        let n = 0, won = 0, lost = 0, lampFights = 0, turns = 0;
        for (const seed of seeds) for (const f of fights) {
          let laid = false;
          const inner = mk();
          const p = (s: any, rng: any) => { const lays = inner(s, rng); if (lays.some((l: any) => s.hand[l.h].id === "lamp")) laid = true; return lays; };
          const r = playFight(f, deck, seed, p, new Rng(seed ^ (f.n * 977)));
          n++; if (r.won) won++; lost += r.hpLost; turns += r.turns; if (laid) lampFights++;
        }
        out[who + " fights " + set.join(",") + " " + deck] = { fights: n, won, hpLost: Math.round((10 * lost) / n) / 10, turns: Math.round((10 * turns) / n) / 10, lampLaidShare: Math.round((1000 * lampFights) / n) / 10 };
      }
    }
  }
  console.log(JSON.stringify(out, null, 1));
}, { what: "delve T3 referee probe 2" });
```

- Names: every card, status, tier and term of the mechanic's sections 2 to 4 grepped against the "Belongs to one game" list: none is on it ("workbench" and "noise" are the list's own generic words; "lantern" sits beside As We Descend's row, the story's name).
- REPORT WRITTEN: results/T3/r1/p0/referee.md. No row contradicted; five partly; eight readings; seven findings (worst 6: a spike's own cost). Nothing in the lane was changed (git status there shows only the synthesis's untracked folder).
- Late notes re-read before finishing: LN1 to LN19, 19 rows, unchanged.
- DONE.
