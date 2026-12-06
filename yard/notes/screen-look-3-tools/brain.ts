// Screen look 3's Node side: a copy of the game the page plays, held in one long-lived process (port 4836), so a
// driver can (a) find which legal actions take the copy to the page's observation (lockstep), (b) ask what to do next
// (sim's greedy bot, or a fight-only player of this look's own), and (c) ask what really happens at the end of the
// turn for every legal spend (the engine's own step and its event log; look 2's outcome.ts walker, unchanged).
// Starts: an Act 1 case on its first turn exactly as the page's `{ firstTurn }` fixture builds it, or any GameState
// (a run the page started from its title, read from the page's own save).
// POST /cmd {op, ...}.
import { createServer } from "node:http";
const C = "/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-screen/yard/packages";
const core = await import(`${C}/core/src/index.ts`);
const { noir } = await import(`${C}/content-noir/src/index.ts`);
const pol = await import(`${C}/client/e2e/policy.ts`);

const game = noir;
let state: any = null;
let player: any = null;
let label = "";
let keys: string[] = [];

function firstTurn(id: string): any {
  const run = core.initialRun(game, { seed: core.seed(1), difficulty: "regular", forced: {}, hp: game.content.economy.maxHp, gold: 99, relics: [], flags: [] });
  run.closed = ["night_court"];
  const st = { schema: core.SCHEMA, contentHash: core.contentHash(game.content), run, screen: { screen: "board" } };
  const sim = { game, state: st, log: core.createLog(false) };
  core.startEncounter(sim, { caseId: id, soured: false, street: core.caseDef(game.content, id).street ? { act: run.act, day: 2 } : null });
  core.finishEndedEncounters(sim);
  return st;
}

const obs = () => core.observe(game, state);
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

function stepKey(st: any, k: string): any {
  const l = core.observe(game, st).legal.find((x: { key: string }) => x.key === k);
  if (!l) return null;
  const r = core.step(game, st, l.action, { events: false });
  return r.ok ? r.state : null;
}

/** Finds the legal actions (up to three deep) that take the copy to the page's observation; tries `hint` first. */
function sync(pageObs: unknown, hint: string[] | null): { took: string[] | null; mismatch?: boolean } {
  if (same(obs(), pageObs)) return { took: [] };
  if (hint) {
    let st = state;
    for (const k of hint) { st = st && stepKey(st, k); }
    if (st && same(core.observe(game, st), pageObs)) { state = st; keys.push(...hint); return { took: hint }; }
  }
  type N = { st: any; path: string[] };
  let frontier: N[] = [{ st: state, path: [] }];
  for (let depth = 0; depth < 3; depth++) {
    const next: N[] = [];
    for (const n of frontier) {
      for (const l of core.observe(game, n.st).legal) {
        const r = core.step(game, n.st, l.action, { events: false });
        if (!r.ok) continue;
        const nn = { st: r.state, path: [...n.path, l.key] };
        if (same(core.observe(game, r.state), pageObs)) { state = nn.st; keys.push(...nn.path); return { took: nn.path }; }
        next.push(nn);
      }
    }
    frontier = next.length > 300 ? next.slice(0, 300) : next;
  }
  return { took: null, mismatch: true };
}

const cardDefs: Record<string, unknown> = game.content.cards as Record<string, unknown>;
const isDrink = (id: string): boolean => JSON.stringify(cardDefs[id] ?? (Object.values(cardDefs) as { id: string }[]).find((c) => c.id === id) ?? "").includes('"op":"drink"');

/** This look's drinker: every drink in hand first; while HP holds, Block and no spend on a step (lingering to drink
 * more), Attacks only on an enemy that is not the last one standing; below `low` HP, the bot cracks the case. */
function drinkNext(o: any, low: number): { key: string; action: any } {
  const legal = o.legal as { key: string; action: any }[];
  const s = o.screen;
  if (s.view !== "encounter") return player.next(state, o);
  const hand = s.hand as any[];
  const drink = legal.find((l) => l.action.t === "play" && isDrink(hand.find((h) => h.uid === l.action.card)?.card ?? ""));
  if (drink) return drink;
  if (o.run.hp < low) return player.next(state, o);
  // An Attack the draw marked to miss, at the toughest enemy: the page should show no damage.
  const tough = [...s.enemies].sort((a: any, b: any) => b.hp - a.hp)[0];
  const missed = tough && legal.find((l) => l.action.t === "play" && l.action.target === tough.uid && hand.find((h) => h.uid === l.action.card)?.miss === "misses");
  if (missed) return missed;
  const pending = legal.filter((l) => ["scryPlace", "chooseCard", "doneChoosing"].includes(l.action.t));
  if (pending.length) return pending.find((l) => l.action.t === "doneChoosing") ?? pending[0]!;
  const block = legal.find((l) => l.action.t === "play" && l.action.target === null && /block/i.test(hand.find((h) => h.uid === l.action.card)?.text ?? ""));
  if (block) return block;
  const empty = legal.find((l) => l.action.t === "endTurn" && l.action.spend.length === 0 && !l.action.optionalFirst);
  return empty ?? legal.find((l) => l.action.t === "endTurn")!;
}

