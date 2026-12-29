// A run's story while the run is played (one looks back at a run days later, and most longer runs go through several
// builds): every step is told by the build that plays it, and what is told so far lies in the run's save as plain data
// (game.ts `Envelope.tale`), so that the next build goes on from there and steps nothing again. Each moment of a run holds the
// story until then, as it holds its fights (session/session.ts), so UNDO has nothing to take back. What a state shows is a
// `RunLook` (run-look.ts); a game may write its runs down itself instead (`GameClient.kept.tells`), and one with neither is told
// by what its engine says of each step (`Engine.marks`), its fights. A story is never changed in place. Pure: no DOM, no store.

import type { RunLog, RunMark } from "@yard/protocol";
import type { ActionKey, CardFace, Engine, EventOf, GameClient, GameShape, Log, ModelOf, ObsOf, Profiles, StateOf } from "../game.ts";
import { offeredAs } from "../game.ts";
import type { MapFacts } from "../page.ts";
import type { FightsKept } from "../lookback/kept.ts";
import { didBy } from "../session/did.ts";
import { plainFace } from "../ui/sort.ts";
import type { CardLook, RelicLook, RunLook } from "./look.ts";
import { lookOf, tierOf } from "./run-look.ts";
import type { ActTold, CardKey, DeedTold, FightTold, Got, Held, KeptStory, PartTold, StopNow, StopTold, Tale, TurnTold } from "./story.ts";
import { gave } from "./story.ts";

/** What a run is told by: what is read here of a game's client, or the same of a client of a game's own. */
export type Told<G extends GameShape> = Pick<GameClient<G>, "id" | "sort" | "wiki" | "upgradesOf" | "kept" | "renamed"> & {
  readonly engine: Pick<Engine<G>, "schema" | "contentHash" | "newRun" | "observe" | "legal" | "step" | "name" | "did" | "marks" | "opening" | "ended"> & { readonly profiles: Pick<Profiles<G>, "parse"> };
  /** The state a run of this header began in, for a client that begins one from more than its seed, its difficulty and its tuning. */
  readonly begins?: (head: RunLog["header"]) => StateOf<G>;
};
/** What telling a step needs of it. */
export type Tells<G extends GameShape> = Pick<Told<G>, "sort" | "wiki" | "upgradesOf" | "kept"> & { readonly engine: Pick<Engine<G>, "legal" | "name" | "did" | "opening"> };

const NONE: Tale = { whole: true, acts: [], stops: [], faces: {}, relics: {}, fight: null, offer: null };

const keyOf = (c: CardLook): CardKey => (tierOf(c) === 0 ? c.card : `${c.card}+${tierOf(c)}`);

/**
 * A card's face at `tier`: the printed one, or one of those above it (`GameClient.upgradesOf`). A game's cards may start at a
 * tier of their own, which the printed face says, and one raise may lift a card by two: a face that says its tier is found by
 * it, and those that say none are counted from the printed one. Null where the game has no face of that tier.
 */
export function faceAt(printed: CardFace, tier: number, above: () => readonly CardFace[] | null | undefined): CardFace | null {
  const raises = tier - (printed.tier ?? 0);
  if (raises <= 0) return printed;
  const faces = above() ?? [];
  return faces.find((f) => f.tier === tier) ?? (faces.some((f) => f.tier !== undefined) ? null : (faces[raises - 1] ?? null));
}

/** A card as the game draws it with `tier` raises, or null where it says nothing of it. `obs`: the state it is held in. */
export function drawnAs<G extends GameShape>(game: Pick<Tells<G>, "sort" | "wiki" | "upgradesOf">, c: CardLook, obs: ObsOf<G>, model: () => ModelOf<G>): CardFace | null {
  const { sort, wiki, upgradesOf } = game, own = sort === undefined || sort === "own" ? undefined : sort.face?.({ uid: 0, ...c }, obs), printed = own ?? wiki?.cardFace?.(c.card) ?? null;
  return own !== undefined || printed === null ? printed : faceAt(printed, tierOf(c), () => upgradesOf?.(printed, model()));
}

/** What of a card's key is the card, whatever its tier. */
const cardOf = (key: CardKey): string => key.replace(/\+\d+$/, "");

