// player.ts: a player for Moult that thinks longer than the game's own. load(YARD) gives its pilots, made like those of games/moult/players/run.ts.
// In a fight it searches its turn wide, then plays the best few lines on through whole turns, on several deals of what it cannot see, with a quick player of its own.
// It reads only packages/sim publicModel's samples: every hidden part is dealt again before it thinks.
export type Mind = {
  /** The turn's own search: lines kept, positions opened, deals weighed for a line that draws, such lines at most. */
  beam: number; nodes: number; deals: number; draws: number;
  /** Lines played on; whole turns of playing on a decision may spend; how far one is played on; the quick player's own search. */
  cands: number; budget: number; far: number; qbeam: number; qnodes: number;
  /** In a place the net gives less than nine chances in ten: so many times the turns of playing on. */
  worry?: number;
  /** How many deals played on the net's own first word on a line weighs as much as. None: a tenth of one, however many. */
  trust?: number;
  /** Other deals of what it cannot see: to play the same place twice. */
  salt?: number;
  /** The net was taught on a quicker player's fights and says too few wins: what its log odds are raised by here. */
  lift?: number;
  /** What a death costs in health. */
  death: number;
  /** Laid over all this in the last fight of the run: there is time to think longer, and it is long. */
  last?: Partial<Mind>;
  /** A file of a net taught on played fights (learn.ts), beside this one: it says what a turn's end is worth. None: the game's own worthOf. */
  net?: string;
  /** How it chooses between fights (road.ts), laid over ROAD; "knows": as the game's own player does. */
  road?: Partial<Taste> | "knows";
  /** The net it asks between fights, if not the same; and the file of what cards and relics are worth to it (cards.ts). */
  roadNet?: string; book?: string;
};
export const DEEP: Mind = { beam: 14, nodes: 140, deals: 3, draws: 12, cands: 8, budget: 160, far: 6, qbeam: 1, qnodes: 5, death: 90 };

import { readFileSync } from "node:fs";
import { DENSE, SPARSE, feats } from "./feat.ts";
import { reader, unpack } from "./net.ts";
import { ROAD, road } from "./road.ts";
import type { Taste } from "./road.ts";
const here = new URL(".", import.meta.url).pathname;

/** The one to count with: n1.net says what a turn's end is worth in a fight, n4.net and book.json what a deck is worth between fights, and the way over the map is the game's own player's. */
export const BEST: Mind = { ...DEEP, net: "n1.net", cands: 8, budget: 160, far: 3, qbeam: 2, qnodes: 6, roadNet: "n4.net", book: "book.json", road: { plain: true, lift: 0, slope: 1, mend: 0, says: 1, bar: 0.4 } };

