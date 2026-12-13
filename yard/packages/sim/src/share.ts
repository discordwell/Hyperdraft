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
// the hand with energy to play it, at its first target, the count set where it stood at none.
//
// A trophy acts on a count when the plain player's own plays of a fight, played again with the trophy held, move the
// count otherwise (it makes it when it stands higher at a step). It cannot see a trophy that reads a count only at a
// moment those fights never reach, nor the leans and bears a reader judges (wide): a game states those in its plan.

import type { Action, CardId, Game, GameState, RelicId } from "@yard/core";
import { cloneState, contentHash, createCard, gainPlace, legalActions, step } from "@yard/core";
import type { Bot } from "./bots.ts";
import type { CountRef } from "./counts.ts";
import { countRefs, movesOf, readCount, withCount } from "./counts.ts";
import { playMeasuredRun } from "./harness.ts";
import { newStats } from "./metrics.ts";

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
  readonly relics: Readonly<Record<string, Roles>>;
  /** Whether each card kind is a starter's. */
  readonly starter: readonly string[];
};

const total = (v: ReturnType<typeof readCount>): number => (v === null ? 0 : typeof v === "number" ? v : Object.values(v).reduce((a, b) => a + b, 0));

/** The fight states probes are played on: each fight's turn starts, from the plain player's runs, at most `most`. */
export function probeStates(game: Game, bot: Bot, seeds: readonly number[], difficulty: "hard" | "regular", most: number): { states: GameState[]; fights: { start: GameState; actions: Action[] }[] } {
  const states: GameState[] = [];
  const fights: { start: GameState; actions: Action[] }[] = [];
  for (const seed of seeds)
    playMeasuredRun(game, seed, bot, newStats(), {
      difficulty,
      cap: 20_000,
      tier0: "off",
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

/** A copy of `s` with card `id` in the hand and energy to play it; its uid. */
function withCard(game: Game, s: GameState, id: CardId): { state: GameState; uid: number } {
  const copy = cloneState(s);
  if (copy.screen.screen !== "encounter") throw new Error("share: not a fight");
  const uid = createCard(copy.run, id, 0, "encounter", gainPlace(copy));
  copy.screen.enc.piles.hand.push({ uid, paired: false });
  copy.screen.enc.player.energy = 99;
  return { state: copy, uid: Number(uid) };
}

/** The count where it stands for a probe: as it is, or raised to a quarter of the most the probes saw where it is at none. */
function standing(game: Game, s: GameState, c: CountRef, most: number): GameState {
  return total(readCount(game, s, c)) > 0 ? s : withCount(game, s, c, Math.max(1, Math.ceil(most / 4)));
}

/** The first legal play of card `uid` on `s`. */
function playOf(game: Game, s: GameState, uid: number): Action | null {
  return legalActions(game, s).find((l) => l.action.t === "play" && Number(l.action.card) === uid)?.action ?? null;
}

/** A card's roles on every count, over the probe states. */
function cardRoles(game: Game, id: CardId, states: readonly GameState[], refs: readonly CountRef[], most: ReadonlyMap<string, number>): Roles | null {
  const out = new Map<string, Set<CardRole>>();
  // Playable at all on a probe (with the counts as they stood), whatever counts the game declares.
  let played = states.some((s0) => {
    const base = withCard(game, s0, id);
    return playOf(game, base.state, base.uid) !== null;
  });
  for (const s0 of states) {
    for (const c of refs) {
      const base = withCard(game, standing(game, s0, c, most.get(c.key) ?? 1), id);
      const play = playOf(game, base.state, base.uid);
      if (play === null) continue;
      played = true;
      const roles = out.get(c.key) ?? new Set<CardRole>();
      const a = step(game, base.state, play, { events: true });
      if (!a.ok) continue;
      for (const r of riseRoles(game, base.state, play, a.state, id, c)) roles.add(r);
      // Taken away first: the play parts on something else.
      const gone = withCount(game, base.state, c, 0);
      const b = step(game, gone, play, { events: true });
      const moves = movesOf(game, play, { ok: true, state: a.state, events: a.events }, b.ok ? { ok: true, state: b.state, events: b.events } : { ok: false }, refs, c);
      if (moves.length > 0) roles.add("pays");
      if (moves.some((m) => m.move === "count")) roles.add("converts");
      if (moves.some((m) => m.move === "out" || m.move === "objective" || m.move === "ends")) roles.add("cashes");
      out.set(c.key, roles);
    }
  }
  return played ? Object.fromEntries([...out].map(([k, v]) => [k, [...v].sort()])) : null;
}

/** Whether a play from `before` to `after` makes count `c` (it rises), and multiplies it (it rises more where it stands twice as high). */
function riseRoles(game: Game, before: GameState, play: Action, after: GameState, id: CardId, c: CountRef): CardRole[] {
  const was = readCount(game, before, c);
  const now = after.screen.screen === "encounter" ? readCount(game, after, c) : null;
  const rise = now === null ? 0 : riseOf(was, now);
  if (rise <= 0) return [];
  const high = withCard(game, withCount(game, before, c, doubled(was)), id);
  const hp = playOf(game, high.state, high.uid);
  const h = hp === null ? null : step(game, high.state, hp, { events: true });
  return h !== null && h.ok && h.state.screen.screen === "encounter" && riseOf(readCount(game, high.state, c), readCount(game, h.state, c)) > rise ? ["makes", "multiplies"] : ["makes"];
}

/**
 * Whether card `id` makes count `c` with a reader of it, `beside`, held in the hand: a count a module shows only while a
 * reader is in hand (the third game's big noise) reads 0 on every probe with the card alone, so no card made it (ask
 * beast T4-gated-makers, and through it T5-noise-order: the plain player could not see which cards to play first).
 */
function gatedRoles(game: Game, id: CardId, beside: CardId, states: readonly GameState[], c: CountRef, most: number): CardRole[] {
  const out = new Set<CardRole>();
  for (const s0 of states) {
    const base = withCard(game, standing(game, withCard(game, s0, beside).state, c, most), id);
    const play = playOf(game, base.state, base.uid);
    if (play === null) continue;
    const a = step(game, base.state, play, { events: true });
    if (!a.ok) continue;
    for (const r of riseRoles(game, base.state, play, a.state, id, c)) out.add(r);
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
 * A trophy's roles: each fight's own plays played again with it held and without, the count standing from the start (as
 * it stood, or set to a quarter of the most the probes saw) and taken away. It makes the count where the count stands
 * higher with it; it pays (reads or spends it) where it lowers the count, or where it changes the fight on more steps
 * with the count standing than with it taken away.
 */
function relicRoles(game: Game, relic: RelicId, fights: readonly { start: GameState; actions: readonly Action[] }[], refs: readonly CountRef[], most: ReadonlyMap<string, number>): Roles {
  const out = new Map<string, Set<CardRole>>();
  for (const f of fights) {
    if (f.start.run.relics.includes(relic)) continue;
    for (const c of refs) {
      const on = replay(game, standing(game, f.start, c, most.get(c.key) ?? 1), relic, f.actions, c);
      const off = replay(game, withCount(game, f.start, c, 0), relic, f.actions, c);
      const roles = out.get(c.key) ?? new Set<CardRole>();
      if (on.up) roles.add("makes");
      if (on.down || on.parted > off.parted) roles.add("pays");
      if (roles.size > 0) out.set(c.key, roles);
    }
  }
  return Object.fromEntries([...out].map(([k, v]) => [k, [...v].sort()]));
}

/** Every card kind's and trophy's roles on the game's declared counts. */
export function readShare(game: Game, bot: Bot, o: { readonly seeds: readonly number[]; readonly difficulty: "hard" | "regular"; readonly probes: number; readonly relicFights: number }): ShareReading {
  const refs = countRefs(game);
  const { states, fights } = probeStates(game, bot, o.seeds, o.difficulty, o.probes);
  const most = new Map<string, number>();
  for (const s of states) for (const c of refs) most.set(c.key, Math.max(most.get(c.key) ?? 0, total(readCount(game, s, c))));
  const cards: Record<string, Roles> = {};
  const unplayed: string[] = [];
  const starter = new Set<string>(game.content.starterDeck);
  for (const [id, def] of Object.entries(game.content.cards)) {
    if (def.type === "junk") continue;
    const r = cardRoles(game, id as CardId, states, refs, most);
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
  for (const id of Object.keys(game.content.relics)) relics[id] = relicRoles(game, id as RelicId, some, refs, most);
  return { tool: "share", contentHash: contentHash(game.content), probes: states.length, cards, unplayed, relics, starter: [...starter].filter((x) => Object.hasOwn(cards, x) || unplayed.includes(x)) };
}
