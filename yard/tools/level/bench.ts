// bench.ts: what each of Harrow's fights costs the players of the sim, on Hard, from boards that real runs bring there.
// Run it in yard/. ROW is a player: blind (one card at a time), habits (a strong person's ways between fights), careful
// (the strongest, the build's own reference), quick (the search of tools/acts, a tenth of the time).
//
//   node tools/level/bench.ts take ROW FROM N BOARDS   plays N whole runs from seed FROM; prints a line a fight and one a
//                                                      run, and keeps in BOARDS the run as each fight starts
//   node tools/level/bench.ts on ROW TAKEN BOARDS      plays on from the first fight of Act 2 that `take` kept in TAKEN, as `take`
//                                                      does: Act 1 is as it was, so a change of Acts 2 and 3 needs no second one
//   node tools/level/bench.ts play ROW BOARDS CASES N [K/OF]   plays each case on N boards of its own kind of fight and
//                                                      act (all: every case of Acts 2 and 3; act2, act3), part K of OF
//   node tools/level/bench.ts state BOARDS CASE K      the case as it begins on its K-th board, for the page to open
//                                                      (`__yard.loadSave`, ?hooks=1): a fight of a real run, to play by hand;
//                                                      with a MOVE after K, as somebody is first about to do that
//   node tools/level/bench.ts worth ROW BOARDS CASE N [K/OF]   what each answer is worth in health: on N of the case's boards, every turn
//                                                      somebody's move could be answered is played on both ways, DEALS=4 times each
//   node tools/level/bench.ts sum FILE...              one line a case, softest first; --kinds: one a kind of fight
//   node tools/level/bench.ts first FILE...            one line a case: how often it is over by the end of turn 2, and as which
//                                                      turn ended the room had first done each kind of thing to you
//   node tools/level/bench.ts page BEFORE,... AFTER,...   the table of docs/yard/four-dollars/level.md
//
// Lines are JSON. REGULAR=1 plays on Regular. DEAL=dot plays the runs of `take` the way that witness tells it. ACTS=1 takes a run no further than Act 1. TRACE=1 prints every act of a fight played.
// ANSWER=always: whoever plays answers each move he can as he ends his turn, with the poorest card that will do: what an answer is worth, beside a run without.

import { appendFileSync, readFileSync } from "node:fs";
import type { Action, ActionDef, CaseId, EncSim, GameEvent, GameState, RunState } from "../../packages/core/src/index.ts";
import { SCHEMA, aboutToAttack, answersTo, caseDef, contentHash, createLog, effectiveSymbols, encSim, finishEndedEncounters, legalAction, newRun, observe, seed, startEncounter, step, withNamedTuning } from "../../packages/core/src/index.ts";
import { noir as pack } from "../../packages/content-noir/src/index.ts";
import { parseFlags } from "../../packages/sim/src/cli.ts";
import { hpAfterFight } from "../../packages/sim/src/harness.ts";
import { publicModel } from "../../packages/sim/src/model.ts";
import { seedsOf } from "../../packages/sim/src/seeds.ts";
import type { Bot } from "../../packages/sim/src/bots.ts";
import { makeBot } from "../../packages/sim/src/task.ts";

const deal = process.env["DEAL"] ?? "";
const noir = deal === "" ? pack : withNamedTuning(pack, `deal-${deal}`);

/** The build's own strongest player (harness/jobs/ladder.ts `measuringRung`). */
const STRONGEST = "--bot p4 --la-kinds hub --la-beam 4 --la-samples 2 --la-horizon 0 --probes 1 --distinct 1 --max-steps 50000".split(" ");
const ROWS = { quick: "--bot t2 --beam 5 --max-nodes 40 --samples 1 --habit-samples 1 --probes 1 --distinct 1 --max-steps 4000".split(" "), blind: ["--skill", "greedy"], habits: [...STRONGEST, "--habits", "full"], careful: STRONGEST } as const;
type Row = keyof typeof ROWS;
const difficulty = process.env["REGULAR"] === "1" ? "regular" : "hard";
/** The last act a run of `take` plays. */
const ACTS = Number(process.env["ACTS"] ?? 3);
const player = (row: string, game = noir): Bot => {
  if (!(row in ROWS)) throw new Error(`no player ${row}: ${Object.keys(ROWS).join(", ")}`);
  return makeBot(game, parseFlags(ROWS[row as Row] as unknown as string[]).spec);
};