/** A deck by what tells its cards apart: each its number, and where it has none, the how manieth of its kind it is. */
export function byNumber(deck: readonly CardLook[]): ReadonlyMap<string, CardLook> {
  const seen = new Map<CardKey, number>();
  return new Map(
    deck.map((c) => {
      if (c.uid !== undefined) return [String(c.uid), c];
      const key = keyOf(c), n = (seen.get(key) ?? 0) + 1;
      seen.set(key, n);
      return [`${key} ${n}`, c];
    }),
  );
}

const heldOf = ({ most, gold, deck, relics }: RunLook): Held => ({ most, gold, deck: [...byNumber(deck)].map(([n, c]) => [n, keyOf(c)] as const), relics: relics.map((r) => r.relic) });

/** Puts equal things together, in the order they first came. */
export function counted<T extends object>(all: readonly T[], id: (t: T) => string): (T & { readonly n: number })[] {
  const by = new Map<string, T & { n: number }>();
  for (const x of all) {
    const has = by.get(id(x));
    if (has === undefined) by.set(id(x), { ...x, n: 1 });
    else has.n++;
  }
  return [...by.values()];
}

/** Whether a step goes on to another stop: it is the way itself, and no choice of the stop it left. */
const goesOn = (a: RunLook, b: RunLook): boolean => (a.map === undefined ? a.day !== b.day : a.map.at !== b.map?.at || a.act !== b.act);

const maps = new WeakMap<MapFacts, MapFacts>();
/** The map without what only a player who still goes over it needs: what each stop pays, and where he may go. */
function mapKept(map: MapFacts): MapFacts {
  const had = maps.get(map);
  if (had !== undefined) return had;
  const kept: MapFacts = {
    ...map,
    stops: map.stops.map(({ id, kind, row, col, been, name, lifted }) => ({ id, kind, ...(row === undefined ? {} : { row }), ...(col === undefined ? {} : { col }), ...(been === undefined ? {} : { been }), ...(name === undefined ? {} : { name }), ...(lifted === undefined ? {} : { lifted }) })),
    next: [],
  };
  maps.set(map, kept);
  return kept;
}

/** Tells one step, or a page, on a story: `now` is the story with it. */
class Teller<G extends GameShape> {
  now: Tale;
  private readonly game: Tells<G>;
  private readonly model: () => unknown;

  constructor(game: Tells<G>, model: () => unknown, tale: Tale) {
    this.game = game;
    this.model = model;
    this.now = tale;
  }

  private put(part: Partial<Tale>): void {
    this.now = { ...this.now, ...part };
  }

  /** The stop told of now. */
  private get stop(): StopNow {
    return this.now.stops.at(-1)!;
  }

  private setStop(stop: StopNow): void {
    this.put({ stops: [...this.now.stops.slice(0, -1), stop] });
  }

  private tell(part: PartTold): void {
    this.setStop({ ...this.stop, parts: [...this.stop.parts, part] });
  }

  /** A card's key, and with it the card as it was seen last. Regression (a player by hand, 2026-12-28): it stood as it was seen first, and in one deck cards from before a relic had their old cost beside others with the new one. */
  private face(c: CardLook, obs: ObsOf<G>): CardKey {
    const key = keyOf(c);
    const face = drawnAs(this.game, c, obs, () => this.model() as never) ?? plainFace({ uid: 0, ...c });
    this.put({ faces: { ...this.now.faces, [key]: { ...face, uid: 0, id: c.card, tier: tierOf(c) } } });
    return key;
  }

  private relic(r: RelicLook): string {
    if (this.now.relics[r.relic] === undefined) this.put({ relics: { ...this.now.relics, [r.relic]: { name: r.name, text: r.text } } });
    return r.relic;
  }

  /** Every card and relic that this step takes away has its face from here on, for whoever says afterwards that it went; of a fight, those it began with. */
  private leaves(a: RunLook, b: RunLook, before: ObsOf<G>): void {
    const has = byNumber(b.deck), { fight } = this.now, held = fight === null ? null : new Map(fight.first?.deck);
    for (const [n, c] of byNumber(a.deck)) if (!has.has(n) && held?.has(n) !== false) this.face(c, before);
    for (const r of a.relics) if (!b.relics.some((x) => x.relic === r.relic)) this.relic(r);
  }

