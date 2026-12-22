// Which cards and trophies the engine is seen making each term (wiki.term-makers; the YARD kit's design 2.6): from the
// plain player's whole runs, read on the engine and never on the words.
//
// - A card is put in the hand of each fight's turn start the runs reached (a spread of them, `most`, and a third as many
//   states inside a turn, after a play, for a game that plays its cards one by one), at every tier from
//   0 to the game's top, with no trophy held, and played: its first legal play; for a game that lays its cards in the
//   turn's end, each end that lays it alone, read before the foes' turn against the end that lays nothing (as sim
//   share.ts reads a laid card), and each end that lays it beside one other card (the module's `search.grow`) against
//   the end that lays that card alone. Each is read twice: on the fight as it stood, and with every unit holding two of
//   every status and a reader of each count a term names in the hand, so a card that doubles, copies or spreads a status
//   already there, or adds to a count shown only to its readers, is seen making it.
// - A trophy is held alone, from the step that enters a fight (so what it does as the fight starts is seen), through the
//   fight's own plays, against the same fight with no trophy; a step's rises are its own only while the two fights stood
//   alike before it, and a turn's end is read before the foes' turn as well as after the step. And on each probe state
//   with every status standing, through a turn's end that lays nothing.
// - A status is made where a unit on both sides of the reading holds more of it; a count a term names (`links`), where
//   it stands higher (summed over the foes for a count on each foe); the term a game calls Block (`block`), where the
//   hero holds more Block.
// - And how: given to you (the hero); to a foe holding none while no foe held any ("fresh": put on from nothing); to a
//   foe holding none while another foe held some ("passed", or put on: a third probe state has the front foe alone
//   holding two of every status, so a card that passes the front foe's stacks on is seen so); or to a foe holding some
//   ("more"). `wiki.term-makers` holds these to the side and way the terms' reading says (roles.ts `MadeBy`).
//
// What it cannot see: a maker whose moment the probes never reach (a wall a foe's hit bites, a trophy's trigger those
// fights never meet, a card that needs a third card beside it). Read after the foes' turn, every hit that changed what a
// foe did next read as making its statuses (the second game, 2026-12-19: 23 cards seen making Rise), so the foes' turn
// is not read. The check lists each maker it never saw as a finding, so such a maker is named, never hidden.

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import type { Action, CardId, CardUid, EncSim, EncounterState, Game, GameState } from "../../../packages/core/src/index.ts";
import type { CountRef, CountValue } from "../../../packages/sim/src/index.ts";

/** Bump when what the probe reads changes, so a cached reading is made again. */
export const PROBE_VERSION = 6;

/** The ends a laid card is read in beside one other card, at most: on each state, beside each other card, and at each of its places. */
const PAIRS = 24;
const EACH = 6;

export type MakersSeen = {
  readonly v: number;
  /** The fight states the cards were probed on, and the fights the trophies were replayed on. */
  readonly states: number;
  readonly fights: number;
  /** Each card kind's terms seen made, each with the tiers it was seen making it at. */
  readonly cards: Readonly<Record<string, Readonly<Record<string, readonly number[]>>>>;
  /** Card kinds no probe could play or lay at any tier. */
  readonly unplayed: readonly string[];
  /** Each trophy's terms seen made. */
  readonly trophies: Readonly<Record<string, readonly string[]>>;
  /** Trophies no fight was replayed with (every fight read already held them). */
  readonly unreplayed: readonly string[];
  /** How each card ("card:<id>") and trophy ("trophy:<id>") was seen making each status (and the Block term). */
  readonly ways: Readonly<Record<string, Readonly<Record<string, readonly Seen[]>>>>;
};

/** How a status was seen made: given to you; to a foe with none while no foe held any; to one with none while another held some; to one holding some. */
export type Seen = "you" | "fresh" | "passed" | "more";

export type ProbeOptions = {
  readonly seeds: readonly number[];
  /** The fight states the cards are probed on, at most. */
  readonly most: number;
  /** The fights the trophies are replayed on, and the steps of each, at most. */
  readonly fights: number;
  readonly steps: number;
  /** The counts a term names, by the count's key ("cage.hype"), each with the term's id. */
  readonly links: Readonly<Record<string, string>>;
  /** A card that reads each linked count, by the count's key: held in the hand where statuses and counts stand, and through the trophies' fights. */
  readonly readers?: Readonly<Record<string, string>>;
  /** The term the game calls core's Block (roles.ts `RoleReading.block`): the hero's Block read as it. */
  readonly block?: string;
};

