// A core mechanic's share of the pool (BRIEF 5.33; row LN177; docs/yard/research/reference-mechanic-share.md): for each
// card and each trophy, the role it plays on each declared count, found by the engine and never read from a label
// (DESIGN 3.5). The research's roles, in the engine's terms:
//
// - makes: played on a fight where the count stands, the count rises (on any foe);
// - pays: played on that fight and on a copy with the count taken away, the two plays part on something else (a foe
//   out, a move made or not, health, the hand, another count, the objective, the fight's end, a play refused);
// - both: makes and pays;
// - multiplies: makes it by more where it stands higher (Catalyst, Raise the Stakes);
// - converts: pays it into another count;
// - cashes in: pays it by taking a foe out, raising the objective or ending the fight.
// Strict is makes, pays or both, as the research's strict. A card is probed on fights the plain player reached, put in
// the hand at the tier a card found in the run joins at, with energy to play it, at its first target, the count set where
// it stood at none.
//
// A card of a game that lays its cards in the turn's end (the defining module grows its payloads, as the loop probe
// reads such a game) has no play: it is laid alone, in each place the module lists for it, and what it does is read
// against the turn's end that lays nothing, since that end fires what stands and the foes act after it whatever is laid.
// It makes a count that stands higher at the turn's end, before the foes' turn, than with nothing laid; it pays where
// taking the count away changes its turn in a way it does not change the turn that lays nothing (ask delve
// A3-share-laid: the second game lays every card in its Work, so every card read "never playable on a probe").
//
// A trophy acts on a count when the plain player's own plays of a fight, played again with the trophy held, move the
// count otherwise (it makes it when it stands higher at a step). It cannot see a trophy that reads a count only at a
// moment those fights never reach, nor the leans and bears a reader judges (wide): a game states those in its plan.
// Nor can it see a card or a trophy pay a count that stood on no probe (`unstood`): no probe of a card (the card in the
// hand) or of a trophy (a fight's start) held it, and its `set` builds none. It names those counts rather than read
// their payers as none.

import type { Action, CardId, CardUid, EventBlock, Game, GameState, RelicId } from "@yard/core";
import { cloneState, contentHash, createCard, foundTier, gainPlace, legalActions, step } from "@yard/core";
import type { Bot } from "./bots.ts";
import type { CountRef, Move } from "./counts.ts";
import { atTurnEnd, countRefs, movesOf, readCount, withCount } from "./counts.ts";
import { playMeasuredRun } from "./harness.ts";
import { newStats } from "./metrics.ts";
import { simIn } from "./model.ts";

export type CardRole = "makes" | "pays" | "multiplies" | "converts" | "cashes";

/** One card's or trophy's roles on each count, by the count's key. */
export type Roles = Readonly<Record<string, readonly CardRole[]>>;

export type ShareReading = {
  readonly tool: "share";
  readonly contentHash: string;
  /** The probe fights' states: how many. */
  readonly probes: number;
  /** Each card kind of the pool (junk left out) and each trophy, with its roles; a card never playable on a probe is listed apart. */
  readonly cards: Readonly<Record<string, Roles>>;
  readonly unplayed: readonly string[];
  /**
   * Each count that stood on no probe: at none on every card's probe (the card in the hand) and every trophy's fight
   * start, its `set` raising it on none (the second game's Cairns, which its count throws down and never builds). A card
   * pays a count only where it stands, and a trophy's fights with it and without start alike, so nothing can be seen to
   * pay one of these: its payers are unread, not none (the review of ask delve A3-share-laid).
   */
  readonly unstood: readonly string[];
  readonly relics: Readonly<Record<string, Roles>>;
  /** Whether each card kind is a starter's. */
  readonly starter: readonly string[];
};

const total = (v: ReturnType<typeof readCount>): number => (v === null ? 0 : typeof v === "number" ? v : Object.values(v).reduce((a, b) => a + b, 0));

/**
 * The fight states probes are played on: each fight's turn starts, from the plain player's runs, at most `most`. Each run
 * holds `relics` from its start (Overrides.relics), as a run of a variant that starts with them.
 */