export type Kind = "opening" | "midpoint" | "late" | "ordinary" | "hard" | "boss";
/** Which of an act's fights a case is: what decides whose boards it is met with. */
export function kindOf(id: string): Kind {
  const { acts, leads } = noir.content;
  const c = caseDef(noir.content, id as CaseId);
  if (c.tier === "boss") return "boss";
  if (c.tier === "elite") return "hard";
  const act = acts.find((a) => a.act === c.act)!;
  if (act.lateCase === id || act.others?.lateCases?.some((x) => x === id) === true) return "late";
  const kind = Object.values(leads).filter((l) => l.target.kind === "case" && l.target.case === id).map((l) => l.kind);
  if (act.coldOpens.includes(id as CaseId) || act.opensOn?.some((x) => leads[x]?.target.kind === "case" && leads[x].target.case === id) === true) return "opening";
  return kind.includes("midpoint") ? "midpoint" : "ordinary";
}

type Line = { s: number; c: string; name: string; act: number; day: number; kind: Kind; hp0: number; hp1: number; max: number; lost: boolean; turns: number; way: string; by: Record<string, number>; most: number; dead: number; plays: number; spent: number; deck: number; relics: number; first?: Record<string, number>; /** Turns in which somebody's move could be answered with a card of the hand, answers given, and moves that were made on the case. */ asked?: number; answers?: number; landed?: number; /** Blows that somebody stood ready to land as your turn began, those that came, and those that didn't because he was down. */ blows?: number; came?: number; down?: number };
type Board = { s: number; row: string; act: number; day: number; c: string; kind: Kind; run: RunState };

const flat = (xs: readonly unknown[], out: GameEvent[] = []): GameEvent[] => { for (const x of xs as { children?: unknown[] }[]) if (x.children !== undefined) flat(x.children, out); else out.push(x as GameEvent); return out; };

/** What the room does, by kind: somebody has a card of yours, you were dealt one, a step asks otherwise, somebody came in, something is on you, you were hit at (blocked or not), its own rule says so. */
const KINDS: Partial<Record<GameEvent["e"], (e: never) => string | null>> = {
  cardMoved: (e: { by?: unknown }) => (e.by === undefined ? null : "took"),
  cardGained: () => "gave", rewritten: () => "grew", arrived: () => "came", stoodUp: () => "stood",
  status: (e: { unit: { unit: string }; delta: number }) => (e.unit.unit === "player" && e.delta > 0 ? "marked" : null),
  drunk: (e: { delta: number }) => (e.delta > 0 ? "drunk" : null),
  hit: (e: { target: { unit: string }; amount: number }) => (e.target.unit === "player" && e.amount > 0 ? "hit" : null),
  mech: (e: { ev: string }) => `rule:${e.ev}`,
};

/** The answer to somebody's move that costs the least: the card of the hand with the fewest symbols that will do. */
function poorest(state: GameState): Action | null {
  if (state.screen.screen !== "encounter") return null;
  const es = encSim({ game: noir, state, log: createLog(false) } as Parameters<typeof startEncounter>[0]);
  const all = es.enc.enemies.flatMap((e) => answersTo(es, e)).filter((x): x is Extract<Action, { t: "answer" }> => x.t === "answer" && x.card !== null);
  return all.sort((x, y) => effectiveSymbols(es, x.card!).length - effectiveSymbols(es, y.card!).length)[0] ?? null;
}