type Snap = { readonly units: ReadonlyMap<string, Readonly<Record<string, number>>>; readonly counts: ReadonlyMap<string, CountValue>; readonly block: number };

const total = (v: CountValue | undefined): number => (v === undefined ? 0 : typeof v === "number" ? v : Object.values(v).reduce((a, b) => a + b, 0));

/** Whether `b` stands higher than `a`: a count on the fight, or summed over the foes both hold. */
function risen(a: CountValue | undefined, b: CountValue | undefined): boolean {
  if (a === undefined || b === undefined) return false;
  if (typeof a === "number" || typeof b === "number") return total(b) > total(a);
  return Object.entries(b).some(([k, v]) => a[Number(k)] !== undefined && v > a[Number(k)]!);
}

/** One term `b` holds more of than `a`, and how (a status's or Block's; null for a count's). */
type Made = { readonly term: string; readonly seen: Seen | null };

/**
 * The terms `b` holds more of than `a`: statuses on a unit both hold (by their status's term), the linked counts, the
 * hero's Block. A foe given a status it held none of was given it "fresh" only where no other foe held any in `a` nor in
 * `from`, the fight as it stood before either (a foe that held it and fell in the turn is gone from `a`).
 */
function madeBetween(a: Snap, b: Snap, statusTerm: (id: string) => string, links: Readonly<Record<string, string>>, block?: string, from: Snap = a): Made[] {
  const out = new Map<string, Set<Seen | null>>();
  const note = (term: string, seen: Seen | null) => out.set(term, (out.get(term) ?? new Set()).add(seen));
  for (const [unit, sb] of b.units) {
    const sa = a.units.get(unit);
    if (sa === undefined) continue;
    for (const [id, n] of Object.entries(sb)) {
      const was = sa[id] ?? 0;
      if (n <= was) continue;
      const others = [...a.units, ...from.units].some(([u, s]) => u !== unit && u !== "player" && (s[id] ?? 0) > 0);
      note(statusTerm(id), unit === "player" ? "you" : was > 0 ? "more" : others ? "passed" : "fresh");
    }
  }
  for (const [key, term] of Object.entries(links)) if (risen(a.counts.get(key), b.counts.get(key))) note(term, null);
  if (block !== undefined && b.block > a.block) note(block, "you");
  return [...out].flatMap(([term, seen]) => [...seen].map((x) => ({ term, seen: x })));
}

