// The mechanic's contract (DESIGN 6.1; docs/yard/harness/X4-contract.md; ledger L9, L62). The gate of the stage that
// builds the mechanic in text (T4); the mechanic stage's gate (T3) names it, and its session reads the mechanic
// document against the same contract, because the modules this check loads are T4's to write.
//
// It reads the game's plan (`yard/games/<id>/bible/plan.ts`) and the game's rules: the plan names a defining module
// and a risk module; each is the game's, with its role; each fits the contract's types (the members its role needs,
// each a function where given); the risk module's declared writes name nothing of the defining module's; the plan
// names three or more distinct growth systems (L9); neither module is one the chassis lends every new game (the first
// game's, which the scaffold's pack carries), so the game's own modules are the ones loaded. Then a probe plays three
// runs' first turns with the engine's guard on, each turn ending on a payload the module lists or grows, chosen at
// random, so the risk module hears real turn ends and bills: the guard stops a risk hook that writes the defining
// module's state (L62), the modules' state must stay plain JSON, and the defining module's progress, where it states
// one, never falls inside a fight. X4b: every card has words at every tier (its face's, or a module's cardText); an
// enemy's word to a module names one that takes it; at each step the modules' leaf value is a finite number that
// changes nothing; and each run's board takes the modules' acts between fights, the first listed each time, under the
// same guard, until none is listed, so a risk module that writes the defining module's state between fights fails
// (L62) and so does one that would never let the day end. A game with no plan has not reached T4: the check is blind
// and says so. The X4b check: the value is read at the leaf each probed end of the turn makes (a won fight's too), the
// acts between fights on every board a run reaches, and a fourth run is the sim's greedy player's, which earns what a
// module sells between fights where random turns earn nothing. X4c: a module's word for a tier names every tier to the
// top; a cleared-room say states a bound from 1 to CLEARED_MOST, and on a copy of every fight state the probe reaches the
// room is felled until it ends, under the same guard, so a say that never lets it end, or a risk module's that writes
// the defining module's state, fails; an enemy's mend names whom it mends. HG: the members the second game's T5 added
// (an offer's words, the run line, hit words, a typed turn read back, the elite lead's word) and the forecast hold where
// a break would be silent; a fifth walk ends each turn on its loudest payload, and the room is felled at each leaf too,
// so the risk module's say is heard with something told or owed. HS: a defining module whose `grow` adds a card in one
// order only (after the cards laid, or before them) fails, read by the sim's planted pairs on the game's own first turns
// (packages/sim/src/grow-order.ts; WHY.md ask 1, LN90): the search's beam prunes a set-up laid first or a pay-off laid
// second, and every measure that player makes is wrong.

import type { Check, Fault, Game, Plan, Verdict } from "../types.ts";
import type { Action, CardId, CardUid, GameEvent, GameState, LogEntry, Op } from "../../../packages/core/src/index.ts";

type Mod = Game["rules"]["mechanics"]["defining"];

const fault = (code: string, path: string, message: string, row: "L9" | "L62" | null = null): Fault => ({ code, path, message, row, fix: null });

/** Each member the module gives that must be a function, and is not. */
function notFunctions(m: Mod, path: string): Fault[] {
  const out: Fault[] = [];
  const fn = (v: unknown, where: string) => {
    if (v !== undefined && typeof v !== "function") out.push(fault("mechanic.type", `${path}.${where}`, `${where} is given and is not a function`));
  };
  for (const k of ["check", "init", "canPlay", "amountNow", "relicWorth", "cardWorth", "fellToWin", "beforeBlock", "draw", "keepsBlock", "keepsHand", "intentHidden", "coming", "progress", "value", "cardText", "tierWord", "hitWords", "scales", "observe", "narrate", "tell"] as const) fn(m[k], k);
  for (const k of ["turnStart", "turnEnd", "afterDraw"] as const) fn(m.hooks?.[k], `hooks.${k}`);
  if (m.run !== undefined) for (const k of ["init", "close", "carried"] as const) fn(m.run[k], `run.${k}`);
  if (m.hub !== undefined) for (const k of ["menu", "apply"] as const) fn(m.hub[k], `hub.${k}`);
  if (m.hub?.leave !== undefined) fn(m.hub.leave.worth, "hub.leave.worth");
  if (m.enemyOp !== undefined) for (const k of ["apply", "text"] as const) fn(m.enemyOp[k], `enemyOp.${k}`);
  if (m.cleared !== undefined) fn(m.cleared.say, "cleared.say");
  if (m.handChoice !== undefined) for (const k of ["take", "words", "pick"] as const) fn(m.handChoice[k], `handChoice.${k}`);
  if (m.endTurn !== undefined) {
    for (const k of ["none", "menu", "problem", "name", "cards", "read", "forecast"] as const) fn(m.endTurn[k], `endTurn.${k}`);
    fn(m.endTurn.search?.seeds, "endTurn.search.seeds");
    fn(m.endTurn.search?.grow, "endTurn.search.grow");
  }
  if (!Array.isArray(m.writes) || !m.writes.every((w) => typeof w === "string")) out.push(fault("mechanic.type", `${path}.writes`, "writes is not a list of names"));
  if (typeof m.secondWay !== "boolean") out.push(fault("mechanic.type", `${path}.secondWay`, "secondWay is not true or false"));
  return out;
}