/** This look's fight-only player: every Attack at the weakest enemy, Skills for Block, no spend on a step. */
function fightNext(o: any): { key: string; action: any } {
  const legal = o.legal as { key: string; action: any }[];
  const s = o.screen;
  if (s.view !== "encounter") return player.next(state, o);
  const pending = legal.filter((l) => ["scryPlace", "chooseCard", "doneChoosing"].includes(l.action.t));
  if (pending.length) {
    const sp = pending.find((l) => l.action.t === "scryPlace" && l.action.at === "discard") ?? pending.find((l) => l.action.t === "doneChoosing") ?? pending[0]!;
    return sp;
  }
  const enemies = [...s.enemies].sort((a: any, b: any) => a.hp + a.block - (b.hp + b.block));
  for (const e of enemies) {
    const atk = legal.find((l) => l.action.t === "play" && l.action.target === e.uid);
    if (atk) return atk;
  }
  // Skills that are not drinks: Block and the rest.
  const hand = s.hand as any[];
  const skill = legal.find((l) => {
    if (l.action.t !== "play" || l.action.target !== null) return false;
    const c = hand.find((h) => h.uid === l.action.card);
    return c && !/drink/i.test(JSON.stringify(c.keywords ?? c.tags ?? "")) && c.type !== "Drink";
  });
  if (skill) return skill;
  const empty = legal.find((l) => l.action.t === "endTurn" && l.action.spend.length === 0 && !l.action.optionalFirst);
  return empty ?? legal.find((l) => l.action.t === "endTurn")!;
}

// What really happens if the turn ends now, for every legal end of turn (look 2's outcome.ts, as a function).
function outcomes(only?: string): unknown {
  const o = obs();
  if (o.screen.view !== "encounter") return { view: o.screen.view };
  const enc = o.screen;
  const out: unknown[] = [];
  for (const l of o.legal) {
    if (!l.key.startsWith("endTurn:")) continue;
    if (only && l.key !== only) continue;
    const r = core.step(game, state, l.action, { events: true });
    if (!r.ok) { out.push({ key: l.key, refused: true }); continue; }
    const after = core.observe(game, r.state);
    let board: number[] = enc.enemies.map((e: { uid: number }) => e.uid);
    type Actor = { uid: number | null; name: string; hits: number[]; absorbed: number[]; status: Record<string, number>; arrived: string[]; junk: number; fled: number[] };
    const actors: Actor[] = [];
    let inEnemyTurn = false, endedBefore = false, enemyTurnSeen = false, turnStarted = false;
    let lostBefore = 0, enemyActIndex = 0;
    let order: number[] = [];
    const placed: Record<string, number> = {};
    const filled: string[] = [];
    let lost: unknown = null, held: unknown = null;
    const arrivalsBefore: number[] = [];
    const waveArrived: string[] = [];
    const waveIn: unknown[] = [];
    const walk = (entries: unknown[], cur: Actor | null): void => {
      for (const x of entries as Record<string, unknown>[]) {
        if ("block" in x) {
          const b = x as { block: string; label: string; children: unknown[] };
          if (b.block === "enemyTurn") { inEnemyTurn = true; enemyTurnSeen = true; order = [...board]; walk(b.children, null); inEnemyTurn = false; continue; }
          if (b.block === "enemyAct" && inEnemyTurn && !turnStarted) {
            const a: Actor = { uid: order[enemyActIndex++] ?? null, name: b.label, hits: [], absorbed: [], status: {}, arrived: [], junk: 0, fled: [] };
            actors.push(a); walk(b.children, a); continue;
          }
          if (b.block === "sceneAct" && inEnemyTurn && !turnStarted) {
            const a: Actor = { uid: null, name: "Scene", hits: [], absorbed: [], status: {}, arrived: [], junk: 0, fled: [] };
            actors.push(a); walk(b.children, a); continue;
          }
          if (b.block === "turnStart") { turnStarted = true; walk(b.children, null); continue; }
          walk(b.children, cur); continue;
        }
        const e = x as Record<string, unknown> & { e: string };
        if (e.e === "turnStarted") turnStarted = true;
        if (e.e === "placed" && !enemyTurnSeen) { const k = (e.optional ? "opt:" : "") + String(e.step); placed[k] = (placed[k] ?? 0) + (e.n as number); }
        if (e.e === "stepFilled" && !enemyTurnSeen) filled.push(String(e.step));
        if (e.e === "symbolsLost" && !enemyTurnSeen) lost = { symbols: e.symbols, wilds: e.wilds };
        if (e.e === "held" && !enemyTurnSeen) held = { symbols: e.symbols, wilds: e.wilds };
        if (e.e === "encounterEnded" && !enemyTurnSeen) endedBefore = true;
        if (e.e === "waveIn" && enemyTurnSeen && !turnStarted) waveIn.push({ wave: e.wave, why: e.why });
        if (e.e === "arrived") { if (!enemyTurnSeen) { board.push(e.enemy as number); arrivalsBefore.push(e.enemy as number); } if (cur) cur.arrived.push(String(e.def)); else if (enemyTurnSeen && !turnStarted) waveArrived.push(String(e.def)); }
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
      }
    };
    walk(r.events as unknown[], null);
    const total = actors.reduce((n, a) => n + a.hits.reduce((s, h) => s + h, 0), 0);
    const past = actors.reduce((n, a) => n + a.hits.reduce((s, h, i) => s + h - a.absorbed[i]!, 0), 0);
    out.push({ key: l.key, placed, filled, lost, held, waveArrived, waveIn, closed: endedBefore, enemyTurn: enemyTurnSeen, actors, arrivalsBefore, total, pastBlock: past, lostBefore, hpBefore: o.run.hp, hpAfter: after.run.hp, outcome: after.screen.view, enemiesAfter: after.screen.view === "encounter" ? after.screen.enemies.map((x: any) => ({ uid: x.uid, name: x.name, hp: x.hp })) : null });
  }
  return { view: "encounter", hp: o.run.hp, block: enc.block, enemies: enc.enemies.map((e: { uid: number; name: string }) => ({ uid: e.uid, name: e.name })), results: out };
}