/** Every term the engine is seen making, by card kind (with tiers) and by trophy. */
export async function probeMakers(game: Game, o: ProbeOptions): Promise<MakersSeen> {
  const core = await import("../../../packages/core/src/index.ts");
  const sim = await import("../../../packages/sim/src/index.ts");
  const { cloneState, createCard, foundTier, gainPlace, legalActions, mechState, statusTableOf, step, topTier } = core;
  const table = statusTableOf(game);
  const ids = new Set(table.map((d) => d.id as string));
  const { termIdOf } = await import("../../../packages/wiki/src/registry.ts");
  const refs = sim.countRefs(game).filter((c) => o.links[c.key] !== undefined);

  const unitsOf = (enc: EncounterState): Map<string, Record<string, number>> => {
    const m = new Map<string, Record<string, number>>();
    m.set("player", { ...(enc.player.statuses as unknown as Record<string, number>) });
    for (const e of enc.enemies) m.set(`e${e.uid}`, { ...(e.statuses as unknown as Record<string, number>) });
    return m;
  };
  const countsIn = (es: EncSim): Map<string, CountValue> => new Map(refs.map((c) => [c.key, c.def.read(es, mechState(es, c.module) as never) as CountValue]));
  const snapOf = (s: GameState): Snap | null => {
    if (s.screen.screen !== "encounter") return null;
    const es = sim.simIn(game, s);
    return { units: unitsOf(s.screen.enc), counts: countsIn(es), block: s.screen.enc.player.block };
  };
  /** The fight after a turn's end and before the foes' turn. */
  const atEnd = (s: GameState, a: Action): Snap | null => {
    let got: Snap | null = null;
    step(game, s, a, { events: false, betweenTurns: (es) => void (got = { units: unitsOf(es.enc), counts: countsIn(es), block: es.enc.player.block }) });
    return got;
  };

  // The plain player's runs: each fight's turn starts, and each fight from the step that enters it.
  const bot = sim.makeBot(game, { bot: "greedy" });
  const starts: GameState[] = [];
  const mids: GameState[] = [];
  const entries: { before: GameState; action: Action; actions: Action[] }[] = [];
  for (const seed of o.seeds)
    sim.playMeasuredRun(game, seed, bot, sim.newStats(), {
      difficulty: "regular",
      cap: 20_000,
      tier0: "off",
      onStep: (seen) => {
        const b = seen.before.screen;
        const a = seen.after.screen;
        if (a.screen === "encounter" && (b.screen !== "encounter" || b.enc.key !== a.enc.key)) entries.push({ before: cloneState(seen.before), action: seen.action, actions: [] });
        else if (b.screen === "encounter") entries.at(-1)?.actions.push(seen.action);
        if (a.screen === "encounter" && a.enc.pending === null && a.enc.turnState.played === 0 && (b.screen !== "encounter" || b.enc.turn !== a.enc.turn || b.enc.key !== a.enc.key)) starts.push(cloneState(seen.after));
        // And inside a turn, after a play: what a turn's plays build stands there (the third game's cage, empty at every
        // turn start).
        else if (a.screen === "encounter" && a.enc.pending === null && a.enc.turnState.played > 0 && seen.action.t === "play") mids.push(cloneState(seen.after));
      },
    });
  /** A spread of `n` of `xs`. */
  const spread = (xs: readonly GameState[], n: number): GameState[] => {
    const stride = Math.max(1, Math.ceil(xs.length / Math.max(1, n)));
    return xs.filter((_, i) => i % stride === 0).slice(0, n);
  };
  // Turn starts, and a third of them again from inside turns where a game plays its cards one by one.
  const states = [...spread(starts, o.most), ...spread(mids, Math.ceil(o.most / 3))];
  /**
   * The state with a reader of each linked count in the hand: a count a module shows only while a reader is in hand
   * reads 0 without one (sim share.ts `gatedRoles`; the third game's big noise).
   */
  const withReaders = (s: GameState): GameState => {
    const copy = cloneState(s);
    if (copy.screen.screen !== "encounter") return copy;
    for (const id of new Set(Object.values(o.readers ?? {}))) {
      if (game.content.cards[id as CardId] === undefined) continue;
      const uid = createCard(copy.run, id as CardId, foundTier(game), "encounter", gainPlace(copy));
      copy.screen.enc.piles.hand.push({ uid, paired: false });
    }
    return copy;
  };
  /** The state with every unit holding two of every status, and a reader of each linked count in the hand. */
  const standing = (s: GameState): GameState => {
    const copy = withReaders(s);
    if (copy.screen.screen !== "encounter") return copy;
    const raise = (st: Record<string, number>) => {
      for (const id of ids) st[id] = Math.max(st[id] ?? 0, 2);
    };
    raise(copy.screen.enc.player.statuses as unknown as Record<string, number>);
    for (const e of copy.screen.enc.enemies) raise(e.statuses as unknown as Record<string, number>);
    // The linked counts are left as they stand: set by hand they break what the module keeps true (the third game's
    // Fright set at a thing's nerve with no run-in, so every quiet card read as raising the push), 2026-12-19.
    return copy;
  };
  /** The state with the front foe alone holding two of every status (the hero and every other foe none), and the readers in hand. */
  const front = (s: GameState): GameState => {
    const copy = withReaders(s);
    if (copy.screen.screen !== "encounter") return copy;
    const set = (st: Record<string, number>, n: number) => {
      for (const id of ids) st[id] = n;
    };
    set(copy.screen.enc.player.statuses as unknown as Record<string, number>, 0);
    copy.screen.enc.enemies.forEach((e, i) => set(e.statuses as unknown as Record<string, number>, i === 0 ? 2 : 0));
    return copy;
  };
  const bases = states.flatMap((s) => [s, standing(s), ...(s.screen.screen === "encounter" && s.screen.enc.enemies.length > 1 ? [front(s)] : [])]);
  const ways: Record<string, Record<string, Seen[]>> = {};
  const saw = (key: string, m: Made): void => {
    if (m.seen === null) return;
    const w = ((ways[key] ??= {})[m.term] ??= []);
    if (!w.includes(m.seen)) w.push(m.seen);
  };

  // ---- cards ------------------------------------------------------------------------------------------------------
  const endTurn = game.rules.mechanics.defining.endTurn;
  const withCard = (s: GameState, id: CardId, tier: number): { state: GameState; uid: number } => {
    const copy = cloneState(s);
    if (copy.screen.screen !== "encounter") throw new Error("wiki makers: a probe state is no fight");
    copy.run.relics = [];
    const uid = createCard(copy.run, id, tier, "encounter", gainPlace(copy));
    copy.screen.enc.piles.hand.push({ uid, paired: false });
    copy.screen.enc.player.energy = 99;
    return { state: copy, uid: Number(uid) };
  };
  /**
   * The card's acts: its first legal play, or one of each way its module lists (sim share.ts `playsOf`); else each end that lays it alone, against the end that lays nothing, and each
   * end that lays it beside one other card, against the end that lays that card alone (a card that adds to what another
   * card's hits do, as a bar beside an edge, is seen only so). A pair's end names the end that lays nothing (`none`): what
   * the other card makes alone is its own, and a card that only lifts it (a tier, a second fire) makes none of it (the
   * second game's tier cards, 2026-12-19, read as making Guard beside every card that gains it).
   */
  const actsOf = (s: GameState, uid: number): { readonly action: Action; readonly bare: Action | null; readonly none?: Action }[] => {
    const plays = sim.playsOf(game, s, uid);
    if (plays.length > 0) return plays.map((action) => ({ action, bare: null }));
    if (endTurn?.search.grow === undefined) return [];
    const es = sim.simIn(game, s);
    const kind = (u: number): string => {
      const c = s.run.deck[u as CardUid];
      return c === undefined ? "" : `${c.card}:${c.tier}`;
    };
    const cardsOf = (x: string): number[] => endTurn.cards(x).map(Number);
    const ends = [...new Set([...endTurn.menu(es), ...endTurn.search.seeds(es, false)])].filter((x) => endTurn.problem(es, x) === null);
    // Each card's ends alone, in each place the module lists for it.
    const alone = new Map<number, string[]>();
    for (const x of ends) {
      const c = cardsOf(x);
      if (c.length === 1) alone.set(c[0]!, [...(alone.get(c[0]!) ?? []), x]);
    }
    const end = (payload: string): Action => ({ t: "endTurn", payload });
    const none = end(endTurn.none(es));
    const own = alone.get(uid) ?? [];
    const solo = (own.length > 0 ? own : ends.filter((x) => cardsOf(x).length === 1 && kind(cardsOf(x)[0]!) === kind(uid))).map((x) => ({ action: end(x), bare: none }));
    // The module grows a payload by one card in every place it can go (core mechanic.ts `search.grow`): each other
    // card's ends alone, each grown by this one, so it is read left of the other card and right of it.
    const pairs: { readonly action: Action; readonly bare: Action; readonly none: Action }[] = [];
    for (const [other, ys] of alone) {
      if (other === uid || endTurn.search.grow === undefined) continue;
      let each = 0;
      for (const y of ys) {
        let here = 0;
        for (const x of endTurn.search.grow(es, y)) {
          const c = cardsOf(x);
          if (pairs.length < PAIRS && each < EACH && here < 2 && c.length === 2 && c.includes(uid) && endTurn.problem(es, x) === null) {
            pairs.push({ action: end(x), bare: end(y), none });
            each++;
            here++;
          }
        }
      }
    }
    return [...solo, ...pairs];
  };
  const statusTerm = (id: string): string => termIdOf(id);
  const cards: Record<string, Record<string, number[]>> = {};
  const unplayed: string[] = [];
  const top = topTier(game);
  for (const def of Object.values(game.content.cards)) {
    if (def.type === "junk") continue;
    const seen: Record<string, number[]> = {};
    const note = (t: string, tier: number): void => {
      const ts = (seen[t] ??= []);
      if (!ts.includes(tier)) ts.push(tier);
    };
    let played = false;
    for (let tier = 0; tier <= top; tier++)
      for (const s0 of bases) {
        const base = withCard(s0, def.id, tier);
        const start = snapOf(base.state);
        const alone = new Map<string, Set<string>>();
        for (const act of actsOf(base.state, base.uid)) {
          let before: Snap | null;
          let after: Snap | null;
          if (act.bare === null) {
            const r = step(game, base.state, act.action, { events: false });
            if (!r.ok) continue;
            before = snapOf(base.state);
            after = snapOf(r.state);
          } else {
            before = atEnd(base.state, act.bare);
            after = atEnd(base.state, act.action);
          }
          played = true;
          if (before === null || after === null || start === null) continue;
          let others = new Set<string>();
          if (act.none !== undefined && act.bare !== null) {
            const key = JSON.stringify(act.bare);
            if (!alone.has(key)) {
              const nothing = atEnd(base.state, act.none);
              alone.set(key, new Set(nothing === null ? [] : madeBetween(nothing, before, statusTerm, o.links, o.block).map((m) => m.term)));
            }
            others = alone.get(key)!;
          }
          for (const m of madeBetween(before, after, statusTerm, o.links, o.block, start)) {
            if (others.has(m.term)) continue;
            note(m.term, tier);
            saw(`card:${def.id}`, m);
          }
        }
      }
    if (!played) unplayed.push(def.id);
    if (Object.keys(seen).length > 0) cards[def.id] = Object.fromEntries(Object.entries(seen).map(([t, ts]) => [t, ts.sort((a, b) => a - b)]));
  }

  // ---- trophies ---------------------------------------------------------------------------------------------------
  /** Two states alike but for their statuses: out of a fight both, or the same hero's health and Guard, foes, foes' health, hand and modules' state. */
  const alike = (a: GameState, b: GameState): boolean => {
    if (a.screen.screen !== "encounter" || b.screen.screen !== "encounter") return a.screen.screen === b.screen.screen;
    const of = (e: EncounterState) => JSON.stringify([e.player.block, e.enemies.map((x) => [x.uid, x.hp]), e.piles.hand.map((c) => c.uid), e.mech ?? null]);
    return a.run.hp === b.run.hp && of(a.screen.enc) === of(b.screen.enc);
  };
  /** The turn's end that lays or plays nothing. */
  const endOf = (st: GameState): Action | null =>
    endTurn?.search.grow !== undefined ? { t: "endTurn", payload: endTurn.none(sim.simIn(game, st)) } : (legalActions(game, st).find((l) => l.action.t === "endTurn")?.action ?? null);
  const fights = entries.slice(0, o.fights);
  const trophies: Record<string, string[]> = {};
  const unreplayed: string[] = [];
  for (const def of Object.values(game.content.relics)) {
    const made = new Set<string>();
    let replayed = false;
    // Not read with the statuses standing, as the cards are: a status put on at the fight's start spares one set by hand
    // from wearing off (core's fresh mark is a foe's, not a status's), and the trophy read as making the other (the
    // second game, 2026-12-19: the Glass of Glowworms making Undermined).
    for (const f of fights) {
      let plain = cloneState(f.before);
      let held = cloneState(f.before);
      plain.run.relics = [];
      held.run.relics = [def.id];
      for (const [i, a] of [f.action, ...f.actions.slice(0, o.steps)].entries()) {
        // A step's rises are the trophy's only while the two fights stood alike before it: once a foe, its health, the
        // hand or a module's state differ, what the foes do next differs too, and that is no work of the trophy's (the
        // second game: a trophy that rang the noise brought its arrivals in higher, with Rise).
        const same = alike(plain, held);
        // A turn's end is read before the foes' turn too, as a laid card is: what a trophy gives as the Work ends and
        // loses as the next turn starts (the second game's Loud Hammer, Guard for each mark the Work passes) is seen
        // only there (the verifier of 2026-12-19, round 2). A term the end makes with no trophy is the laid cards', and a
        // trophy that only lifts them (a tier) makes none of it (as a pair's card, above): the second game's tier
        // trophies, read so, made Guard beside every Guard card laid.
        const from = same && a.t === "endTurn" ? snapOf(plain) : null;
        if (from !== null) {
          const ep = atEnd(plain, a);
          const eh = atEnd(held, a);
          const own = ep === null ? new Set<string>() : new Set(madeBetween(from, ep, statusTerm, o.links, o.block).map((m) => m.term));
          if (ep !== null && eh !== null)
            for (const m of madeBetween(ep, eh, statusTerm, o.links, o.block)) {
              if (own.has(m.term)) continue;
              made.add(m.term);
              saw(`trophy:${def.id}`, m);
            }
        }
        const p = step(game, plain, a, { events: false });
        const h = step(game, held, a, { events: false });
        if (!p.ok || !h.ok) break;
        // Into the fight, each with a reader of each linked count in the hand, so a count shown only to a reader is read.
        plain = i === 0 ? withReaders(p.state) : p.state;
        held = i === 0 ? withReaders(h.state) : h.state;
        replayed = true;
        const sp = snapOf(plain);
        const sh = snapOf(held);
        if (sp === null || sh === null) break;
        if (same)
          for (const m of madeBetween(sp, sh, statusTerm, o.links, o.block)) {
            made.add(m.term);
            saw(`trophy:${def.id}`, m);
          }
      }
    }
    // And each probe state with every status standing, its turn ended with nothing laid or played, held and not, read
    // after the whole step: a trophy that grows a status already there as a turn starts is seen so (the second game's
    // Frost Wedge, whose Cracks the replayed fights seldom held).
    for (const s0 of states) {
      const s1 = standing(s0);
      const bare = endOf(s1);
      if (bare === null) continue;
      const plain = cloneState(s1);
      const held = cloneState(s1);
      plain.run.relics = [];
      held.run.relics = [def.id];
      const p = step(game, plain, bare, { events: false });
      const h = step(game, held, bare, { events: false });
      const sp = p.ok ? snapOf(p.state) : null;
      const sh = h.ok ? snapOf(h.state) : null;
      if (sp !== null && sh !== null)
        for (const m of madeBetween(sp, sh, statusTerm, o.links, o.block)) {
          made.add(m.term);
          saw(`trophy:${def.id}`, m);
        }
    }
    if (!replayed) unreplayed.push(def.id);
    if (made.size > 0) trophies[def.id] = [...made].sort();
  }
  return { v: PROBE_VERSION, states: bases.length, fights: fights.length, cards, unplayed, trophies, unreplayed, ways };
}