export function probeStates(game: Game, bot: Bot, seeds: readonly number[], difficulty: "hard" | "regular", most: number, relics: readonly string[] = []): { states: GameState[]; fights: { start: GameState; actions: Action[] }[] } {
  const states: GameState[] = [];
  const fights: { start: GameState; actions: Action[] }[] = [];
  for (const seed of seeds)
    playMeasuredRun(game, seed, bot, newStats(), {
      difficulty,
      cap: 20_000,
      tier0: "off",
      relics,
      onStep: (seen) => {
        const b = seen.before.screen;
        const a = seen.after.screen;
        if (a.screen === "encounter" && (b.screen !== "encounter" || b.enc.key !== a.enc.key)) fights.push({ start: cloneState(seen.after), actions: [] });
        if (b.screen === "encounter") fights.at(-1)?.actions.push(seen.action);
        if (a.screen === "encounter" && a.enc.pending === null && a.enc.turnState.played === 0 && (b.screen !== "encounter" || b.enc.turn !== a.enc.turn || b.enc.key !== a.enc.key)) states.push(cloneState(seen.after));
      },
    });
  // A spread of them, the first of each fight kept first.
  const stride = Math.max(1, Math.ceil(states.length / most));
  return { states: states.filter((_, i) => i % stride === 0).slice(0, most), fights };
}

/**
 * A copy of `s` with card `id` in the hand and energy to play it; its uid. The card joins at the tier a card found in the
 * run does (core `foundTier`, the starter's): at tier 0 the second game's cards were a tier below any its runs hold, and
 * a Pick below the seam's reach digs nothing (ask delve A3-share-laid).
 *
 * `held` false sets the run's trophies aside, and a card's role is one it shows both ways (`cardRoles`). A probe state is a
 * turn of the plain player's run, and a trophy that run holds is not the card's: held only, it was read as each card's own
 * (beast A4 r2: Running Commentary, a boss trophy, reads Hype on every card that frightens, so in a state holding it 104
 * card kinds read as paying and converting Hype where 5 did, and content.counts-explained read Hype with three starter
 * cards as its payers). Set aside only, what the trophies made of the fight stays while their rules go (only-skating's
 * Hold, from Slate Grip Tape, stays on a line the probe takes away and starts again without it), and every card kind read
 * as paying that line.
 */
function withCard(game: Game, s: GameState, id: CardId, held = true): { state: GameState; uid: number } {
  const copy = cloneState(s);
  if (copy.screen.screen !== "encounter") throw new Error("share: not a fight");
  if (!held) copy.run.relics = [];
  const uid = createCard(copy.run, id, foundTier(game), "encounter", gainPlace(copy));
  copy.screen.enc.piles.hand.push({ uid, paired: false });
  copy.screen.enc.player.energy = 99;
  return { state: copy, uid: Number(uid) };
}

/** The count where it stands for a probe: as it is, or raised to a quarter of the most the probes saw where it is at none. */
function standing(game: Game, s: GameState, c: CountRef, most: number): GameState {
  return total(readCount(game, s, c)) > 0 ? s : withCount(game, s, c, Math.max(1, Math.ceil(most / 4)));
}

/**
 * The legal plays of card `uid` on `s` a probe reads: the first; or, where the defining module says how its cards are
 * played (core mechanic.ts Plays), one of each way it lists, since what a card does there is what its way does.
 */
export function playsOf(game: Game, s: GameState, uid: number): Action[] {
  const all = legalActions(game, s).flatMap((l) => (l.action.t === "play" && Number(l.action.card) === uid ? [l.action] : []));
  return game.rules.mechanics.defining.plays === undefined ? all.slice(0, 1) : all;
}

/** How a probe plays a card: its action, and for a card laid in the turn's end, the end that lays nothing (`bare`). */
type Act = { readonly action: Action; readonly bare: Action | null };

/** Card `uid`'s acts on `s`: its plays (`playsOf`); else each turn's end that lays it alone (`laysOf`). */
function actsOf(game: Game, s: GameState, uid: number): Act[] {
  const plays = playsOf(game, s, uid);
  return plays.length > 0 ? plays.map((action) => ({ action, bare: null })) : laysOf(game, s, uid);
}

/**
 * Each end of the turn the defining module lists (its menu, then its search's seeds) that lays card `uid` alone, one for
 * each place it lists for it, with the end that lays nothing; a card of its kind and tier stands in for it where the
 * module lists one end for the two (the second game lists one row for two Picks on a block). Every place, not the first:
 * where a laid card goes is what it does there (the second game's last block is the seam's face, and a card that digs
 * digs only there). None where the module does not grow its payloads: a game whose cards are played, or spent in the
 * turn's end as the first game's are, is probed as it was. Ask delve A3-share-laid.
 */