/** The game in which nobody can be stopped: how a turn goes in which he is let. */
const unanswered = (() => {
  const bare = (a: ActionDef): ActionDef => { const { answer: _, ...rest } = a; return rest; };
  const enemies = Object.fromEntries(Object.entries(noir.content.enemies).map(([id, e]) => [id, { ...e, pattern: { ...e.pattern, actions: e.pattern.actions.map(bare) } }]));
  return { ...noir, content: { ...noir.content, enemies } } as unknown as typeof noir;
})();

/** Every turn of a fight in which somebody could be given a card, played on from there both ways, each over DEALS deals: the health each costs.
 *  He is given what the player gives him, or the poorest card that will do as the turn ends; and let for this turn and no longer. */
function worth(from: GameState, bot: Bot, letting: Bot, tell: (o: object) => void): void {
  const DEALS = Number(process.env["DEALS"] ?? 4);
  const pick = (game: typeof noir, who: Bot, state: GameState): Action => legalAction(game, state, who.decide(observe(game, state), publicModel(game, state)).key)!.action;
  const choice = (state: GameState): Action => pick(noir, bot, state);
  const on = (state: GameState, a: Action, game = noir): GameState => { const r = step(game, state, a, { events: false }); if (!r.ok) throw new Error("rejected"); return r.state; };
  const id = from.screen.screen === "encounter" ? from.screen.enc.caseId : null;
  const here = (state: GameState) => (state.screen.screen === "encounter" && state.screen.enc.caseId === id ? state.screen.enc : null);
  const left = (state: GameState, first: Action | null): number => {
    let s = state;
    if (first !== null) s = on(s, first);
    else { const { turn } = here(s)!; letting.reset(); while (here(s)?.turn === turn) s = on(s, pick(unanswered, letting, s), unanswered); }
    for (let i = 0; i < 3000 && here(s) !== null; i++) s = on(s, choice(s));
    return Math.max(0, s.run.hp);
  };
  let state = from, open = 0;
  for (let i = 0; i < 3000 && here(state) !== null; i++) {
    const enc = here(state)!; const a = choice(state);
    if (poorest(state) !== null) open = enc.turn;
    const card = a.t === "answer" ? a : a.t === "endTurn" ? poorest(state) : null;
    if (card !== null && card.t === "answer") {
      const again = Array.from({ length: DEALS }, (_, k) => { const s = structuredClone(state) as { run: { seed: number } }; s.run.seed = (s.run.seed + k * 7919) >>> 0; return s as unknown as GameState; });
      const mean = (v: readonly number[]): number => Math.round((v.reduce((x, y) => x + y, 0) / v.length) * 10) / 10;
      const [givens, kepts] = [again.map((s) => left(s, card)), again.map((s) => left(s, null))];
      const [given, kept] = [mean(givens), mean(kepts)];
      tell({ turn: enc.turn, hp: state.run.hp, move: enc.enemies.find((e) => e.uid === card.enemy)!.intent!.action, card: state.run.deck[card.card!]?.card ?? null, steps: enc.progress.beats.flatMap((b) => b.steps).map((x) => `${x.key} ${x.filled ? "full" : x.placed}`).join(", "), given, kept, worth: Math.round((given - kept) * 10) / 10, own: a.t === "answer", dead: [givens.filter((x) => x === 0).length, kepts.filter((x) => x === 0).length] });
    } else if (a.t === "endTurn" && open === enc.turn) tell({ turn: enc.turn, spentIt: true });
    state = on(state, a);
  }
  tell({ over: true, turns: from.screen.screen === "encounter" ? open : 0, cost: from.run.hp - Math.max(0, state.run.hp) });
}