  /** What came and went since the run held `a`. */
  private got(a: Held, b: RunLook, obs: ObsOf<G>): Got {
    const had = new Map(a.deck), has = byNumber(b.deck);
    const cards = [...has].flatMap(([n, c]) => (had.has(n) ? [] : [c])), gone = a.deck.filter(([n]) => !has.has(n));
    const better = [...has].flatMap(([n, c]) => (had.has(n) && had.get(n) !== keyOf(c) ? [c] : []));
    // A card with no number of its own that was made better is another one now: it stands for the one that went.
    for (const c of cards.filter((x) => x.uid === undefined)) {
      const was = gone.findIndex(([n, key]) => n.startsWith(`${key} `) && cardOf(key) === c.card);
      if (was < 0) continue;
      gone.splice(was, 1);
      better.push(...cards.splice(cards.indexOf(c), 1));
    }
    const relics = b.relics.filter((r) => !a.relics.includes(r.relic)), lost = a.relics.filter((id) => !b.relics.some((x) => x.relic === id));
    return {
      ...(b.most === a.most ? {} : { most: b.most - a.most }),
      ...(b.gold === a.gold ? {} : { gold: b.gold - a.gold }),
      ...(cards.length === 0 ? {} : { cards: cards.map((c) => this.face(c, obs)) }),
      ...(gone.length === 0 ? {} : { gone: gone.map(([, key]) => key) }),
      ...(better.length === 0 ? {} : { better: better.map((c) => this.face(c, obs)) }),
      ...(relics.length === 0 ? {} : { relics: relics.map((r) => this.relic(r)) }),
      ...(lost.length === 0 ? {} : { lost }),
    };
  }

  /** The run stands at the stop this look shows: the one it stood at last, or another. */
  private standsAt({ act, day, map }: RunLook): void {
    const at = map?.at ?? null, { acts, stops } = this.now, last = stops.at(-1);
    if (map !== undefined) {
      const told: ActTold = { act, map: mapKept(map) }, i = acts.findIndex((a) => a.act === act);
      if (acts[i]?.map !== told.map) this.put({ acts: i < 0 ? [...acts, told] : acts.map((a, j) => (j === i ? told : a)) });
    }
    if (last !== undefined && last.act === act && last.at === at && (map !== undefined || last.day === day)) return;
    const stop = map?.stops.find((s) => s.id === at);
    this.put({ stops: [...stops, { act, ...(day === undefined ? {} : { day }), at, kind: stop?.kind ?? null, name: stop?.name ?? (stop === undefined ? null : (map!.kinds?.[stop.kind] ?? null)), parts: [] }] });
  }

  /** What the game itself says of a stop (`GameClient.kept.stop`): as he comes to it only where nothing is said of it yet. Whether it said it of this step. */
  private says(obs: ObsOf<G>, key: ActionKey | null): boolean {
    const { stop } = this;
    if (this.game.kept?.stop === undefined || (key === null && stop.said !== undefined)) return false;
    const said = this.game.kept.stop(obs, key);
    if (said === null) return false;
    this.setStop({ ...stop, said: { ...stop.said, ...said } });
    return true;
  }

  /** A stop for a game that says nothing of its way: all that is told stands at one. */
  private somewhere(): void {
    if (this.now.stops.length === 0) this.put({ stops: [{ act: 1, day: 0, at: null, kind: null, name: null, parts: [] }] });
  }

  opens(first: ObsOf<G>): void {
    const seen = this.stands(first), opens = this.game.engine.opening?.(first) ?? null;
    if (opens !== null) this.begins(opens, seen);
  }

  /** The run stands at the stop this state shows, and what the game says of that. */
  private stands(at: ObsOf<G>): RunLook | null {
    const seen = lookOf(this.game, at);
    if (seen !== null) {
      this.standsAt(seen);
      this.says(at, null);
    }
    return seen;
  }

  private begins(m: { readonly id: string | null; readonly name: string; readonly hp: number }, seen: RunLook | null): void {
    this.put({ fight: { id: m.id, name: m.name, foes: seen?.fight?.foes ?? [], from: m.hp, first: seen === null ? null : heldOf(seen), turns: [] } });
  }

  /** What the fight that ends gave and took beside what it cost: of the deck, the relics and the money all of it, and of health what came as it ended at `hp`. */
  private spoils(b: RunLook, hp: number, obs: ObsOf<G>): Got {
    const first = this.now.fight?.first ?? null;
    return { ...(b.hp === hp ? {} : { hp: b.hp - hp }), ...(first === null ? {} : this.got(first, b, obs)) };
  }