function laysOf(game: Game, s: GameState, uid: number): Act[] {
  // Read, not `payloadsOf`, which throws for a module with no payloads.
  const p = game.rules.mechanics.defining.endTurn;
  if (p?.search.grow === undefined) return [];
  const es = simIn(game, s);
  const kind = (u: number): string => {
    const c = s.run.deck[u as CardUid];
    return c === undefined ? "" : `${c.card}:${c.tier}`;
  };
  const alone = (x: string): number | null => {
    const cards = p.cards(x);
    return cards.length === 1 ? Number(cards[0]) : null;
  };
  const ends = [...new Set([...p.menu(es), ...p.search.seeds(es, false)])].filter((x) => alone(x) !== null && p.problem(es, x) === null);
  const own = ends.filter((x) => alone(x) === uid);
  const bare: Action = { t: "endTurn", payload: p.none(es) };
  return (own.length > 0 ? own : ends.filter((x) => kind(alone(x)!) === kind(uid))).map((payload) => ({ action: { t: "endTurn", payload }, bare }));
}

/** A step taken and kept. */
type Taken = { readonly state: GameState; readonly events: readonly EventBlock[] };

/** The moves of count `c` on `action`: `a`, the action taken with the count as it stands, against it taken on `gone`, the count taken away. */
function movesOn(game: Game, action: Action, a: Taken, gone: GameState, refs: readonly CountRef[], c: CountRef): Move[] {
  const b = step(game, gone, action, { events: true });
  return movesOf(game, action, { ok: true, state: a.state, events: a.events }, b.ok ? { ok: true, state: b.state, events: b.events } : { ok: false }, refs, c);
}

/**
 * The moves of count `c` on the turn's end that lays nothing (`bare`), by kind and what each is on: what stands fires on
 * every turn's end and the foes act after it, so a count that guards the hero there moves every turn's end whatever is
 * laid, and none of that is a laid card's.
 */
function bareMoves(game: Game, bare: Action, state: GameState, gone: GameState, refs: readonly CountRef[], c: CountRef): Set<string> {
  const x = step(game, state, bare, { events: true });
  return new Set(x.ok ? movesOn(game, bare, x, gone, refs, c).map((m) => `${m.move} ${m.on}`) : []);
}

/** Whether `seen` holds a role `have` does not. */
const adds = (seen: ReadonlySet<CardRole>, have: ReadonlySet<CardRole>): boolean => [...seen].some((r) => !have.has(r));

/**
 * A card's roles on count `c` at probe state `s0`, the run's trophies held or set aside (`withCard`): whether it had an
 * act there, and its roles, null where no act of it stepped. A count that stood as it was probed is added to `stood`.
 */
function rolesAt(game: Game, id: CardId, s0: GameState, refs: readonly CountRef[], c: CountRef, most: number, held: boolean, stood: Set<string>): { readonly acted: boolean; readonly roles: Set<CardRole> | null } {
  const base = withCard(game, standing(game, s0, c, most), id, held);
  // Read with the card in the hand: a count a module shows only while a reader is in hand stands once one joins.
  if (total(readCount(game, base.state, c)) > 0) stood.add(c.key);
  const acts = actsOf(game, base.state, base.uid);
  const gone = withCount(game, base.state, c, 0);
  let bare: Set<string> | undefined;
  let roles: Set<CardRole> | null = null;
  for (const act of acts) {
    const a = step(game, base.state, act.action, { events: true });
    if (!a.ok) continue;
    roles ??= new Set<CardRole>();
    for (const r of riseRoles(game, base.state, act, a.state, id, c)) roles.add(r);
    // Taken away first: the play parts on something else; a laid card's turn, on what the turn laying nothing does not.
    const all = movesOn(game, act.action, a, gone, refs, c);
    const turns = act.bare === null ? null : (bare ??= bareMoves(game, act.bare, base.state, gone, refs, c));
    const moves = turns === null ? all : all.filter((m) => !turns.has(`${m.move} ${m.on}`));
    if (moves.length > 0) roles.add("pays");
    if (moves.some((m) => m.move === "count")) roles.add("converts");
    if (moves.some((m) => m.move === "out" || m.move === "objective" || m.move === "ends")) roles.add("cashes");
  }
  return { acted: acts.length > 0, roles };
}