export async function load(yard: string) {
  const core = (await import(`${yard}/packages/core/src/index.ts`)) as any, sim = (await import(`${yard}/packages/sim/src/index.ts`)) as any;
  const { worthOf } = (await import(`${yard}/games/moult/players/worth.ts`)) as any, choose = (await import(`${yard}/games/moult/players/choose.ts`)) as any, { knows, PLAIN } = choose, { MOULT } = (await import(`${yard}/games/moult/mechanics/kinds.ts`)) as any;
  const { cloneState, playActionsOf, endTurnThroughEnemyTurn, startPlayerTurn, caseDef, actionKey } = core, { applyInPlace, canMake, chanceMark, metChance, pendingChoice, resolvePending, simIn, publicModel } = sim;
  const steps = { steps: 0 };
  const JAR: Record<string, number> = { normal: 9, elite: 5, boss: 1.5 };
  type Line = { plays: any[]; value: number; draws: boolean; won: boolean; tag: string };
  type T = { death: number; boss: boolean };

  const moves = (es: any): any[] => {
    const seen = new Set<string>(), all = playActionsOf(es), backs = all.filter((a: any) => a.t === "mech" && a.payload !== "moult");
    if (backs.length > 0) return backs;
    return all.filter((a: any) => {
      if (a.t !== "play") return true;
      const c = es.run.deck[a.card], h = es.enc.piles.hand.find((x: any) => x.uid === a.card), k = `${c?.card}${c?.tier}${h?.free === true}${a.target}${a.how ?? ""}`;
      return !seen.has(k) && !!seen.add(k);
    });
  };
  const keyOf = (es: any): string => {
    const { player: p, piles, enemies, delayed, turnState: ts } = es.enc, name = (u: any) => { const c = es.run.deck[u]; return `${c.card}${c.tier}`; }, s = p.statuses;
    return `${es.run.hp}|${p.energy}|${p.block}|${s.grit},${s.exposed},${s.shaken},${s.bleeding}|${piles.hand.map((h: any) => name(h.uid) + (h.free === true ? "f" : "")).sort().join()}|${piles.habits.map(name).sort().join()}|${piles.exhausted.length}|${(es.enc.rack ?? []).length}|${
      enemies.map((e: any) => { const x = e.statuses; return `${e.uid}:${e.hp}:${e.block}:${x.grit},${x.exposed},${x.shaken},${x.bleeding}:${e.intent?.action}${e.intent?.hesitate}`; }).join(";")}|${delayed.length}|${ts.attacksPlayed}|${es.enc.tagged?.join() ?? ""}|${JSON.stringify(es.enc.mech?.[MOULT])}`;
  };
  const jarOf = (es: any, a: any, tier: string): number => (a.t === "play" && (es.enc.rack ?? []).some((r: any) => r.card === a.card) ? (JAR[tier] ?? 6) : 0);

  const { game: own } = (await import(`${yard}/games/moult/content/index.ts`)) as any, eyes = await feats(yard, own);
  const nets = new Map<string, (x: Float32Array, sp: Int32Array, k: number) => [number, number]>(), X = new Float32Array(DENSE), SP = new Int32Array(SPARSE);
  const netOf = (f: string) => nets.get(f) ?? (nets.set(f, reader(unpack(readFileSync(f.startsWith("/") ? f : here + f, "utf8")))), nets.get(f)!);
  /** What a turn's end is worth, in health. */
  const valuer = (m: Mind): ((es: any, t: T) => number) => {
    if (m.net === undefined) return worthOf;
    const says = netOf(m.net);
    return (es, t) => {
      // Three quarters of what she lacks comes back after a boss, and after the last nothing counts but that she lives.
      const each = !t.boss ? 1 : es.run.act === 3 ? 0.03 : 0.3;
      if (es.enc.outcome === "victory" && es.run.hp > 0) return 6 + each * es.run.hp;
      if (es.enc.outcome !== null || es.run.hp <= 0) return -t.death;
      let [win, left] = says(X, SP, eyes.read(es, X, SP));
      if (m.lift !== undefined) { const p = Math.max(1e-4, Math.min(0.9999, win)), q = 1 / (1 + Math.exp(-m.lift - Math.log(p / (1 - p)))); left *= q / p; win = q; }
      return 6 * win + each * left * es.run.maxHp - (1 - win) * t.death;
    };
  };

  function make(game: any, m: Mind) {
    const judge = valuer(m);
    const clone = (s: any) => cloneState(s, game);
    const ended = (state: any, t: T): number => { const es = simIn(game, clone(state)); endTurnThroughEnemyTurn(es, ""); return judge(es, t); };
    /** The lines of a turn, best first. deal: a line stops where it draws, and is worth the mean of what follows on some deals. */
    function search(root: any, beam: number, nodes: number, t: T, tier: string, deal: ((k: number) => any) | null): Line[] {
      const r0 = simIn(game, root), lines: Line[] = [{ plays: [], value: ended(root, t), draws: false, won: false, tag: "" }], seen = new Set<string>([keyOf(r0)]);
      let level: { state: any; plays: any[]; value: number; jars: number; tag: string }[] = [{ state: root, plays: [], value: lines[0]!.value, jars: 0, tag: "" }], opened = 0, drawn = 0;
      while (level.length > 0 && opened < nodes) {
        const next: typeof level = [];
        for (const node of level) {
          if (opened++ >= nodes) break;
          for (const move of moves(simIn(game, node.state))) {
            const state = clone(node.state), es = simIn(game, state), mark = chanceMark(es), jars = node.jars + jarOf(es, move, tier), def = move.t === "play" ? game.content.cards[es.run.deck[move.card]?.card] : null;
            const tag = move.t === "mech" ? node.tag + "M" : def?.type === "habit" ? node.tag + "H" : node.tag;
            applyInPlace(es, move); resolvePending(es, steps);
            const plays = [...node.plays, move];
            if (es.enc.outcome !== null) { lines.push({ plays, value: judge(es, t) - jars, draws: false, won: es.enc.outcome === "victory", tag }); continue; }
            const drew = metChance(mark, es), key = keyOf(es);
            if (seen.has(key)) continue;
            seen.add(key);
            if (drew && deal !== null) {
              if (++drawn > m.draws) continue;
              let sum = 0;
              for (let k = 1; k <= m.deals; k++) {
                const o = simIn(game, clone(deal(k)));
                let ok = true;
                for (const a of plays) { if (!canMake(o, a)) { ok = false; break; } applyInPlace(o, a); resolvePending(o, steps); if (o.enc.outcome !== null) break; }
                sum += !ok ? ended(o.state, t) : o.enc.outcome !== null ? judge(o, t) : search(o.state, 3, 10, t, tier, null)[0]!.value;
              }
              lines.push({ plays, value: sum / m.deals - jars, draws: true, won: false, tag });
              continue;
            }
            const value = ended(state, t) - jars;
            lines.push({ plays, value, draws: false, won: false, tag });
            next.push({ state, plays, value, jars, tag });
          }
        }
        next.sort((a, b) => b.value - a.value);
        level = next.slice(0, beam);
      }
      return lines.sort((a, b) => b.value - a.value);
    }
    const put = (es: any, plays: any[]): void => { for (const a of plays) { if (es.enc.outcome !== null || !canMake(es, a)) break; applyInPlace(es, a); resolvePending(es, steps); } };
    const jarsIn = (es: any): number => (es.enc.rack ?? []).length;
    let spent = 0;
    /** What a line comes to on one deal, the quick player playing on for `far` turns. */
    function playOn(state: any, line: Line, t: T, tier: string, had: number): number {
      const es = simIn(game, clone(state));
      const worth = (): number => judge(es, t) - (JAR[tier] ?? 6) * (had - jarsIn(es));
      put(es, line.plays);
      if (line.draws && es.enc.outcome === null) put(es, search(clone(es.state), 2, 8, t, tier, null)[0]!.plays);
      for (let k = 0; k < m.far; k++) {
        if (es.enc.outcome !== null) return worth();
        spent++;
        endTurnThroughEnemyTurn(es, "");
        if (es.enc.outcome !== null || es.run.hp <= 0) return worth();
        if (k === m.far - 1) return worth();
        startPlayerTurn(es); resolvePending(es, steps);
        if (es.enc.outcome !== null) return worth();
        put(es, search(clone(es.state), m.qbeam, m.qnodes, t, tier, null)[0]!.plays);
      }
      return worth();
    }
    const leaves = (root: any, line: Line): string => {
      const es = simIn(game, clone(root)); put(es, line.plays);
      if (es.enc.outcome !== null) return "over" + es.run.hp;
      const s = es.enc.mech[MOULT];
      return `${es.enc.player.statuses.grit}|${Math.round(es.enc.player.block / 4)}|${s.moultsNow}|${s.lost}|${es.enc.piles.habits.length}|${jarsIn(es)}|${es.enc.enemies.map((e: any) => Math.round(e.hp / 10)).join()}|${line.draws}`;
    };
    /** The line it goes for, up to the first card it cannot know, or to the end of its turn. */
    function think(truth: any, legal: readonly any[] = []): any[] {
      const model = publicModel(game, truth), root = model.sample(0), es = simIn(game, root);
      const tier = caseDef(game.content, es.enc.caseId).tier as string, t: T = { death: m.death, boss: tier === "boss" }, had = jarsIn(es), dealt = new Map<number, any>();
      if (es.enc.pending !== null) {
        // Something in the middle of a card asks which: each answer is tried on three deals, and the turn after it searched small.
        const own = pendingChoice(es), ways = m.net === undefined ? [] : legal.map((l) => l.action).slice(0, 24);
        if (ways.length < 2) return [own];
        let top = -Infinity, best = own;
        for (const a of ways) { let v = 0; for (let k = 1; k <= 3; k++) { const o = simIn(game, clone(model.sample(k))); try { applyInPlace(o, a); } catch { v = -Infinity; break; } resolvePending(o, steps); v += o.enc.outcome !== null ? judge(o, t) : search(o.state, 2, 6, t, tier, null)[0]!.value; } if (v > top) { top = v; best = a; } }
        return [best];
      }
      const deal = (k: number): any => dealt.get(k) ?? (dealt.set(k, model.sample(k + 1000 * (m.salt ?? 0))), dealt.get(k));
      const lines = search(root, m.beam, m.nodes, t, tier, deal), first = lines[0]!;
      let best = first;
      if (m.cands > 1 && !first.won) {
        const some: Line[] = [], kinds = new Set<string>(), tags = new Map<string, number>();
        const take = (l: Line): void => { const k = leaves(root, l); if (kinds.has(k)) return; kinds.add(k); some.push(l); tags.set(l.tag, (tags.get(l.tag) ?? 0) + 1); };
        for (const l of lines.slice(0, 80)) { if (some.length >= m.cands - 2) break; take(l); }
        // The best line of each other way (with a moult or without, a card that lasts or none), whatever it seems worth.
        for (const l of lines) { if (some.length >= m.cands) break; if (!tags.has(l.tag)) take(l); }
        if (some.length > 1) {
          let field = some.map((l) => ({ l, sum: 0, n: 0 }));
          const end = spent + m.budget * (m.worry !== undefined && first.value < (t.boss ? 0 : 0.9 * es.run.hp - 14) ? m.worry : 1), rounds = Math.ceil(Math.log2(field.length)), v = (f: (typeof field)[number]) => (m.trust === undefined ? f.sum / f.n + 0.1 * f.l.value : (f.sum + m.trust * f.l.value) / (f.n + m.trust));
          let k = 1;
          for (let r = 0; r < rounds && field.length > 1; r++) {
            const stop = spent + Math.max(1, (end - spent) / (rounds - r));
            do { for (const f of field) { f.sum += playOn(deal(k), f.l, t, tier, had); f.n++; } k++; } while (spent < stop && k < 60);
            field.sort((a, b) => v(b) - v(a));
            field = field.slice(0, Math.ceil(field.length / 2));
          }
          best = field[0]!.l;
        }
      }
      return best.draws || best.won ? best.plays : [...best.plays, { t: "endTurn", payload: "" }];
    }
    return { think, search };
  }
  const deep = (m: Mind) => () => {
    let usual: ReturnType<typeof make> | null = null, late: ReturnType<typeof make> | null = null, line: any[] = [], way: ((s: any, o: any) => string) | null = null;
    return {
      fight: (g: any, s: any, o: any) => {
        const end = m.last !== undefined && s.run.act === 3 && caseDef(g.content, s.screen.enc.caseId).tier === "boss", mind = end ? (late ??= make(g, { ...m, ...m.last })) : (usual ??= make(g, m));
        const pending = s.screen.enc.pending !== null, next = pending ? undefined : line.shift();
        if (next !== undefined && o.legal.some((l: any) => l.key === actionKey(next))) return next;
        const all = [...mind.think(s, o.legal)];
        if (pending) return all[0];
        line = all;
        return line.shift();
      },
      road: (g: any, s: any, o: any) => {
        if (m.net === undefined || m.road === "knows" || m.road === undefined) return knows(g, s, o, PLAIN);
        way ??= road(g, core, sim, eyes, netOf(m.roadNet ?? m.net), { dense: DENSE, sparse: SPARSE }, choose, { ...ROAD, ...m.road }, m.book === undefined ? null : JSON.parse(readFileSync(here + m.book, "utf8")));
        return way(s, o);
      },
    };
  };
  return { deep, make, roads: (g: any, net: string, t: Partial<Taste> = {}) => road(g, core, sim, eyes, netOf(net), { dense: DENSE, sparse: SPARSE }, choose, { ...ROAD, ...t }) };
}