/**
 * The faults of the plan's modules against the game's rules and the contract's types. `lent` are the modules the
 * chassis lends a game that has not written its own (the first game's, in the scaffold's pack): none for the first game.
 */
export function contractFaults(game: Game, plan: Plan, lent: readonly Mod[] = []): Fault[] {
  const out: Fault[] = [];
  const named = plan.mechanics;
  if (named === undefined) return [fault("mechanic.plan", plan.source, "the plan names no mechanic: it names its defining module and its risk module (`mechanics`)")];
  const { defining, risk } = game.rules.mechanics;
  if (named.risk === undefined) out.push(fault("mechanic.plan", `${plan.source}.mechanics.risk`, "the plan names no risk module"));
  if (defining?.id !== named.defining) out.push(fault("mechanic.load", "rules.mechanics.defining", `the plan's defining module is ${named.defining}; the game's rules give ${defining?.id ?? "none"}`));
  if (named.risk !== undefined && risk?.id !== named.risk) out.push(fault("mechanic.load", "rules.mechanics.risk", `the plan's risk module is ${named.risk}; the game's rules give ${risk?.id ?? "none"}`));
  for (const [role, m] of [["defining", defining], ["risk", risk]] as const)
    if (m !== undefined && lent.includes(m)) out.push(fault("mechanic.load", `rules.mechanics.${role}`, `the game's ${role} module is the first game's ${m.id}, which the scaffold's pack carries: the game's own module is not loaded (content/index.ts, rules.mechanics)`));
  if (defining !== undefined) {
    if (defining.role !== "defining") out.push(fault("mechanic.type", "rules.mechanics.defining.role", `the defining module's role is ${defining.role}`));
    if (defining.endTurn === undefined) out.push(fault("mechanic.type", "rules.mechanics.defining.endTurn", "the defining module offers no end-turn payload, so no turn could end"));
    out.push(...notFunctions(defining, "rules.mechanics.defining"));
    for (const f of defining.check?.(game) ?? []) out.push(fault(`mechanic.${defining.id}.${f.code}`, f.path, f.message));
  }
  if (risk !== undefined) {
    if (risk.role !== "risk") out.push(fault("mechanic.type", "rules.mechanics.risk.role", `the risk module's role is ${risk.role}`));
    if (risk.endTurn !== undefined) out.push(fault("mechanic.type", "rules.mechanics.risk.endTurn", "a risk module offers no end-turn payload: it has no action"));
    out.push(...notFunctions(risk, "rules.mechanics.risk"));
    for (const f of risk.check?.(game) ?? []) out.push(fault(`mechanic.${risk.id}.${f.code}`, f.path, f.message));
    if (defining !== undefined && (risk.writes ?? []).some((w) => w === defining.id || w.startsWith(`${defining.id}.`)))
      out.push(fault("mechanic.risk-writes", "rules.mechanics.risk.writes", `the risk module ${risk.id} declares a write of the defining module ${defining.id}'s state`, "L62"));
  }
  // An enemy's word to a module (X4b) names one of the game's modules that takes it: else the engine throws mid-fight.
  const takes = new Set([defining, risk].filter((m) => m?.enemyOp !== undefined).map((m) => m!.id));
  for (const e of Object.values(game.content.enemies))
    for (const a of e.pattern.actions)
      for (const op of opsOf(a.effect))
        if (op.op === "mech" && !takes.has(op.id ?? "")) out.push(fault("mechanic.enemy-op", `enemies.${e.id}.${a.id}`, `${e.name}'s ${a.name} speaks to the module ${op.id}, which takes no enemy's operation (enemyOp)`));
  // Distinct names: a system written twice, or a blank name, is not another system.
  const growth = new Set((plan.growth ?? []).map((g) => g.trim().toLowerCase()).filter((g) => g !== ""));
  if (growth.size < 3) out.push(fault("mechanic.growth", `${plan.source}.growth`, `the plan names ${growth.size} distinct growth systems; three or more multiply (L9)`, "L9"));
  return out;
}

/**
 * X4c, where a break would be silent: a module's word for a tier is a word at every tier from 0 to the game's top (an
 * empty one prints "Pick ()"); a cleared-room say holds a room open a bounded number of times, a whole number from 1 to
 * CLEARED_MOST (one past it would hold a fight that does not end); an enemy's or a Scene's mend names whom it mends (an
 * enemy the game has, or the actor itself, which a Scene is not), or it mends no one.
 */