// ---- the reading kept by content hash -----------------------------------------------------------------------------

/** Every `.ts` file under `dir`, sorted. */
const tsUnder = (dir: string): string[] =>
  existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true, recursive: true })
        .filter((e) => e.isFile() && e.name.endsWith(".ts"))
        .map((e) => join(e.parentPath, e.name))
        .sort()
    : [];

/**
 * The key a reading is kept by: the game's content hash, its own modules' code and the engine's, the sim's (the plain
 * player), this probe's, and the options. A plant's game has its own content hash, so it is never read from the game's.
 */
export async function probeKey(game: Game, gameId: string, root: string, o: ProbeOptions): Promise<string> {
  const { contentHash } = await import("../../../packages/core/src/index.ts");
  const h = createHash("sha256").update(`v${PROBE_VERSION}\0${contentHash(game.content)}\0${JSON.stringify(o)}\0`);
  const here = fileURLToPath(import.meta.url);
  const files = [here, ...["packages/core/src", "packages/mechanics/src", "packages/sim/src", `games/${gameId}/mechanics`, `games/${gameId}/content`].flatMap((d) => tsUnder(join(root, d)))];
  for (const f of files) if (existsSync(f)) h.update(relative(root, f)).update("\0").update(readFileSync(f)).update("\0");
  return h.digest("hex").slice(0, 16);
}

/** Where a game's reading is kept: one file a game, the key inside it. */
export const keptAt = (root: string, gameId: string): string => join(root, "loops", ".cache", gameId, "wiki-makers.json");

/** The reading for `key`: the kept one when its key is this one, else made and kept (where the folder can be written). */
export async function readMakers(game: Game, gameId: string, root: string, o: ProbeOptions): Promise<{ readonly seen: MakersSeen; readonly kept: boolean; readonly key: string }> {
  const key = await probeKey(game, gameId, root, o);
  const file = keptAt(root, gameId);
  try {
    const got = JSON.parse(readFileSync(file, "utf8")) as { key?: string; seen?: MakersSeen };
    if (got.key === key && got.seen?.v === PROBE_VERSION) return { seen: got.seen, kept: true, key };
  } catch {
    // none kept, or unreadable: made again below
  }
  const seen = await probeMakers(game, o);
  try {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, `${JSON.stringify({ key, seen })}\n`);
  } catch {
    // a folder that cannot be written (a test's root): the reading is used, not kept
  }
  return { seen, kept: false, key };
}