  /** `took`: how many turns it was, where no state of them was shown. */
  private ends(result: FightTold["result"], hp: number, got: Got = {}, took = 0): void {
    const f = this.now.fight;
    if (f === null) return;
    const turns = f.turns.map(({ n, did, cost }): TurnTold => ({ n, did: counted(did, (d) => d.name), cost }));
    this.put({ fight: null });
    this.tell({ t: "fight", id: f.id, name: f.name, foes: counted(f.foes.map(({ foe, name }) => ({ foe, name })), (e) => `${e.foe}:${e.name}`), from: f.from, cost: f.from - hp, took: turns.length === 0 ? took : turns.length, result, turns, ...(gave(got) ? { got } : {}) });
  }

  step(key: ActionKey, before: ObsOf<G>, after: ObsOf<G>, marks: readonly RunMark[]): void {
    const { game } = this;
    const a = lookOf(game, before), b = lookOf(game, after), inFight = this.now.fight;
    if (a === null) this.somewhere();
    else this.standsAt(a);
    if (a !== null && b !== null) this.leaves(a, b, before);
    const named = inFight === null && a !== null && this.says(before, key);
    // Regression (one game's lead, 2026-12-24): a game that shows none of its states had one empty box, "1", for a fight of many turns.
    if (inFight !== null && a?.fight !== undefined) {
      const { turn: n, foes: there } = a.fight, turn = inFight.turns.find((t) => t.n === n) ?? { n, did: [], cost: 0 };
      const played = {
        n,
        did: [...turn.did, ...marks.flatMap((m) => (m.t === "play" ? [{ name: m.name, card: m.card }] : []))],
        // Regression (somebody new to such pages, 2026-12-25): what came back as a fight ended was taken off its last turn, and "−20" stood over turns of 12 and 2.
        cost: turn.cost + (b === null ? 0 : a.hp - (marks.find((m) => m.t === "fought")?.hp ?? b.hp)),
      };
      const { foes, turns } = inFight, came = there.filter((x) => x.uid !== undefined && !foes.some((f) => f.uid === x.uid));
      this.put({ fight: { ...inFight, foes: foes.length === 0 ? there : came.length === 0 ? foes : [...foes, ...came], turns: turns.includes(turn) ? turns.map((t) => (t === turn ? played : t)) : [...turns, played] } });
    }
    for (const m of marks) {
      if (m.t === "fought") this.ends(m.result, m.hp, b === null ? {} : this.spoils(b, m.hp, after), m.turns);
      // The deck as it was before the way there: what a game lays into it for the fight alone (two empty wagons behind a train) was neither got on the way nor lost in the fight.
      else if (m.t === "fight") this.begins(m, a !== null && b !== null && inFight === null && goesOn(a, b) ? { ...b, deck: a.deck } : b);
    }
    if (a === null || b === null) return;
    if (inFight === null) this.between(key, a, b, before, after, named);
    this.standsAt(b);
    this.says(after, null);
  }

  /** What he did by a step, as one tells it afterwards: "Fixed Ollie". A name that is no order stands as it is, and whoever is answered stands before the answer: "Friday Money: Gave it back". */
  private did(before: ObsOf<G>, key: ActionKey): string {
    const { engine, kept } = this.game, { did } = didBy(engine, before, key), name = engine.name(before, key);
    if (did.startsWith('chose "')) return name.charAt(0).toUpperCase() + name.slice(1);
    const who = kept?.answers?.(before, key) === true ? /^.*?: /.exec(name)?.[0] ?? "" : "";
    return who + did.charAt(0).toUpperCase() + did.slice(1);
  }

  /** A step of a page between fights. `named`: the stop is named by it already. */
  private between(key: ActionKey, a: RunLook, b: RunLook, before: ObsOf<G>, after: ObsOf<G>, named: boolean): void {
    // Health that comes as an act is left behind is not of the last thing done there: "Remove Ollie" gave 23.
    // And what the way into a fight does to the deck is told with the fight.
    const got = this.got(heldOf(this.now.fight !== null && goesOn(a, b) ? { ...a, deck: b.deck } : a), b, after), hp: Got = a.hp === b.hp ? {} : { hp: b.hp - a.hp }, onward = a.act !== b.act && gave(hp);
    this.chosen(key, a, b, before, named, onward ? got : { ...hp, ...got });
    if (onward) this.tell({ t: "deed", name: `On to act ${b.act}`, of: [], got: hp });
  }

