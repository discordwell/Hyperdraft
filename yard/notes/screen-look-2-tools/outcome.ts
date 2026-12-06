// What really happens if the turn ends now, for every legal end of turn: the real step (the true hidden state, the
// page's seed) with its event log, not the plan. Rebuilds the state from a reference start and the lockstep keys.
// Usage: node outcome.ts <ref> <keysfile> [<onlykey>]  -> JSON on stdout
import { readFileSync, existsSync } from "node:fs";
const C = "/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-screen/yard/packages";
const ref = await import(`${C}/client/src/shared/hooks/reference.ts`);
const core = await import(`${C}/core/src/index.ts`);

const [id, keysFile, only] = process.argv.slice(2);
const g = ref.referenceGame(id);
let state = ref.referenceState(id);
const keys: string[] = existsSync(keysFile) ? JSON.parse(readFileSync(keysFile, "utf8")) : [];
for (const k of keys) {
  const l = core.observe(g, state).legal.find((x: { key: string }) => x.key === k);
  if (!l) throw new Error(`replay: ${k} not legal`);
  state = core.step(g, state, l.action, { events: false }).state;
}
const obs = core.observe(g, state);
if (obs.screen.view !== "encounter") { console.log(JSON.stringify({ view: obs.screen.view })); process.exit(0); }
const enc = obs.screen;
type Actor = { uid: number | null; name: string; hits: number[]; absorbed: number[]; status: Record<string, number>; arrived: string[]; junk: number; fled: number[]; other: string[] };
const out: unknown[] = [];
for (const l of obs.legal) {
  if (!l.key.startsWith("endTurn:")) continue;
  if (only && l.key !== only) continue;
  const r = core.step(g, state, l.action, { events: true });
  if (!r.ok) { out.push({ key: l.key, refused: true }); continue; }
  const after = core.observe(g, r.state);
  // Walk the log in order.
  let board: number[] = enc.enemies.map((e: { uid: number }) => e.uid);
  const actors: Actor[] = [];
  let inEnemyTurn = false;
  let endedBeforeEnemyTurn = false;
  let enemyTurnSeen = false;
  let lostBefore = 0; // damage to you before the enemy turn (self-damage at the end of your turn)
  let bleedNext = 0;
  let turnStarted = false;
  const arrivalsBefore: number[] = [];
  const placed: Record<string, number> = {};
  const filled: string[] = [];
  let lost: unknown = null;
  let held: unknown = null;
  let k = 0;
  let enemyActIndex = 0;
  let order: number[] = [];
  const walk = (entries: unknown[], cur: Actor | null): void => {
    for (const x of entries as Record<string, unknown>[]) {
      if ("block" in x) {
        const b = x as { block: string; label: string; children: unknown[] };
        if (b.block === "enemyTurn") {
          inEnemyTurn = true; enemyTurnSeen = true;
          order = [...board];
          walk(b.children, null);
          inEnemyTurn = false;
          continue;
        }
        if (b.block === "enemyAct" && inEnemyTurn && !turnStarted) {
          const uid = order[enemyActIndex++] ?? null;
          const a: Actor = { uid, name: b.label, hits: [], absorbed: [], status: {}, arrived: [], junk: 0, fled: [], other: [] };
          actors.push(a);
          walk(b.children, a);
          continue;
        }
        if (b.block === "sceneAct" && inEnemyTurn && !turnStarted) {
          const a: Actor = { uid: null, name: "Scene", hits: [], absorbed: [], status: {}, arrived: [], junk: 0, fled: [], other: [] };
          actors.push(a);
          walk(b.children, a);
          continue;
        }
        if (b.block === "turnStart") { turnStarted = true; walk(b.children, null); continue; }
        walk(b.children, cur);
        continue;
      }
      const e = x as Record<string, unknown> & { e: string };
      if (e.e === "turnStarted") turnStarted = true;
      if (e.e === "placed" && !enemyTurnSeen) placed[(e.optional ? "opt:" : "") + String(e.step)] = (placed[(e.optional ? "opt:" : "") + String(e.step)] ?? 0) + (e.n as number);
      if (e.e === "stepFilled" && !enemyTurnSeen) filled.push(String(e.step));
      if (e.e === "symbolsLost" && !enemyTurnSeen) lost = { symbols: e.symbols, wilds: e.wilds };
      if (e.e === "held" && !enemyTurnSeen) held = { symbols: e.symbols, wilds: e.wilds };
      if (e.e === "encounterEnded" && !enemyTurnSeen) endedBeforeEnemyTurn = true;
      if (e.e === "arrived") {
        if (!enemyTurnSeen) { board.push(e.enemy as number); arrivalsBefore.push(e.enemy as number); }
        if (cur) cur.arrived.push(String(e.def));
      }
      if (e.e === "defeated" && !enemyTurnSeen) board = board.filter((u) => u !== e.enemy);
      if (e.e === "defeated" && cur && e.how === "fled") cur.fled.push(e.enemy as number);
      const tgt = e.target as { unit: string } | undefined;
      if (e.e === "hit" && tgt?.unit === "player") {
        if (cur && !turnStarted) { cur.hits.push(e.amount as number); cur.absorbed.push(e.absorbed as number); }
        else if (!enemyTurnSeen) lostBefore += (e.amount as number) - (e.absorbed as number);
      }
      const unit = e.unit as { unit: string } | undefined;
      if (e.e === "status" && unit?.unit === "player" && cur && !turnStarted) cur.status[e.status as string] = (cur.status[e.status as string] ?? 0) + (e.delta as number);
      if (e.e === "cardGained" && cur && !turnStarted) cur.junk++;
      if (e.e === "hp" && unit?.unit === "player" && e.cause === "bleeding" && turnStarted) bleedNext += -(e.delta as number);
      k++;
    }
  };
  walk(r.events as unknown[], null);
  const total = actors.reduce((n, a) => n + a.hits.reduce((s, h) => s + h, 0), 0);
  const past = actors.reduce((n, a) => n + a.hits.reduce((s, h, i) => s + h - a.absorbed[i]!, 0), 0);
  out.push({ key: l.key, placed, filled, lost, held, closed: endedBeforeEnemyTurn, enemyTurn: enemyTurnSeen, actors, arrivalsBefore, total, pastBlock: past, lostBefore, bleedNext, hpBefore: obs.run.hp, hpAfter: after.run.hp, outcome: after.screen.view });
}
console.log(JSON.stringify({ view: "encounter", hp: obs.run.hp, block: enc.block, enemies: enc.enemies.map((e: { uid: number; name: string }) => ({ uid: e.uid, name: e.name })), results: out }));