/**
 * A card's roles on every count, over the probe states; each count that stood as the card was probed is added to `stood`.
 * A role is the card's where it shows at a probe state both with the run's trophies held and with them set aside.
 */
function cardRoles(game: Game, id: CardId, states: readonly GameState[], refs: readonly CountRef[], most: ReadonlyMap<string, number>, stood: Set<string>): Roles | null {
  const out = new Map<string, Set<CardRole>>();
  // Playable at all on a probe (with the counts as they stood), whatever counts the game declares.
  let played = states.some((s0) => {
    const base = withCard(game, s0, id);
    return actsOf(game, base.state, base.uid).length > 0;
  });
  for (const s0 of states) {
    for (const c of refs) {
      const m = most.get(c.key) ?? 1;
      const held = rolesAt(game, id, s0, refs, c, m, true, stood);
      if (held.acted) played = true;
      if (held.roles === null) continue;
      const roles = out.get(c.key) ?? new Set<CardRole>();
      if (adds(held.roles, roles)) {
        const apart = rolesAt(game, id, s0, refs, c, m, false, stood).roles ?? new Set<CardRole>();
        for (const r of held.roles) if (apart.has(r)) roles.add(r);
      }
      out.set(c.key, roles);
    }
  }
  return played ? Object.fromEntries([...out].map(([k, v]) => [k, [...v].sort()])) : null;
}

/** Whether an act from `before` to `after` makes count `c` (it rises), and multiplies it (it rises more where it stands twice as high). */
function riseRoles(game: Game, before: GameState, act: Act, after: GameState, id: CardId, c: CountRef): CardRole[] {
  if (act.bare !== null) return laidRiseRoles(game, before, act.action, act.bare, c);
  const was = readCount(game, before, c);
  const now = after.screen.screen === "encounter" ? readCount(game, after, c) : null;
  const rise = now === null ? 0 : riseOf(was, now);
  if (rise <= 0) return [];
  const high = withCard(game, withCount(game, before, c, doubled(was)), id);
  // The same play there: at the same foe and in the same way, else the first.
  const plays = playsOf(game, high.state, high.uid);
  const same = plays.find((p) => act.action.t === "play" && p.t === "play" && p.target === act.action.target && p.how === act.action.how) ?? plays[0];
  const h = same === undefined ? null : step(game, high.state, same, { events: true });
  return h !== null && h.ok && h.state.screen.screen === "encounter" && riseOf(readCount(game, high.state, c), readCount(game, h.state, c)) > rise ? ["makes", "multiplies"] : ["makes"];
}

/**
 * A laid card's makes and multiplies: the count at the turn's end, before the foes' turn, above where the end laying
 * nothing (`bare`) leaves it; and above by more with the count standing twice as high, the card laid in the same place.
 */
function laidRiseRoles(game: Game, before: GameState, laid: Action, bare: Action, c: CountRef): CardRole[] {
  const rise = (s: GameState): number => {
    const x = atTurnEnd(game, s, laid, [c])?.get(c.key);
    const y = atTurnEnd(game, s, bare, [c])?.get(c.key);
    return x === undefined || y === undefined ? 0 : riseOf(y, x);
  };
  const r = rise(before);
  if (r <= 0) return [];
  return rise(withCount(game, before, c, doubled(readCount(game, before, c)))) > r ? ["makes", "multiplies"] : ["makes"];
}

/**
 * Whether card `id` makes count `c` with a reader of it, `beside`, held in the hand: a count a module shows only while a
 * reader is in hand (the third game's big noise) reads 0 on every probe with the card alone, so no card made it (ask
 * beast T4-gated-makers, and through it T5-noise-order: the plain player could not see which cards to play first).
 */
function gatedRoles(game: Game, id: CardId, beside: CardId, states: readonly GameState[], c: CountRef, most: number): CardRole[] {
  const out = new Set<CardRole>();
  // As `cardRoles`: a rise is the card's where it shows with the run's trophies held and with them set aside.
  const rises = (s0: GameState, held: boolean): Set<CardRole> => {
    const base = withCard(game, standing(game, withCard(game, s0, beside, held).state, c, most), id);
    const at = new Set<CardRole>();
    for (const act of actsOf(game, base.state, base.uid)) {
      const a = step(game, base.state, act.action, { events: true });
      if (a.ok) for (const r of riseRoles(game, base.state, act, a.state, id, c)) at.add(r);
    }
    return at;
  };
  for (const s0 of states) {
    const held = rises(s0, true);
    if (adds(held, out)) {
      const apart = rises(s0, false);
      for (const r of held) if (apart.has(r)) out.add(r);
    }
    if (out.has("multiplies")) break;
  }
  return [...out];
}