/** Plays the fight the state stands in to its end. */
function fight(from: GameState, bot: Bot, s: number): [GameState, Line] {
  let state = from;
  if (state.screen.screen !== "encounter") throw new Error("no fight");
  const id = state.screen.enc.caseId;
  const { day, act, hp: hp0 } = state.run;
  let asked = 0, askedOn = 0, answers = 0, landed = 0;
  let hp = hp0, turns = 1, plays = 0, spent = 0, most = 0, dead = 0, stood = hp0;
  const by: Record<string, number> = {}, first: Record<string, number> = {};
  const simOf = (at: GameState): EncSim => encSim({ game: noir, state: at, log: createLog(false) } as Parameters<typeof startEncounter>[0]);
  const ready = (es: EncSim): number[] => es.enc.enemies.filter((e) => aboutToAttack(es, e)).map((e) => e.uid);
  let shown = ready(simOf(state)), blows = shown.length, came = 0, down = 0;
  for (let i = 0; i < 6000; i++) {
    if (state.screen.screen !== "encounter" || state.screen.enc.caseId !== id) break;
    const { enc } = state.screen;
    turns = enc.turn;
    const legal = legalAction(noir, state, bot.decide(observe(noir, state), publicModel(noir, state)).key);
    if (legal === null) throw new Error("not legal");
    const a = process.env["ANSWER"] === "always" && legal.action.t === "endTurn" ? poorest(state) ?? legal.action : legal.action;
    if (process.env["TRACE"] === "1") console.error(`T${enc.turn} hp ${state.run.hp} block ${enc.player.block} energy ${enc.player.energy} | ${enc.enemies.map((e) => `${e.enemy} ${e.hp}`).join(", ")} | ${JSON.stringify(a)}`);
    if (enc.turn !== askedOn && enc.enemies.some((e) => answersTo(encSim({ game: noir, state, log: createLog(false) } as Parameters<typeof startEncounter>[0]), e).some((x) => x.t === "answer" && x.card !== null))) { asked++; askedOn = enc.turn; }
    if (a.t === "answer") answers++;
    if (a.t === "play") plays++;
    if (a.t === "endTurn") spent += (a.payload.match(/[0-9]+/g) ?? []).length;
    let swing: number[] = [];
    const r = step(noir, state, a, { events: true, betweenTurns: (es: EncSim) => void (swing = ready(es)) });
    if (!r.ok) throw new Error("rejected");
    const events = flat(r.events);
    const goesOn = r.state.screen.screen === "encounter" && r.state.screen.enc.caseId === id;
    if (a.t === "endTurn" || !goesOn) {
      const fell = new Set(events.flatMap((e) => (e.e === "defeated" ? [e.enemy as number] : [])));
      came += shown.filter((u) => swing.includes(u)).length;
      down += shown.filter((u) => !swing.includes(u) && (fell.has(u) || !enc.enemies.some((e) => e.uid === u))).length;
      shown = goesOn ? ready(simOf(r.state)) : []; blows += shown.length;
    }
    // Whose act each loss of health lies in; a loss outside them is bleeding's or a card's of yours.
    const walk = (xs: readonly unknown[], who: string): void => {
      for (const x of xs as { block?: string; label?: string; children?: unknown[] }[]) {
        if (x.children !== undefined) { walk(x.children, x.block === "enemyAct" || x.block === "sceneAct" ? x.label ?? who : who); continue; }
        const e = x as unknown as GameEvent;
        if (e.e === "hp" && e.unit.unit === "player" && e.delta < 0) { const k = e.cause === "bleeding" ? "bleeding" : who || "you"; by[k] = (by[k] ?? 0) - e.delta; }
      }
    };
    walk(r.events, "");
    // The dead cards that stay in the deck past the fight.
    dead += events.filter((e) => e.e === "cardGained" && e.lifetime !== "encounter" && noir.content.cards[e.def]?.type === "junk").length;
    hp = hpAfterFight(events, hp);
    // What a card of yours does as you play it is yours; a rule's own word is the room's whenever it comes.
    for (const e of events) { const kind = KINDS[e.e]?.(e as never) ?? null; if (kind !== null && (a.t === "endTurn" || kind.startsWith("rule:") || kind === "took")) first[kind] ??= enc.turn; }
    if (a.t === "endTurn" && events.some((e) => e.e === "rewritten" || e.e === "unplaced" || (e.e === "gold" && e.delta > 0 && enc.caseId === "bennys_envelope"))) landed++;
    if (a.t === "endTurn") { most = Math.max(most, stood - hp); stood = hp; }
    state = r.state;
  }
  const lost = state.screen.screen === "over" && state.run.hp <= 0;
  const c = caseDef(noir.content, id);
  return [state, { s, c: id, name: c.name, act, day, kind: kindOf(id), hp0, hp1: lost ? 0 : hp, max: from.run.maxHp, lost, turns, way: lost ? "lost" : state.run.lastEncounter?.way ?? "?", by, most, dead, plays, spent, deck: Object.values(state.run.deck).filter((x) => x.lifetime === "run").length, relics: from.run.relics.length, first, asked, answers, landed, blows, came, down }];
}