async function newMemberFaults(game: Game): Promise<Fault[]> {
  const core = await import("../../../packages/core/src/index.ts");
  const out: Fault[] = [];
  for (const m of core.modulesOf(game)) {
    const path = `rules.mechanics.${m.role}`;
    if (m.tierWord !== undefined)
      for (let tier = 0; tier <= core.topTier(game); tier++) {
        const w = m.tierWord(tier);
        if (w === null) continue;
        if (typeof w === "string" && w.trim() !== "") continue;
        out.push(fault("mechanic.tier-word", `${path}.tierWord`, `the module ${m.id} gives tier ${tier} no word: a card there would read by an empty name`));
        break;
      }
    const most = m.cleared?.most;
    if (most !== undefined && !(Number.isInteger(most) && most >= 1 && most <= core.CLEARED_MOST))
      out.push(fault("mechanic.cleared", `${path}.cleared.most`, `the module ${m.id} may hold a cleared room open ${most} times: a whole number from 1 to ${core.CLEARED_MOST}, or the fight need never end`));
  }
  const mends = (who: string, where: string, effect: readonly Op[], scene: boolean) => {
    for (const op of core.opsIn(effect)) {
      if (op.op !== "mend") continue;
      const t = (op as { readonly target?: { readonly sel?: string; readonly enemy?: string } }).target;
      const names = t?.sel === "self" ? !scene : t?.sel === "named" && t.enemy !== undefined && game.content.enemies[t.enemy as never] !== undefined;
      if (!names) out.push(fault("mechanic.mend", where, `${who}'s mend names no one it can mend: the actor itself (an enemy, not a Scene) or an enemy the game has`));
    }
  };
  for (const e of Object.values(game.content.enemies)) for (const a of e.pattern.actions) mends(`${e.name}'s ${a.name}`, `enemies.${e.id}.${a.id}`, a.effect, false);
  for (const c of Object.values(game.content.cases)) for (const a of c.scene.pattern?.actions ?? []) mends(`${c.name}'s Scene's ${a.name}`, `cases.${c.id}.scene.${a.id}`, a.effect, true);
  // HG (ask T5-contract-members): a module's words for an attack's hit word, for every hit word the game's enemies use,
  // are a clause or nothing (an empty one prints "hits 8, ,"); the game's word for an elite's lead is a word.
  const flags = new Set<string>();
  for (const e of Object.values(game.content.enemies))
    for (const a of e.pattern.actions)
      for (const op of core.opsIn(a.effect)) for (const f of (op as { readonly flags?: readonly string[] }).flags ?? []) flags.add(f);
  for (const m of core.modulesOf(game)) {
    if (m.hitWords === undefined) continue;
    for (const flag of flags) {
      const w = m.hitWords(game, flag);
      if (w === null || (typeof w === "string" && w.trim() !== "")) continue;
      out.push(fault("mechanic.hit-words", `rules.mechanics.${m.role}.hitWords`, `the module ${m.id} words the hit word ${flag} as ${JSON.stringify(w)}: a clause, or null for a word it does not read`));
    }
  }
  const lead: unknown = (game.words as { readonly eliteLead?: unknown } | undefined)?.eliteLead;
  if (lead !== undefined && (typeof lead !== "string" || lead.trim() === "")) out.push(fault("mechanic.words", "words.eliteLead", `the game's word for an elite's lead is ${JSON.stringify(lead)}: a word, or none for the chassis's`));
  return out;
}

/** The operations of an effect, those inside an `if` included. */
function opsOf(effect: readonly { readonly op: string }[]): { readonly op: string; readonly id?: string }[] {
  return effect.flatMap((op) => {
    const branches = op as { readonly op: string; readonly then?: readonly { readonly op: string }[]; readonly else?: readonly { readonly op: string }[] };
    return op.op === "if" ? [...opsOf(branches.then ?? []), ...opsOf(branches.else ?? [])] : [op];
  });
}

/**
 * The cards with no words at some tier (X4b): neither a module (Mechanic.cardText) nor the card's own face says what it
 * does, so the hand, the deck, rewards, the wiki and the client would show it blank. Junk always has words.
 */
async function wordlessCards(game: Game): Promise<Fault[]> {
  const core = await import("../../../packages/core/src/index.ts");
  const tc = { game, combat: null };
  const out: Fault[] = [];
  for (const def of Object.values(game.content.cards)) {
    if (def.type === "junk") continue;
    for (let tier = 0; tier <= core.topTier(game); tier++) {
      if (core.cardTextAt(tc, def, tier).trim() !== "") continue;
      out.push(fault("mechanic.card-words", `cards.${def.id}`, `${def.name} has no words at tier ${tier}: its face does nothing and no module words it (Mechanic.cardText)`));
      break;
    }
  }
  return out;
}

/** Whether a value is plain JSON: what a save keeps and the engine's clone copies as it is. */
function plainJson(v: unknown): boolean {
  if (v === null || typeof v === "boolean" || typeof v === "string") return true;
  if (typeof v === "number") return Number.isFinite(v);
  if (Array.isArray(v)) return v.every(plainJson);
  if (typeof v !== "object") return false;
  const proto = Object.getPrototypeOf(v) as unknown;
  return (proto === Object.prototype || proto === null) && Object.values(v).every(plainJson);
}

/** The modules' public events of a log, in order. */
function flatMech(entries: readonly LogEntry[]): Extract<GameEvent, { readonly e: "mech" }>[] {
  return entries.flatMap((x) => ("block" in x ? flatMech(x.children) : x.e === "mech" ? [x] : []));
}