/** How much a count rose from `a` to `b` (summed over the foes on both). */
function riseOf(a: ReturnType<typeof readCount>, b: ReturnType<typeof readCount>): number {
  if (a === null || b === null) return 0;
  if (typeof a === "number" && typeof b === "number") return b - a;
  if (typeof a === "number" || typeof b === "number") return 0;
  let up = 0;
  for (const [k, v] of Object.entries(b)) if (a[Number(k)] !== undefined) up += Math.max(0, v - a[Number(k)]!);
  return up;
}

/** Twice the count as it stands: each foe's, or the number. */
function doubled(v: ReturnType<typeof readCount>): number | ReadonlyMap<number, number> {
  if (v === null) return 2;
  if (typeof v === "number") return Math.max(2, v * 2);
  return new Map(Object.entries(v).map(([k, n]) => [Number(k), Math.max(2, n * 2)]));
}

/** What a fight step leaves that a trophy can change: the fight's units and the modules' state, the trophies left out. */
const fightOf = (s: GameState): string => (s.screen.screen === "encounter" ? JSON.stringify([s.run.hp, s.screen.enc.player, s.screen.enc.enemies, s.screen.enc.mech ?? null, s.screen.enc.piles.hand]) : s.screen.screen);

/**
 * The steps of a fight a trophy is held in, for one count: those the trophy acted on (the same step from the same state,
 * the trophy set aside, leaves the fight otherwise) and that raised the count (without the trophy, so a rise the trophy
 * makes is not read as one it hears), those it acted on alone, and those that raised the count alone.
 */
type Coincide = { both: number; acted: number; rose: number };

/** Each fight's own plays played again from `start` with the trophy held and without: the steps where the two part, and each step's count. */
function replay(game: Game, start: GameState, relic: RelicId, actions: readonly Action[], c: CountRef): { readonly parted: number; readonly up: boolean; readonly down: boolean } {
  let plain = start;
  let held = cloneState(start);
  held.run.relics = [...held.run.relics, relic];
  let parted = 0;
  let up = false;
  let down = false;
  for (const a of actions) {
    const p = step(game, plain, a, { events: false });
    const h = step(game, held, a, { events: false });
    if (!p.ok || !h.ok) break;
    plain = p.state;
    held = h.state;
    if (fightOf(plain) !== fightOf(held)) parted++;
    if (plain.screen.screen !== "encounter" || held.screen.screen !== "encounter") break;
    const x = total(readCount(game, plain, c));
    const y = total(readCount(game, held, c));
    if (y > x) up = true;
    if (y < x) down = true;
  }
  return { parted, up, down };
}

/**
 * A fight's own plays played again from `start` with the trophy held, each step also taken from the same state with the
 * trophy set aside: for each count, the steps by whether the trophy acted on them and whether they raised the count
 * (`Coincide`), added into `into`.
 */
function hearing(game: Game, start: GameState, relic: RelicId, actions: readonly Action[], refs: readonly CountRef[], into: Map<string, Coincide>): void {
  let held = cloneState(start);
  held.run.relics = [...held.run.relics, relic];
  for (const a of actions) {
    if (held.screen.screen !== "encounter") return;
    const h = step(game, held, a, { events: false });
    if (!h.ok) return;
    const without = cloneState(held);
    without.run.relics = without.run.relics.filter((r) => r !== relic);
    const x = step(game, without, a, { events: false });
    if (x.ok && x.state.screen.screen === "encounter" && h.state.screen.screen === "encounter") {
      const acted = fightOf(x.state) !== fightOf(h.state);
      for (const c of refs) {
        const rose = total(readCount(game, x.state, c)) > total(readCount(game, held, c));
        if (!acted && !rose) continue;
        const co = into.get(c.key) ?? { both: 0, acted: 0, rose: 0 };
        if (acted && rose) co.both++;
        else if (acted) co.acted++;
        else co.rose++;
        into.set(c.key, co);
      }
    }
    held = h.state;
  }
}