const hash = (id: string): number => [...id].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 1);

/** The run stands at this board, and the case begins. */
function begun(b: Board, id: string, deal = 0): GameState {
  const run = structuredClone(b.run) as { -readonly [K in keyof RunState]: RunState[K] };
  run.seed = seed((b.s * 7919 + b.day * 131 + hash(id) + deal * 104729) >>> 0);
  run.lastEncounter = null; run.difficulty = difficulty;
  const state = { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } } as unknown as GameState;
  const sim = { game: noir, state, log: createLog(false) } as Parameters<typeof startEncounter>[0];
  const def = caseDef(noir.content, id as CaseId);
  startEncounter(sim, { caseId: def.id, soured: false, street: def.street ? { act: run.act, day: run.day } : null });
  finishEndedEncounters(sim as never);
  return state;
}

const HOUSE = "the_ashworth_house";
const PIECES = ["bell", "candle", "chant", "chalk"];
/** The Ashworth House as this board's own pieces make it. */
const houseOf = (b: Board): string => {
  const held = PIECES.filter((k) => (b.run.kit ?? []).some((p) => p.kind === k));
  for (const k of PIECES) if (held.length < 2 && !held.includes(k)) held.push(k);
  return `${HOUSE}_${PIECES.filter((k) => held.includes(k)).join("_")}`;
};

function casesOf(what: string): string[] {
  const all = Object.values(noir.content.cases).filter((c) => c.act >= 2).map((c) => c.id as string);
  const once = [...new Set(all.map((id) => (id.startsWith(HOUSE) ? HOUSE : id)))];
  const actOf = (id: string): number => (id === HOUSE ? 3 : caseDef(noir.content, id as CaseId).act);
  return what.split(",").flatMap((w) => (w === "all" ? once : w === "act2" || w === "act3" ? once.filter((id) => actOf(id) === Number(w[3])) : ["opening", "midpoint", "late", "ordinary", "hard", "boss"].includes(w.slice(0, -1)) ? once.filter((id) => actOf(id) === Number(w.at(-1)) && (id === HOUSE ? "boss" : kindOf(id)) === w.slice(0, -1)) : [w]));
}

const print = (o: unknown): void => console.log(JSON.stringify(o));
const boardsIn = (file: string): Board[] => readFileSync(file, "utf8").trim().split("\n").map((l) => JSON.parse(l) as Board);

/** The boards a case is met with: those of its kind and act, a day's order across the runs, so that every N of them spread over the act. */
function boardsOf(all: readonly Board[], id: string): Board[] {
  const c = id === HOUSE ? null : caseDef(noir.content, id as CaseId);
  const act = c?.act ?? 3; const kind = c === null ? "boss" : kindOf(id);
  const near = all.filter((b) => b.act === act && b.kind === kind);
  // Where no run met one of its kind, the ordinary days beside it.
  const own = near.length > 0 ? near : all.filter((b) => b.act === act && b.kind === "ordinary" && (kind === "opening" ? b.day <= 2 : kind === "late" ? b.day >= 9 : true));
  return own.sort((a, b) => a.day - b.day || a.s - b.s);
}

