// What one thing is worth to a deck, or one change of it: the same fights of real runs, dealt the same, with it and without.
// In yard/:
//
//   node tools/acts/try.ts BOARDS N CHANGE...      N fights (spread over all the boards, or ACT=2,3 of some acts), each played
//                                                  as it was and once for every CHANGE; a line a change
//
// CHANGE, several joined by "/":  jab+>jab   every one of these becomes that     3:jab+>jab  the first three
//          +marked_bill   one more card      -jab   one less      +relic:umbrella   a keepsake more      -relic:umbrella   one less
//          +jimmy[{"op":"spendLimit","delta":1}]   one more, and it does this too: a card as it could be
//          +relic:violin_case{"triggers":[],"statics":[]}   a keepsake that does this instead
//          each:drawPerTurn   one card more each turn and nothing else (or energyPerTurn, spendLimitAlways): what the three
//                             halves of an act are worth, which tools/acts/worth.ts holds
// Only boards on which the change can be made are played. BOARDS come from `BOARDS=file node tools/acts/count.ts keys.jsonl`.
// Both sides fight by the quick search (tools/level/keys.ts QUICK). PART=k/of plays a part of them.

import { readFileSync } from "node:fs";
import type { CardDef, CaseId, GameEvent, GameState, Op, RelicDef, RunState } from "../../packages/core/src/index.ts";
import { SCHEMA, cardId, caseDef, contentHash, createCard, createLog, finishEndedEncounters, legalAction, observe, relicId, seed, startEncounter, step } from "../../packages/core/src/index.ts";
import { noir } from "../../packages/content-noir/src/index.ts";
import { parseFlags } from "../../packages/sim/src/cli.ts";
import { hpAfterFight } from "../../packages/sim/src/harness.ts";
import { publicModel } from "../../packages/sim/src/model.ts";
import { makeBot } from "../../packages/sim/src/task.ts";

type Board = { readonly s: number; readonly act: number; readonly day: number; readonly c: string; readonly kind: string; readonly run: RunState };
type Loose<T> = { -readonly [K in keyof T]: T[K] };
const [file, many, ...changes] = process.argv.slice(2) as [string, string, ...string[]];
const act = (process.env["ACT"] ?? "1,2,3").split(",").map(Number);
const [part, of] = (process.env["PART"] ?? "0/1").split("/").map(Number) as [number, number];
const bot = makeBot(noir, parseFlags("--bot t2 --beam 5 --max-nodes 40 --samples 1 --habit-samples 1 --probes 1 --distinct 1 --max-steps 4000".split(" ")).spec);
const flat = (xs: readonly unknown[], out: GameEvent[] = []): GameEvent[] => { for (const x of xs as { children?: unknown[] }[]) if (x.children !== undefined) flat(x.children, out); else out.push(x as GameEvent); return out; };

const asPrinted: Readonly<Record<string, CardDef>> = { ...noir.content.cards }, asPrintedRelics: Readonly<Record<string, RelicDef>> = { ...noir.content.relics };
/** A keepsake that does nothing here stands in for one that gives a card, an energy or a pitch each turn. */
const EACH = relicId("shoeshine_kit");

/** The run with the change made, or null where it cannot be. */
function changed(run: RunState, change: string): RunState | null {
  const out = structuredClone(run) as Loose<RunState>;
  for (const c of change.split("/")) {
    if (c === "as it was") continue;
    const relic = /^([+-])relic:(\w+)(\{.*\})?$/.exec(c);
    if (relic !== null) {
      const id = relicId(relic[2]!); const has = out.relics.includes(id);
      const def = asPrintedRelics[id]; if (def === undefined) throw new Error(`no keepsake ${id}`);
      (noir.content.relics as Record<string, RelicDef>)[id] = relic[3] === undefined ? def : { ...def, passives: JSON.parse(relic[3]) as RelicDef["passives"] };
      if (has === (relic[1] === "+")) return null;
      out.relics = has ? out.relics.filter((x) => x !== id) : [...out.relics, id];
      continue;
    }
    const each = /^each:(drawPerTurn|energyPerTurn|spendLimitAlways)$/.exec(c);
    if (each !== null) {
      if (out.relics.includes(EACH)) return null;
      (noir.content.relics as Record<string, RelicDef>)[EACH] = { ...asPrintedRelics[EACH]!, passives: { triggers: [], statics: [{ mod: each[1], delta: 1 } as never] } };
      out.relics = [...out.relics, EACH];
      continue;
    }
    const swap = /^(?:(\d+):)?(\w+)(\+?)>(\w+)(\+?)$/.exec(c);
    if (swap !== null) {
      const [, n, from, up, to, upTo] = swap;
      const all = Object.values(out.deck).filter((x) => x.card === from && (x.tier > 0) === (up === "+")).slice(0, n === undefined ? undefined : Number(n));
      if (all.length === 0) return null;
      out.deck = { ...out.deck };
      for (const x of all) out.deck[x.uid] = { ...x, card: cardId(to!), tier: upTo === "+" ? 1 : 0 };
      continue;
    }
    const less = /^-(\w+)(\+?)$/.exec(c);
    if (less !== null) {
      const one = Object.values(out.deck).find((x) => x.card === less[1] && (x.tier > 0) === (less[2] === "+"));
      if (one === undefined) return null;
      out.deck = { ...out.deck }; delete out.deck[one.uid];
      continue;
    }
    const more = /^\+(\w+)(\+?)(\[.*\])?$/.exec(c);
    if (more === null) throw new Error(`what is ${c}?`);
    const def = asPrinted[more[1]!];
    if (def === undefined || def.type === "junk") throw new Error(`no card ${more[1]}`);
    const also = more[3] === undefined ? [] : (JSON.parse(more[3]) as Op[]);
    (noir.content.cards as Record<string, CardDef>)[more[1]!] = { ...def, base: { ...def.base, effect: [...def.base.effect, ...also] }, upgraded: { ...def.upgraded, effect: [...def.upgraded.effect, ...also] } } as CardDef;
    out.deck = { ...out.deck };
    createCard(out as never, cardId(more[1]!), more[2] === "+" ? 1 : 0, "run", "start");
  }
  return out;
}