/**
 * A trophy's roles: each fight's own plays played again with it held and without, the count standing from the start (as
 * it stood, or set to a quarter of the most the probes saw) and taken away. It makes the count where the count stands
 * higher with it; it pays (reads or spends it) where it lowers the count, or where it changes the fight on more steps
 * with the count standing than with it taken away.
 *
 * It also pays a count it acts on as the count rises (the reference's Charon's Ashes and Dead Branch, which the research
 * counts as paying exhaust: "whenever you exhaust a card"): over all its fights, most of the steps it acts on raise the
 * count, and it acts on most of the steps that raise it. Such a trophy acts alike with the count standing and taken away
 * at the fight's start, so the comparison above never sees it (beast A4 r2: Gift Bag's Block and The Prize Wheel's draw
 * as each card is used up read as acting on nothing, and content.core-share read one trophy on the Giveaway's count).
 */
function relicRoles(game: Game, relic: RelicId, fights: readonly { start: GameState; actions: readonly Action[] }[], refs: readonly CountRef[], most: ReadonlyMap<string, number>, stood: Set<string>): Roles {
  const out = new Map<string, Set<CardRole>>();
  const heard = new Map<string, Coincide>();
  for (const f of fights) {
    if (f.start.run.relics.includes(relic)) continue;
    hearing(game, f.start, relic, f.actions, refs, heard);
    for (const c of refs) {
      const start = standing(game, f.start, c, most.get(c.key) ?? 1);
      if (total(readCount(game, start, c)) > 0) stood.add(c.key);
      const on = replay(game, start, relic, f.actions, c);
      const off = replay(game, withCount(game, f.start, c, 0), relic, f.actions, c);
      const roles = out.get(c.key) ?? new Set<CardRole>();
      if (on.up) roles.add("makes");
      if (on.down || on.parted > off.parted) roles.add("pays");
      if (roles.size > 0) out.set(c.key, roles);
    }
  }
  for (const [k, h] of heard) if (h.both > h.acted && h.both > h.rose) out.set(k, new Set([...(out.get(k) ?? []), "pays"]));
  return Object.fromEntries([...out].map(([k, v]) => [k, [...v].sort()]));
}

/** Every card kind's and trophy's roles on the game's declared counts. */
export function readShare(game: Game, bot: Bot, o: { readonly seeds: readonly number[]; readonly difficulty: "hard" | "regular"; readonly probes: number; readonly relicFights: number; readonly relics?: readonly string[] }): ShareReading {
  const refs = countRefs(game);
  const { states, fights } = probeStates(game, bot, o.seeds, o.difficulty, o.probes, o.relics);
  const most = new Map<string, number>();
  for (const s of states) for (const c of refs) most.set(c.key, Math.max(most.get(c.key) ?? 0, total(readCount(game, s, c))));
  const stood = new Set<string>();
  const cards: Record<string, Roles> = {};
  const unplayed: string[] = [];
  const starter = new Set<string>(game.content.starterDeck);
  for (const [id, def] of Object.entries(game.content.cards)) {
    if (def.type === "junk") continue;
    const r = cardRoles(game, id as CardId, states, refs, most, stood);
    if (r === null) unplayed.push(id);
    else cards[id] = r;
  }
  // A count a card reads: each card that did not make it alone probed again with that reader in the hand.
  for (const c of refs) {
    const reader = Object.keys(cards).sort().find((id) => (cards[id]![c.key] ?? []).includes("pays"));
    if (reader === undefined) continue;
    for (const [id, r] of Object.entries(cards)) {
      if (id === reader || (r[c.key] ?? []).includes("makes")) continue;
      const add = gatedRoles(game, id as CardId, reader as CardId, states, c, most.get(c.key) ?? 1);
      if (add.length > 0) cards[id] = { ...r, [c.key]: [...new Set([...(r[c.key] ?? []), ...add])].sort() };
    }
  }
  const relics: Record<string, Roles> = {};
  const some = fights.slice(0, o.relicFights);
  for (const id of Object.keys(game.content.relics)) relics[id] = relicRoles(game, id as RelicId, some, refs, most, stood);
  const unstood = states.length === 0 ? [] : refs.map((c) => c.key).filter((k) => !stood.has(k));
  return { tool: "share", contentHash: contentHash(game.content), probes: states.length, cards, unplayed, unstood, relics, starter: [...starter].filter((x) => Object.hasOwn(cards, x) || unplayed.includes(x)) };
}