const ops: Record<string, (c: any) => unknown> = {
  firstTurn(c) { state = firstTurn(c.case); player = new pol.Player(game, pol.GREEDY); label = c.case; keys = []; return { ok: true, view: obs().screen.view }; },
  fromState(c) { state = c.state; player = new pol.Player(game, c.plan ?? pol.GREEDY); label = c.label ?? "run"; keys = []; return { ok: true, view: obs().screen.view }; },
  obs() { return obs(); },
  keys() { return { label, keys }; },
  sync(c) { return sync(c.obs, c.hint ?? null); },
  next(c) {
    const o = obs();
    const d = c.policy === "fight" ? fightNext(o) : c.policy === "drink" ? drinkNext(o, c.low ?? 30) : player.next(state, o);
    return { key: d.key, action: d.action };
  },
  apply(c) { const st = stepKey(state, c.key); if (!st) return { ok: false }; state = st; keys.push(c.key); return { ok: true }; },
  outcomes(c) { return outcomes(c.only); },
  legal() { return obs().legal.map((l: any) => ({ key: l.key, action: l.action })); },
};

createServer(async (req, res) => {
  let body = "";
  for await (const ch of req) body += ch;
  try {
    const c = JSON.parse(body || "{}");
    const f = ops[c.op];
    if (!f) throw new Error(`no op ${c.op}`);
    res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(await f(c)));
  } catch (e) {
    res.writeHead(500, { "content-type": "application/json" }).end(JSON.stringify({ error: String((e as Error)?.stack ?? e) }));
  }
}).listen(Number(process.env.BRAIN_PORT ?? 4836), "127.0.0.1", () => console.log(`brain on ${process.env.BRAIN_PORT ?? 4836}`));
// Look 3: the copy's state as the page's save envelope (to resume a moment through CONTINUE).
ops.envelope = async () => {
  const prof = await import(`${C}/client/src/shared/session/profile.ts`);
  return { v: 1, schema: core.SCHEMA, contentHash: core.contentHash(game.content), state, journal: [], profile: prof.NEW_CLIENT_PROFILE, receipt: null };
};
// Look 3: what one legal action would do, without taking it (the aim check's "what really happens").
ops.peek = (c: any) => {
  const st = stepKey(state, c.key);
  if (!st) return { ok: false };
  const o = core.observe(game, st);
  return { ok: true, view: o.screen.view, enemies: o.screen.view === "encounter" ? o.screen.enemies.map((e: any) => ({ uid: e.uid, name: e.name })) : [] };
};