/** Plays a run to its end, or past the last act asked for: a line a fight and one for the run, and its boards into `file`. */
function onward(from: GameState, bot: Bot, row: string, s: number, file: string): void {
  let state = from;
  const t0 = Date.now();
  for (let i = 0; i < 20000 && state.screen.screen !== "over" && state.run.act <= ACTS; i++) {
    if (state.screen.screen === "encounter") {
      const { act, day } = state.run; const c = state.screen.enc.caseId;
      appendFileSync(file, JSON.stringify({ s, row, act, day, c, kind: kindOf(c), run: state.run } satisfies Board) + "\n");
      const [after, line] = fight(state, bot, s);
      print({ row, ...line }); state = after; continue;
    }
    const r = step(noir, state, legalAction(noir, state, bot.decide(observe(noir, state), publicModel(noir, state)).key)!.action, { events: false });
    if (!r.ok) throw new Error("rejected");
    state = r.state;
  }
  print({ row, s, end: state.run.act > ACTS ? "past" : state.run.hp > 0 && state.screen.screen === "over" ? "won" : "lost", act: state.run.act, day: state.run.day, hp: state.run.hp, seconds: Math.round((Date.now() - t0) / 1000) });
}

const [mode, ...rest] = process.argv.slice(2);
if (mode === "take") {
  const [row, from, n, file] = rest as [string, string, string, string];
  const bot = player(row);
  for (const s of seedsOf("dev", Number(n), Number(from))) { bot.reset(); onward(newRun(noir, { seed: seed(s), difficulty }), bot, row, s, file); }
} else if (mode === "on") {
  const [row, taken, file] = rest as [string, string, string];
  const bot = player(row); const all = boardsIn(taken).filter((b) => b.act === 2 && b.row === row);
  for (const s of new Set(all.map((b) => b.s))) { const b = all.find((x) => x.s === s)!; bot.reset(); onward(begun(b, b.c), bot, row, s, file); }
} else if (mode === "play") {
  const [row, file, what, n, part = "0/1"] = rest as [string, string, string, string, string?];
  const [k, of] = part.split("/").map(Number) as [number, number];
  const bot = player(row); const all = boardsIn(file);
  casesOf(what).flatMap((id) => {
    const own = boardsOf(all, id);
    const from = hash(id) % own.length;
    // More fights than boards: every board again, dealt otherwise.
    return Array.from({ length: Number(n) }, (_, i) => {
      const deal = Math.floor(i / own.length); const take = Math.min(own.length, Number(n) - deal * own.length);
      return { id, deal, b: own[(from + Math.floor(((i % own.length) * own.length) / take)) % own.length]! };
    });
  }).filter((_, i) => i % of === k).forEach(({ id, b, deal }) => {
    bot.reset();
    const [, line] = fight(begun(b, id === HOUSE ? houseOf(b) : id, deal), bot, b.s);
    print({ row, ...line });
  });
} else if (mode === "worth") {
  const [row, file, what, n, part = "0/1"] = rest as [string, string, string, string, string?];
  const [k, of] = part.split("/").map(Number) as [number, number];
  const [bot, letting] = [player(row), player(row, unanswered)]; const own = boardsOf(boardsIn(file), what);
  // Spread over the act's days, as in play.
  for (let j = k; j < Math.min(own.length, Number(n)); j += of) {
    const i = Math.floor((j * own.length) / Math.min(own.length, Number(n)));
    bot.reset();
    worth(begun(own[i]!, what === HOUSE ? houseOf(own[i]!) : what), bot, letting, (o) => print({ row, c: what, board: i, day: own[i]!.day, ...o }));
  }
} else if (mode === "state") {
  const [file, id, k, move] = rest as [string, string, string, string | undefined];
  const own = boardsOf(boardsIn(file), id); const b = own[Number(k) % own.length]!;
  let state = begun(b, id === HOUSE ? houseOf(b) : id);
  const bot = player("quick");
  const about = (s: GameState): boolean => s.screen.screen === "encounter" && (move === undefined || s.screen.enc.enemies.some((e) => e.intent?.action === move));
  while (!about(state) && state.screen.screen === "encounter") state = step(noir, state, legalAction(noir, state, bot.decide(observe(noir, state), publicModel(noir, state)).key)!.action, { events: false }).state;
  if (state.screen.screen === "encounter") print(state); else console.error(`the fight was over before anybody did ${move}`);
} else if (mode === "sum") {
  const kinds = rest.includes("--kinds");
  const lines = rest.filter((x) => !x.startsWith("--")).flatMap((f) => readFileSync(f, "utf8").split("\n").filter((l) => l.startsWith("{")).map((l) => JSON.parse(l) as Line & { row: string; end?: string }));
  const ends = lines.filter((l) => l.end !== undefined);
  for (const row of [...new Set(ends.map((l) => l.row))]) { const r = ends.filter((l) => l.row === row); console.log(`${row}: won ${r.filter((l) => l.end === "won").length} of ${r.length}; ended in act 1/2/3: ${[1, 2, 3].map((a) => r.filter((l) => l.end === "lost" && l.act === a).length).join("/")}`); }
  const by = new Map<string, (Line & { row: string })[]>();
  for (const l of lines) if (l.end === undefined) { const k = `${l.row}|${l.act}|${kinds ? l.kind : `${l.kind}|${l.c.startsWith(HOUSE) ? HOUSE : l.c}`}`; by.set(k, [...(by.get(k) ?? []), l]); }
  const mean = (v: readonly number[]): number => v.reduce((a, b) => a + b, 0) / Math.max(1, v.length);
  const q = (v: readonly number[], p: number): number => [...v].sort((a, b) => a - b)[Math.min(v.length - 1, Math.floor(v.length * p))]!;
  const out = [...by].map(([k, v]) => {
    const cost = v.map((l) => l.hp0 - l.hp1); const src: Record<string, number> = {};
    for (const l of v) for (const [w, x] of Object.entries(l.by)) src[w] = (src[w] ?? 0) + x;
    const ways: Record<string, number> = {}; for (const l of v) ways[l.way] = (ways[l.way] ?? 0) + 1;
    return { k, asked: `asked ${v.reduce((a, l) => a + (l.asked ?? 0), 0)} answered ${v.reduce((a, l) => a + (l.answers ?? 0), 0)} landed ${v.reduce((a, l) => a + (l.landed ?? 0), 0)}  blows ${v.reduce((a, l) => a + (l.blows ?? 0), 0)} came ${v.reduce((a, l) => a + (l.came ?? 0), 0)} down ${v.reduce((a, l) => a + (l.down ?? 0), 0)}`, n: v.length, cost: mean(cost), q: `${q(cost, 0.25)}/${q(cost, 0.5)}/${q(cost, 0.75)}`, lost: v.filter((l) => l.lost).length, turns: mean(v.map((l) => l.turns)), arrive: mean(v.map((l) => l.hp0)), ways: Object.entries(ways).map(([w, x]) => `${w} ${x}`).join(" "), most: mean(v.map((l) => l.most)), dead: v.filter((l) => l.dead > 0).length, src: Object.entries(src).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([w, x]) => `${w} ${(x / v.length).toFixed(1)}`).join(", ") };
  }).sort((a, b) => a.k.split("|").slice(0, 2).join().localeCompare(b.k.split("|").slice(0, 2).join()) || a.cost - b.cost);
  for (const o of out) console.log(`${o.k.padEnd(52)} n ${String(o.n).padStart(3)}  cost ${o.cost.toFixed(1).padStart(5)} (${o.q})  lost ${o.lost}  turns ${o.turns.toFixed(1)}  ${o.asked}  arrive ${o.arrive.toFixed(0)}  worst turn ${o.most.toFixed(0)}  ${o.dead > 0 ? `dead card in ${o.dead}  ` : ""}${o.ways}  ${o.src}`);
} else if (mode === "first") {
  const lines = rest.flatMap((f) => readFileSync(f, "utf8").split("\n").filter((l) => l.startsWith("{")).map((l) => JSON.parse(l) as Line & { row: string; end?: string })).filter((l) => l.end === undefined);
  const by = new Map<string, Line[]>();
  for (const l of lines) { const k = `${l.act}|${l.kind}|${l.c.startsWith(HOUSE) ? HOUSE : l.c}`; by.set(k, [...(by.get(k) ?? []), l]); }
  const out = [...by].map(([k, v]) => {
    const kinds = [...new Set(v.flatMap((l) => Object.keys(l.first ?? {})))];
    const over = v.filter((l) => l.turns <= 2).length;
    const said = kinds.map((w) => { const at = v.map((l) => l.first?.[w]).filter((x) => x !== undefined); return { w, n: at.length, t: at.reduce((a, b) => a + b, 0) / at.length }; }).sort((a, b) => a.t - b.t || b.n - a.n);
    return { k, share: over / v.length, text: `over by T2 ${String(over).padStart(2)} of ${String(v.length).padEnd(3)} turns ${(v.reduce((a, l) => a + l.turns, 0) / v.length).toFixed(1)}  cost ${(v.reduce((a, l) => a + l.hp0 - l.hp1, 0) / v.length).toFixed(1).padStart(5)}  lost ${v.filter((l) => l.lost).length}  fists ${v.filter((l) => l.way === "passed").length}  | ${said.map((x) => `${x.w} T${x.t.toFixed(1)} (${x.n})`).join(", ")}` };
  }).sort((a, b) => b.share - a.share);
  for (const o of out) console.log(`${o.k.padEnd(50)} ${o.text}`);
} else if (mode === "page") {
  type Played = Line & { row: Row };
  /** A fight this long is one that a player could not end: it is no cost. */
  const UNENDED = 100;
  const read = (files: string): Played[] => files.split(",").flatMap((f) => readFileSync(f, "utf8").split("\n").filter((l) => l.startsWith("{")).map((l) => JSON.parse(l) as Played & { end?: string })).filter((l) => l.end === undefined && l.act > 1 && l.turns < UNENDED);
  const [before, after] = [read(rest[0]!), read(rest[1]!)];
  const id = (l: Line): string => (l.c.startsWith(HOUSE) ? HOUSE : l.c);
  const mean = (v: readonly number[]): number => v.reduce((a, b) => a + b, 0) / Math.max(1, v.length);
  const of = (all: readonly Played[], c: string, row?: Row): Played[] => all.filter((l) => id(l) === c && (row === undefined ? l.row !== "blind" : l.row === row));
  const cost = (v: readonly Played[]): number => mean(v.map((l) => l.hp0 - l.hp1));
  const health = (all: readonly Played[], c: string): string => (["blind", "habits", "careful"] as const).map((r) => { const v = of(all, c, r); return v.length === 0 ? "-" : String(Math.round(cost(v))); }).join(" / ");
  const ends = (v: readonly Played[]): string => ["cracked", "passed", "lost"].map((w) => [w, v.filter((l) => (w === "lost" ? l.lost : l.way === w && !l.lost)).length] as const).filter(([, n]) => n > 0).map(([w, n]) => `${w} ${n}`).join(", ");
  const cell = (all: readonly Played[], c: string): string => { const v = of(all, c); return v.length === 0 ? `${health(all, c)} | - | -` : `${health(all, c)} | ${mean(v.map((l) => l.turns)).toFixed(1)} | ${ends(v)}`; };
  console.log("| Fight | Act | Kind | Health before | Turns | Ends | Health now | Turns | Ends |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- |");
  const cases = [...new Map([...before, ...after].map((l) => [id(l), l])).values()];
  for (const l of cases.sort((a, b) => cost(of(after, id(a))) - cost(of(after, id(b))))) console.log(`| ${id(l) === HOUSE ? "Ashworth House" : l.name} | ${l.act} | ${l.kind} | ${cell(before, id(l))} | ${cell(after, id(l))} |`);
} else throw new Error("take, on, play, worth, sum, first or page: see the head of this file");