type Fought = { readonly cost: number; readonly lost: boolean; readonly turns: number; readonly acts: number };
function fight(b: Board, run: RunState, deal: number): Fought {
  const r = structuredClone(run) as Loose<RunState>;
  r.seed = seed((b.s * 7919 + b.day * 131 + deal * 104729) >>> 0); r.lastEncounter = null;
  let state = { schema: SCHEMA, contentHash: contentHash(noir.content), run: r, screen: { screen: "board" } } as unknown as GameState;
  const sim = { game: noir, state, log: createLog(false) } as Parameters<typeof startEncounter>[0];
  const def = caseDef(noir.content, b.c as CaseId);
  startEncounter(sim, { caseId: def.id, soured: false, street: def.street ? { act: r.act, day: r.day } : null });
  finishEndedEncounters(sim as never);
  bot.reset();
  const hp0 = r.hp; let hp = hp0, turns = 1, acts = 0;
  for (let i = 0; i < 4000 && state.screen.screen === "encounter" && state.screen.enc.caseId === b.c; i++) {
    turns = state.screen.enc.turn;
    const a = legalAction(noir, state, bot.decide(observe(noir, state), publicModel(noir, state)).key)!.action;
    if (a.t === "play") acts++; else if (a.t === "endTurn") acts += (a.payload.match(/[0-9]+/g) ?? []).length;
    const x = step(noir, state, a, { events: true });
    if (!x.ok) throw new Error("rejected");
    hp = hpAfterFight(flat(x.events), hp); state = x.state;
  }
  const lost = state.run.hp <= 0;
  return { cost: hp0 - (lost ? 0 : hp), lost, turns, acts };
}

const all = readFileSync(file, "utf8").trim().split("\n").map((l) => JSON.parse(l) as Board).filter((b) => act.includes(b.act) && caseDef(noir.content, b.c as CaseId) !== undefined);
const plain = new Map<Board, Fought>();
const asItWas = (b: Board): Fought => { const had = plain.get(b); if (had !== undefined) return had; Object.assign(noir.content.cards, asPrinted); Object.assign(noir.content.relics, asPrintedRelics); const now = fight(b, b.run, 0); plain.set(b, now); return now; };
const mean = (v: readonly number[]): number => v.reduce((a, b) => a + b, 0) / Math.max(1, v.length);
for (const change of changes) {
  const fit = all.filter((b) => changed(b.run, change) !== null);
  const n = Math.min(Number(many), fit.length);
  const pick = Array.from({ length: n }, (_, i) => fit[Math.floor((i * fit.length) / n)]!).filter((_, i) => i % of === part);
  const pairs = pick.map((b) => [asItWas(b), fight(b, changed(b.run, change)!, 0)] as const);
  const apart = (f: (x: Fought) => number, of = pairs): string => { const v = of.map(([x, y]) => f(y) - f(x)), m = mean(v); return `${m.toFixed(1)} +- ${Math.sqrt(v.reduce((a, x) => a + (x - m) ** 2, 0) / Math.max(1, v.length - 1) / Math.max(1, v.length)).toFixed(1)}`; };
  // A fight that is lost is a short one: how much sooner it is over is read where it was won both ways.
  const both = pairs.filter(([x, y]) => !x.lost && !y.lost);
  const of2 = (f: (x: Fought) => number): string => `${mean(pairs.map(([x]) => f(x))).toFixed(1)} -> ${mean(pairs.map(([, y]) => f(y))).toFixed(1)}`;
  console.log(JSON.stringify({ change, act: act.join(","), fights: pairs.length, health: of2((x) => x.cost), healthApart: apart((x) => x.cost), lost: `${pairs.filter(([x]) => x.lost).length} -> ${pairs.filter(([, y]) => y.lost).length}`, turns: of2((x) => x.turns), turnsApart: apart((x) => x.turns, both), actsATurn: of2((x) => x.acts / x.turns) }));
}