  private chosen(key: ActionKey, a: RunLook, b: RunLook, before: ObsOf<G>, named: boolean, got: Got): void {
    // What is paid on a page of its own, as for a card that goes, is of the visit it comes back to. Regression (2026-12-28): "In all" stood over a price it had not counted.
    const back = a.offers === undefined && got.gold !== undefined && b.offers?.shop === true && this.now.offer === `${b.act}:${b.map?.at ?? b.day}:shop`;
    const { act, map } = a, offers = back ? b.offers : a.offers;
    if (offers !== undefined) {
      const { shop, cards, relics } = offers, sig = `${act}:${map?.at ?? a.day}:${shop ? "shop" : [...cards.map(keyOf), ...relics.map((r) => r.relic)].join()}`;
      if (this.now.offer !== sig) {
        this.tell({ t: "offer", shop, cards: cards.map((c) => this.face(c, before)), relics: relics.map((r) => this.relic(r)), got: {} });
        this.put({ offer: sig });
      }
      const { parts } = this.stop, at = parts.findLastIndex((p) => p.t === "offer"), open = parts[at];
      if (!gave(got) || open?.t !== "offer") return;
      // A visit that an older build has begun to tell has no deals of its own, and goes on so.
      const each = !shop || (open.each === undefined && gave(open.got)) ? {} : { each: [...(open.each ?? []), got] };
      this.setStop({ ...this.stop, parts: parts.map((p, i) => (i === at ? { ...open, got: added(open.got, got), ...each } : p)) });
      return;
    }
    const goes = goesOn(a, b);
    // Where the stops are days, one that a step gave away with nothing else to tell of it is told by that step.
    const spent = this.game.kept?.stop !== undefined && goes && !named && this.stop.parts.length === 0;
    if (!gave(got) && !spent && this.game.kept?.answers?.(before, key) !== true) return;
    const { engine } = this.game;
    const others = goes || named ? [] : engine.legal(before).filter((l) => l.key !== offeredAs(key)).map((l) => engine.name(before, l.key));
    const deed: DeedTold = { t: "deed", name: named ? "" : this.did(before, key), of: [...new Set(others)].slice(0, 6), got };
    this.tell(deed);
  }

  story(last: ObsOf<G>): KeptStory {
    const run = lookOf(this.game, last), { fight } = this.now;
    if (fight !== null) {
      if (run === null) this.somewhere();
      else this.standsAt(run);
      this.ends(null, run?.hp ?? fight.from, run === null ? {} : this.spoils(run, run.hp, last));
    }
    const out = new Set<number | undefined>(this.game.kept?.out?.of(last)), deck = (run?.deck ?? []).map((c) => ({ card: this.face(c, last), ...(c.uid !== undefined && out.has(c.uid) ? { out: true as const } : {}) }));
    const end = run === null ? null : { hp: run.hp, most: run.most, gold: run.gold, deck: counted(deck, (c) => `${c.card} ${c.out === true}`), relics: run.relics.map((r) => this.relic(r)) };
    // Of a run picked up at its end the last stop alone is known, and nothing of what was done there.
    const stops = this.now.stops.filter((s) => s.parts.length > 0 || (this.now.none !== true && (s.at !== null || s.said !== undefined))).map(({ day, said, ...s }): StopTold => ({ ...s, ...(this.game.kept?.stop === undefined || day === undefined ? {} : { day }), ...said }));
    const { acts, faces, relics, whole } = this.now;
    return { v: 1, acts, stops, faces, relics, end, whole, ...missing(this.now) };
  }
}

/** Two steps' gains as one's. */
export function added(a: Got, b: Got): Got {
  const n = (k: "hp" | "most" | "gold") => ((a[k] ?? 0) + (b[k] ?? 0) === 0 ? {} : { [k]: (a[k] ?? 0) + (b[k] ?? 0) });
  const l = (k: "cards" | "gone" | "better" | "relics" | "lost") => (a[k] === undefined && b[k] === undefined ? {} : { [k]: [...(a[k] ?? []), ...(b[k] ?? [])] });
  return { ...n("hp"), ...n("most"), ...n("gold"), ...l("cards"), ...l("gone"), ...l("better"), ...l("relics"), ...l("lost") };
}

/** The story with what `tells` adds to it. What a game says of its states may fail there, and never stops the run: it is not told then. */
function on(tale: Tale, what: string, tells: () => Tale): Tale {
  try {
    return tells();
  } catch (e) {
    console.error(`the run's story: ${what} could not be told`, e);
    return { ...tale, whole: false };
  }
}