/** A small seeded generator, so the probe plays the same turns each time. */
function seeded(n: number): () => number {
  let a = n >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Three runs' first turns under the engine's L62 guard. On a fight's turn it plays a listed card half the time, and
 * otherwise ends the turn on a payload the module lists, grown at random while the module grows it, so the defining
 * module emits what it emits in play and the risk module hears it and bills. After each step the modules' state must be
 * plain JSON.
 */
/** The search's growth in every order (X4-contract.md "Growth in every order"): a module that grows one way fails. */
async function growthFaults(game: Game): Promise<Fault[]> {
  const { growthOrderFaults } = await import("../../../packages/sim/src/index.ts");
  try {
    return growthOrderFaults(game).map((f) => fault(f.code, f.path, f.message));
  } catch (e) {
    return [fault("mechanic.probe", "rules.mechanics.defining.endTurn.search", `the growth probe threw: ${e instanceof Error ? e.message : String(e)}`)];
  }
}

/**
 * The cards the risk module reads (asks beast T4-probe-dares, T4-probe-held): its data under the module's id, or the
 * module's operation in a face (the third game's dares).
 */
export function riskCardsOf(game: Game): CardId[] {
  const risk = game.rules.mechanics.risk;
  if (risk === undefined) return [];
  const calls = (x: unknown): boolean =>
    Array.isArray(x) ? x.some(calls) : typeof x === "object" && x !== null ? ((x as Record<string, unknown>)["op"] === "mech" && (x as Record<string, unknown>)["id"] === risk.id) || Object.values(x).some(calls) : false;
  return Object.values(game.content.cards).filter((c) => (c as { readonly mech?: Readonly<Record<string, unknown>> }).mech?.[risk.id] !== undefined || ("base" in c && (calls(c.base) || calls(c.upgraded)))).map((c) => c.id);
}

/** The game the probe's risk walks start from: every card the risk module reads added to the starter, or the game as it is. */
export function riskDeck(game: Game): Game {
  const cards = riskCardsOf(game);
  return cards.length === 0 ? game : { ...game, content: { ...game.content, starterDeck: [...game.content.starterDeck, ...cards] } };
}

async function probe(game: Game): Promise<Fault[]> {
  const core = await import("../../../packages/core/src/index.ts");
  const payloads = core.payloadsOf(game);
  const { defining } = game.rules.mechanics;
  /** The defining module's progress in the fight on screen, or null outside a fight or for a module that states none. */
  const progressOf = (s: GameState): number | null => {
    const progress = defining.progress;
    if (progress === undefined || s.screen.screen !== "encounter" || s.screen.enc.outcome !== null) return null;
    return progress(core.encSim({ game, state: s, log: core.createLog(false) }), core.mechState(core.encSim({ game, state: s, log: core.createLog(false) }), defining));
  };
  /**
   * The modules' worth at a leaf of the fight on screen (X4b `value`): a finite number, read without changing the state.
   * A lost leaf is not read (the sim's evaluate never asks it); a won one is.
   */
  const valueFault = (s: GameState): Fault | null => {
    if (s.screen.screen !== "encounter" || s.screen.enc.outcome === "loss" || s.run.hp <= 0) return null;
    const before = JSON.stringify(s);
    const v = core.mechValue(core.encSim({ game, state: s, log: core.createLog(false) }));
    if (JSON.stringify(s) !== before) return fault("mechanic.value", "rules.mechanics", `a module's value changed the state it read${s.screen.enc.outcome === "victory" ? " at a won leaf" : ""}: the search's leaf would play a state no step made`);
    return Number.isFinite(v) ? null : fault("mechanic.value", "rules.mechanics", `the modules' value is ${v}${s.screen.enc.outcome === "victory" ? " at a won leaf" : ""}, not a finite number of HP`);
  };
  /**
   * The leaf a search values after this end of the turn (sim turn-search leafValue): the turn ended and the enemy turn
   * played on a copy, a fight won by it included, where no step's state ever shows the module's state (the screen has
   * moved on). X4b check: a value that wrote its state, or was no number, only at a won leaf passed.
   */
  const leafFault = (s: GameState, payload: string): Fault | null => {
    if (s.screen.screen !== "encounter") return null;
    const leaf = core.cloneState(s);
    core.endTurnThroughEnemyTurn(core.encSim({ game, state: leaf, log: core.createLog(false) }), payload);
    // HG (the X4c check's open 1): the room is felled at the leaf too, where what the turn's end told or owed still
    // waits (the next turn's start brings it), so a say that writes only when it has something to bring is heard.
    return valueFault(leaf) ?? clearedFault(leaf);
  };
  /**
   * The modules' acts between fights on a board of this run (X4b `hub`), under the engine's L62 guard: from the board,
   * each listed act in turn (X4b check: taking only the first, the defining module's, spent what the risk module's act
   * waited on, so the risk module's was never taken), then the first listed each time, as the sim's run policy takes
   * them: a module that still lists one after 64 takes would never let the day end.
   */
  const hubFault = (from: GameState): Fault | null => {
    const board: GameState = { ...core.cloneState(from), screen: { screen: "board" } };
    // HG (ask T5-contract-members): an offer's name is words, its price words or "" where it asks nothing, and what it gives a sentence or nothing.
    for (const { offer } of core.hubOffers(game, board.run)) {
      const words = (v: unknown) => typeof v === "string" && v.trim() !== "";
      if (!words(offer.name) || (offer.price !== "" && !words(offer.price)) || (offer.gives !== undefined && !words(offer.gives)))
        return fault("mechanic.hub-offer", "rules.mechanics", `an offer between fights is named ${JSON.stringify(offer.name)} at ${JSON.stringify(offer.price)}${offer.gives === undefined ? "" : `, giving ${JSON.stringify(offer.gives)}`}: its name is words, its price words or "", and what it gives a sentence or nothing`);
    }
    const listed = core.legalActions(game, board).filter((l) => l.action.t === "mech");
    for (const first of listed) {
      let s = board;
      let take = first;
      for (let k = 0; k < 64; k++) {
        const r = core.step(game, s, take.action);
        if (!r.ok) return fault("mechanic.hub", "rules.mechanics", `the engine refused ${take.key}, which the board listed`);
        s = r.state;
        const next = core.legalActions(game, s).find((l) => l.action.t === "mech");
        if (next === undefined) break;
        if (k === 63) return fault("mechanic.hub", "rules.mechanics", "a module still lists an act between fights after 64 taken in a row: the day could never end");
        take = next;
      }
    }
    return null;
  };
  /**
   * X4c: the room of the fight on screen felled on a copy, every written wave spent and the fight ordinary (so no last
   * wave comes again), again and again while a module's say brings someone in: it must end within the contract's bound.
   * The say runs under the engine's L62 guard, as in play.
   */
  const sayers = core.modulesOf(game).filter((m) => m.cleared !== undefined);
  const clearedFault = (s: GameState): Fault | null => {
    if (sayers.length === 0 || s.screen.screen !== "encounter" || s.screen.enc.outcome !== null || s.screen.enc.pending !== null) return null;
    const copy = core.cloneState(s);
    const es = core.encSim({ game, state: copy, log: core.createLog(false) });
    (es.enc as { tier: string }).tier = "normal";
    for (const w of es.enc.waves) w.came = Math.max(1, w.came);
    // The contract's ceiling, not the module's own word for its bound: no module holds a room more than CLEARED_MOST times.
    const rounds = sayers.length * core.CLEARED_MOST + 1;
    for (let k = 0; k < rounds; k++) {
      // The room felled as the game's own rules fell it (ask beast T4-cleared-stays): a game whose defining module keeps
      // a foe at 0 removes it itself (core defeatEnemies), so health at 0 and a settle cleared nothing there and the
      // say was never heard; the probe failed there at its first state, and none of its walks ran.
      if (core.staysAtZero(game)) core.defeatEnemies(es, es.enc.enemies.map((e) => e.uid), "killed");
      else {
        for (const e of es.enc.enemies) e.hp = 0;
        core.settle(es);
      }
      if (es.enc.outcome !== null || es.enc.enemies.length === 0) return null;
    }
    return fault("mechanic.cleared", "rules.mechanics", `a cleared room was held open ${rounds} times in one fight: a module's say never let it end`);
  };
  /**
   * HG (ask T5-contract-members): what the run line says a module's run state carries (`run.carried`) is words or
   * nothing, read without changing the run.
   */
  const carriedFault = (s: GameState): Fault | null => {
    for (const m of core.modulesOf(game)) {
      const carried = m.run?.carried;
      if (carried === undefined) continue;
      const before = JSON.stringify(s.run);
      const w: unknown = carried(game, core.mechRunState(s.run, m));
      if (JSON.stringify(s.run) !== before) return fault("mechanic.carried", `rules.mechanics.${m.role}.run.carried`, `the module ${m.id}'s run line changed the run it read`);
      if (w !== null && typeof w !== "string") return fault("mechanic.carried", `rules.mechanics.${m.role}.run.carried`, `the module ${m.id}'s run line is ${JSON.stringify(w)}: words, or null for nothing`);
    }
    // HG (ask T5-chassis-text 1): the arrivals a module told and has not brought in are a count, read without a write
    // (a risk module's under the engine's L62 guard, as the observation reads it).
    if (s.screen.screen === "encounter") {
      const es = core.encSim({ game, state: core.cloneState(s), log: core.createLog(false) });
      for (const m of core.modulesOf(game)) {
        if (m.coming === undefined) continue;
        const before = JSON.stringify(es.enc.mech ?? null);
        const n: unknown = m.coming(es, core.mechState(es, m));
        if (JSON.stringify(es.enc.mech ?? null) !== before) return fault("mechanic.coming", `rules.mechanics.${m.role}.coming`, `the module ${m.id}'s count of what it told changed the state it read`);
        if (!(Number.isInteger(n) && (n as number) >= 0)) return fault("mechanic.coming", `rules.mechanics.${m.role}.coming`, `the module ${m.id} says ${JSON.stringify(n)} arrivals it told are coming: a whole number from 0`);
      }
    }
    return null;
  };
  const protocol = await import("../../../packages/protocol/src/index.ts");
  /**
   * HG (asks T5-contract-members, T5-forecast-member), for an end of the turn the probe takes: its forecast (where the
   * module states one) is a list of fires, each at a place, of a card of the run, at a tier of the game, counted from 1,
   * the same when read twice; and a turn the module takes and does not list, typed in its own name's words, reads back as
   * the same cards (`read`, where the module states one: the text game takes it so).
   */
  const payloadFault = (s: GameState, payload: string): Fault | null => {
    if (s.screen.screen !== "encounter") return null;
    const es = core.encSim({ game, state: s, log: core.createLog(false) });
    if (payloads.forecast !== undefined) {
      const fires = core.payloadForecast(es, payload);
      const where = "rules.mechanics.defining.endTurn.forecast";
      if (!Array.isArray(fires)) return fault("mechanic.forecast", where, `the forecast of "${payload}", a turn the module takes, is ${JSON.stringify(fires)}: a list of what it fires`);
      // Ask delve A1-forecast-bounds: a place of -1 where the module says what it is (`before`), and a tier from 0 with no
      // top (a module may raise a card past the game's top tier); the course's thing beside it and its edges under
      // Temper failed here though its rules make them.
      const least = payloads.before === undefined ? 0 : -1;
      const odd = fires.find((f) => !(Number.isInteger(f.at) && f.at >= least && s.run.deck[f.card] !== undefined && Number.isInteger(f.tier) && f.tier >= 0 && Number.isInteger(f.times) && f.times >= 1));
      if (odd !== undefined) return fault("mechanic.forecast", where, `the forecast of "${payload}" holds the fire ${JSON.stringify(odd)}: a place from ${least}${least < 0 ? ` (-1: ${payloads.before})` : " (a module that fires before its first place says what -1 is in `endTurn.before`)"}, a card of the run, a tier from 0, and a count from 1`);
      if (JSON.stringify(core.payloadForecast(es, payload)) !== JSON.stringify(fires)) return fault("mechanic.forecast", where, `the forecast of "${payload}" differs when read twice on one state: what is shown would not be what happens`);
    }
    if (payloads.read !== undefined && !payloads.menu(es).includes(payload)) {
      const card = (uid: CardUid): string => {
        const inst = s.run.deck[uid];
        return inst === undefined ? `card #${uid}` : core.cardOnScreen(game, core.defOf(game, s.run, uid), inst.tier, uid);
      };
      const name = payloads.name(payload, card);
      const obs = core.observe(game, s);
      const r = protocol.parseCommand(name, protocol.actionNames(obs), obs, game);
      const got = r.ok && r.legal.action.t === "endTurn" ? r.legal.action.payload : null;
      if (got === null || payloads.problem(es, got) !== null || JSON.stringify(payloads.cards(got)) !== JSON.stringify(payloads.cards(payload)))
        return fault("mechanic.read", "rules.mechanics.defining.endTurn.read", `the turn "${name}", which the module takes and does not list, typed as it names it, reads ${r.ok ? r.legal.key : `as nothing (${r.error})`}`);
    }
    return null;
  };
  /** A random action of the probe: a listed act between fights or card half the time, else a listed payload grown at random. */
  const randomly = (next: () => number) => (s: GameState): Action | undefined => {
    const pickOf = <T>(xs: readonly T[]): T => xs[Math.floor(next() * xs.length)]!;
    const legal = core.legalActions(game, s);
    const ends = legal.filter((l) => l.action.t === "endTurn");
    const plays = legal.filter((l) => l.action.t === "play");
    const hub = legal.filter((l) => l.action.t === "mech");
    if (hub.length > 0 && next() < 0.5) return pickOf(hub).action;
    if (plays.length > 0 && next() < 0.5) return pickOf(plays).action;
    if (ends.length > 0) {
      const es = core.encSim({ game, state: s, log: core.createLog(false) });
      let payload = (pickOf(ends).action as { readonly payload: string }).payload;
      for (let g = 0; g < 8 && payloads.search.grow !== undefined && next() < 0.7; g++) {
        const more = payloads.search.grow(es, payload).filter((p) => payloads.problem(es, p) === null);
        if (more.length === 0) break;
        payload = pickOf(more);
      }
      return { t: "endTurn", payload };
    }
    return (legal.find((l) => l.action.t === "follow") ?? legal[0])?.action;
  };
  /**
   * The sim's greedy player, whose leaf reads the modules' `value`: it earns what a module sells between fights (delve's
   * ore for the forge), which random turns never do, so the boards after its fights list the acts a random run never
   * reaches. X4b check: an act listed only once something was earned passed the probe unread, L62 and the endless list
   * alike.
   */
  const sim = await import("../../../packages/sim/src/index.ts");
  const greedily = (): ((s: GameState) => Action | undefined) => {
    const bot = sim.makeBot(game, { bot: "greedy" });
    bot.reset();
    return (s) => core.legalAction(game, s, bot.decide(core.observe(game, s), sim.publicModel(game, s)).key)?.action;
  };
  /**
   * HG (the X4c check's open 1: on the second game the probe's walks never passed a mark of its risk module, so its say
   * never had anything told or owed to bring): a walk that ends each turn on the payload, of the module's seeds and the
   * first growths of the two best, whose leaf leaves the risk module the least value (the most told or owed against the
   * player), and of those the one whose turn end makes the defining module's loudest public events (what the risk
   * module hears), so it reaches what the risk module bills.
   */
  const { risk } = game.rules.mechanics;
  const loudness = (s: GameState, payload: string): readonly [number, number] => {
    const leaf = core.cloneState(s);
    const log = core.createLog(true);
    const es = core.encSim({ game, state: leaf, log });
    core.endTurnThroughEnemyTurn(es, payload);
    const heard = flatMech(log.take()).filter((e) => e.by === defining.id).reduce((n, e) => n + Math.abs(e.n), 0);
    const owed = risk?.value === undefined || leaf.screen.screen !== "encounter" ? 0 : risk.value(core.encSim({ game, state: leaf, log: core.createLog(false) }), core.mechState(core.encSim({ game, state: leaf, log: core.createLog(false) }), risk));
    return [owed, -heard];
  };
  const loudly = (s: GameState): Action | undefined => {
    const legal = core.legalActions(game, s);
    if (!legal.some((l) => l.action.t === "endTurn")) return (legal.find((l) => l.action.t === "follow") ?? legal[0])?.action;
    const es = core.encSim({ game, state: s, log: core.createLog(false) });
    const ok = (p: string) => payloads.problem(es, p) === null;
    const rank = (ps: readonly string[]) =>
      [...new Set(ps)]
        .filter(ok)
        .map((p) => ({ p, k: loudness(s, p) }))
        .sort((a, b) => a.k[0] - b.k[0] || a.k[1] - b.k[1]);
    const seeds = rank(payloads.search.seeds(es, false).slice(0, 16));
    const grown = payloads.search.grow === undefined ? [] : rank(seeds.slice(0, 2).flatMap((x) => payloads.search.grow!(es, x.p).slice(0, 8)));
    const best = [...seeds, ...grown].sort((a, b) => a.k[0] - b.k[0] || a.k[1] - b.k[1])[0];
    return { t: "endTurn", payload: best?.p ?? payloads.none(es) };
  };
  /**
   * Asks beast T4-probe-dares and T4-probe-held: the walks started from the starter, which holds no card of the risk
   * module, so no dare was taken, lost or billed while the probe watched; and none held what the defining module lets in
   * across a turn, so a progress that falls when the held burst out was never read. Two walks start with every card the
   * risk module reads in the deck (its data under the module's id, or the module's operation in a face): one played by
   * the greedy player, one that plays cards and ends every turn on the empty payload (`none`: nothing done against what
   * comes in, so it is held and bursts).
   */
  const riskCards = riskCardsOf(game);
  const risky = riskDeck(game);
  const holding = (s: GameState): Action | undefined => {
    const legal = core.legalActions(game, s);
    const play = legal.find((l) => l.action.t === "play");
    if (play !== undefined) return play.action;
    if (!legal.some((l) => l.action.t === "endTurn")) return (legal.find((l) => l.action.t === "follow") ?? legal[0])?.action;
    return { t: "endTurn", payload: payloads.none(core.encSim({ game, state: s, log: core.createLog(false) })) };
  };
  /**
   * The general fault of ask beast T4-probe-held: a rule that breaks only where the module's state is held across turns
   * and then let go (the pen's progress counted the held and fell when they burst out). This walk plays every card it
   * can, ends two turns on the empty payload (what is let in is held), then one on the loudest (it is let go), and again.
   */
  const holdThenLet = (): ((s: GameState) => Action | undefined) => {
    let ends = 0;
    return (s: GameState): Action | undefined => {
      const a = holding(s);
      if (a === undefined || a.t !== "endTurn") return a;
      ends++;
      return ends % 3 === 0 ? loudly(s) : a;
    };
  };
  /**
   * Ask beast T4-probe-held on a game whose beaten things stay: holdThenLet plays every card, so everything is in the
   * module's hold when it lets go, and on the third game the turn that let go shut the door on all of it and won the
   * fight, 24 times of 24: a progress that falls as the state is let go was never read inside a fight. This walk plays
   * cards only until the turn's end lists a payload other than the empty one (something is held to be let go), so the
   * foes not yet held stand apart, ends turns on the empty payload, and once two have ended so in a row, ends the first
   * turn after on that other payload where the fight goes on after it (a progress is read inside a fight), and again.
   */
  const heldThenLet = (): ((s: GameState) => Action | undefined) => {
    let inRow = 0;
    let fight = "";
    return (s: GameState): Action | undefined => {
      const legal = core.legalActions(game, s);
      const key = s.screen.screen === "encounter" ? s.screen.enc.key : "";
      if (key !== fight) {
        fight = key;
        inRow = 0;
      }
      const end = legal.filter((l) => l.action.t === "endTurn").map((l) => l.action as Extract<Action, { readonly t: "endTurn" }>);
      if (end.length === 0) return (legal.find((l) => l.action.t === "follow") ?? legal[0])?.action;
      const none = payloads.none(core.encSim({ game, state: s, log: core.createLog(false) }));
      const other = end.find((a) => a.payload !== none);
      const play = legal.find((l) => l.action.t === "play");
      if (other === undefined && play !== undefined) return play.action;
      const after = other === undefined || inRow < 2 ? null : core.step(game, s, other);
      if (after !== null && after.ok && after.state.screen.screen === "encounter") {
        inRow = 0;
        return other!;
      }
      inRow++;
      return { t: "endTurn", payload: none };
    };
  };
  /**
   * Ask last-train T4-l62-probe-heat: every walk played decks whose defining module's counts stayed at their start (the
   * train's Heat, which no starter card makes), so a risk module that writes the defining module's state only when it is
   * above its start (the verifier's ash, taking 1 Heat only while Heat was above 0) passed, caught only by the engine's
   * own L62 comparison inside another check. A walk raises each count the defining module declares (core CountDef.set)
   * by RAISED above what it reads as each of its turns starts, so a write made only from a raised state is made here.
   */
  const RAISED = 3;
  const raise = (from: GameState): GameState => {
    const counts = defining.counts ?? [];
    if (counts.length === 0 || from.screen.screen !== "encounter" || from.screen.enc.outcome !== null) return from;
    const s = core.cloneState(from);
    const es = core.encSim({ game, state: s, log: core.createLog(false) });
    const st = core.mechState(es, defining);
    if (st === null) return from;
    for (const c of counts) {
      const now = c.read(es, st as never);
      if (typeof now === "number") c.set(es, st as never, now + RAISED);
      else for (const e of es.enc.enemies) c.set(es, st as never, (now[e.uid as number] ?? 0) + RAISED, e.uid);
    }
    return s;
  };
  const walks: { readonly runSeed: number; readonly steps: number; readonly choose: (s: GameState) => Action | undefined; readonly start?: Game; readonly raised?: true }[] = [
    ...[1, 2, 3].map((runSeed) => ({ runSeed, steps: 80, choose: randomly(seeded(runSeed)) })),
    { runSeed: 1, steps: 300, choose: greedily() },
    { runSeed: 2, steps: 80, choose: loudly },
    { runSeed: 6, steps: 160, choose: holdThenLet() },
    ...(riskCards.length === 0 ? [] : [{ runSeed: 4, steps: 300, choose: greedily(), start: risky }, { runSeed: 5, steps: 160, choose: holding, start: risky }, { runSeed: 7, steps: 160, choose: holdThenLet(), start: risky }]),
    // Three runs each: on the third game one run in three met a fight it could let go of with a foe still standing.
    ...[8, 9, 10].map((runSeed) => ({ runSeed, steps: 160, choose: heldThenLet() })),
    ...(riskCards.length === 0 ? [] : [11, 12, 13].map((runSeed) => ({ runSeed, steps: 160, choose: heldThenLet(), start: risky }))),
    ...((defining.counts ?? []).length === 0 ? [] : [14, 15].map((runSeed) => ({ runSeed, steps: 160, choose: greedily(), raised: true as const }))),
  ];
  try {
    for (const { runSeed, steps, choose, start, raised } of walks) {
      let s = core.newRun(start ?? game, { seed: core.seed(runSeed), difficulty: "regular" });
      let turnSeen = "";
      const hubbed = hubFault(s);
      if (hubbed !== null) return [hubbed];
      for (let i = 0; i < steps && s.screen.screen !== "over"; i++) {
        // Every board of the run, not only its first: a module's acts may open once something is earned.
        if (s.screen.screen === "board") {
          const h = hubFault(s);
          if (h !== null) return [h];
        }
        if (raised === true && s.screen.screen === "encounter" && s.screen.enc.phase === "player") {
          const at = `${s.screen.enc.key}:${s.screen.enc.turn}`;
          if (at !== turnSeen) s = raise(s);
          turnSeen = at;
        }
        const before = progressOf(s);
        const valued = valueFault(s) ?? clearedFault(s) ?? carriedFault(s);
        if (valued !== null) return [valued];
        const action = choose(s);
        if (action === undefined) break;
        if (action.t === "endTurn") {
          const leaf = leafFault(s, action.payload) ?? payloadFault(s, action.payload);
          if (leaf !== null) return [leaf];
        }
        const r = core.step(game, s, action);
        if (!r.ok) return [fault("mechanic.probe", "rules.mechanics", `the engine refused ${core.actionKey(action)} in the probe`)];
        s = r.state;
        const after = progressOf(s);
        if (after !== null && (after < 0 || after > 1)) return [fault("mechanic.progress", "rules.mechanics.defining.progress", `the defining module's progress is ${after}, outside 0 to 1`)];
        if (before !== null && after !== null && after < before - 1e-9)
          return [fault("mechanic.progress", "rules.mechanics.defining.progress", `the defining module's progress fell from ${before} to ${after} inside a fight, after ${core.actionKey(action)}: nothing a foe or the risk module does lowers it`)];
        const mech = { run: s.run.mech, fight: s.screen.screen === "encounter" ? s.screen.enc.mech : undefined };
        if (!plainJson(mech.run ?? null) || !plainJson(mech.fight ?? null))
          return [fault("mechanic.json", "rules.mechanics", "a module's state is not plain JSON (a save keeps only that, and the engine's clone copies only that)")];
      }
    }
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return [fault(message.startsWith("L62") ? "mechanic.risk-wrote" : "mechanic.probe", "rules.mechanics", message, message.startsWith("L62") ? "L62" : null)];
  }
  return [];
}

const check: Check = {
  id: "mechanic.contract",
  rows: ["L9", "L62"],
  level: "engine",
  cls: "gate",
  side: { is: "advice", why: "the mechanic's shape the measures read" },
  stages: ["T4"],
  plants: ["mechanic.risk-writes-defining", "mechanic.held-falls"],
  async run(game, ctx): Promise<Verdict> {
    const base = { check: check.id, stamp: ctx.stamp };
    const { existsSync } = await import("node:fs");
    const { planPath } = await import("../../cmd/check.ts");
    if (ctx.plan.mechanics === undefined && !existsSync(planPath(ctx.gameId, ctx.root))) {
      return { ...base, state: "blind", examined: 0, evidence: `${ctx.gameId} has not reached T4: it has no plan (yard/games/${ctx.gameId}/bible/plan.ts, which T4 writes before its modules), so there is no module to read against the contract` };
    }
    const { DEFAULT_GAME } = await import("../../../packages/core/src/index.ts");
    const { caseModule, drinkModule } = await import("../../../packages/mechanics/src/index.ts");
    const faults = contractFaults(game, ctx.plan, ctx.gameId === DEFAULT_GAME ? [] : [caseModule, drinkModule]);
    if (faults.length === 0) faults.push(...(await wordlessCards(game)), ...(await newMemberFaults(game)));
    if (faults.length === 0) faults.push(...(await probe(game)));
    if (faults.length === 0) faults.push(...(await growthFaults(game)));
    const { defining, risk } = game.rules.mechanics;
    const examined = 2 + (ctx.plan.growth?.length ?? 0);
    const evidence = `plan ${ctx.plan.source}: defining ${defining.id}, risk ${risk?.id ?? "none"}, growth ${(ctx.plan.growth ?? []).join(", ") || "none"}; ${faults.length === 0 ? "both fit the contract and the probe ran clean" : `${faults.length} faults`}`;
    return faults.length === 0 ? { ...base, state: "pass", examined, evidence } : { ...base, state: "fail", examined, evidence, faults };
  },
};

export default check;