/** Where a story begins that has nothing in it yet but what its first page shows. */
const opened = <G extends GameShape>(game: Tells<G>, first: ObsOf<G>, model: () => unknown, tale: Tale): Tale =>
  on(tale, "its first page", () => {
    const { tells } = game.kept ?? {};
    if (tells !== undefined) return { ...tale, own: tells.begins(first) };
    const teller = new Teller(game, model, tale);
    teller.opens(first);
    return teller.now;
  });

/** A run's story on its first page. `model`: the page's own then, which some games read a card's better face with. */
export const taleOf = <G extends GameShape>(game: Tells<G>, first: ObsOf<G>, model: () => unknown): Tale => opened(game, first, model, NONE);

/**
 * The story from here on of a run that has none, for it was begun on a build that told none. What its save knows of the way until
 * then: the `acts` behind it, and the `fights` it has had, each at the stop of that name on their maps, with what it cost; or the
 * stops themselves (`before`).
 */
export function taleFrom<G extends GameShape>(game: Tells<G>, at: ObsOf<G>, model: () => unknown, { acts = [], fights = null, before: stops = [] }: { readonly acts?: readonly ActTold[] | undefined; readonly fights?: FightsKept<G> | null | undefined; readonly before?: readonly StopNow[] } = {}): Tale {
  const now = opened(game, at, model, { ...NONE, whole: false, none: true, late: lookOf(game, at)?.act ?? 1, acts });
  if (now.own !== undefined) return now;
  const fought = (name: string, cost: number, result: FightTold["result"]): FightTold => ({ t: "fight", id: null, name, foes: [], cost, took: 0, result, turns: [] });
  const lost = fights?.now?.lost === true && fights.now.name !== null && fights.now.hp !== null ? [fought(fights.now.name, fights.now.hp, "lost")] : [];
  const before = [...(fights?.before ?? []).map((f) => fought(f.name, f.cost, "won")), ...lost];
  // The fight it stands in began with the health the save says, and its turns so far are not known.
  const { fight } = now, from = fights?.now?.whole === true && fight !== null && fights.now.id === fight.id ? fights.now.hp : null;
  return { ...now, stops: [...stops, ...standingAt(before, now)], fight: fight === null || from === null ? fight : { ...fight, from } };
}

/** Those fights before the stop the run stands at, each at its own on the maps. */
function standingAt(fights: readonly FightTold[], { acts, stops }: Tale): readonly StopNow[] {
  const been = [...acts].sort((a, b) => a.act - b.act).flatMap(({ act, map }) => map.stops.filter((s) => s.been === "taken").map((s) => ({ act, at: s.id, kind: s.kind, name: s.name ?? null })));
  let next = 0;
  const told = fights.map((fight): StopNow => {
    const i = been.findIndex((s, n) => n >= next && s.name === fight.name);
    if (i < 0) return { act: been[next]?.act ?? stops.at(-1)?.act ?? 1, at: null, kind: null, name: null, parts: [fight] };
    next = i + 1;
    return { ...been[i]!, parts: [fight] };
  });
  const last = told.at(-1), here = stops[0];
  // The last of them may be the one it stands at still.
  return last !== undefined && here !== undefined && here.at !== null && last.at === here.at && last.act === here.act ? [...told.slice(0, -1), { ...here, parts: [...last.parts, ...here.parts] }, ...stops.slice(1)] : [...told, ...stops];
}

/** The story with one step more. */
export function toldOn<G extends GameShape>(game: Tells<G>, tale: Tale, key: ActionKey, before: ObsOf<G>, after: ObsOf<G>, marks: readonly RunMark[], log: Log<EventOf<G>>, model: () => unknown): Tale {
  const { none: _, ...told } = tale, { tells } = game.kept ?? {};
  return on(told, key, () => {
    if (tells !== undefined) return { ...told, own: tells.step(told.own, key, before, after, log) };
    const teller = new Teller(game, model, told);
    teller.step(key, before, after, marks);
    return teller.now;
  });
}

/** The story as it is kept, of a run that has come to `last`. */
export function storyAt<G extends GameShape>(game: Tells<G>, tale: Tale, last: ObsOf<G>, model: () => unknown): KeptStory {
  const { tells } = game.kept ?? {};
  if (tells === undefined) return new Teller(game, model, tale).story(last);
  return { v: 1, acts: [], stops: [], faces: {}, relics: {}, end: null, whole: tale.whole, ...missing(tale), own: tells.story(tale.own, last) };
}

/** What is not in it, of a run picked up on its way. */
const missing = ({ none, late }: Tale): Pick<KeptStory, "late" | "summed"> => (none === true ? { summed: true } : late === undefined ? {} : { late });
