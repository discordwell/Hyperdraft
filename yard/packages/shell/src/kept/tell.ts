// Makes a kept run's story (story.ts): the run is stepped again by its own keys in the build that played it, and what each
// step showed, offered and changed is written down. It reads the chassis's observation (packages/core `Observation`) by its
// shape alone, as session/stood.ts does, whatever a game adds to it; a game with an observation of its own is told by what its
// engine says of each step (`Engine.marks`), its fights. Pure: no DOM, no store. `tellRun` gives way after each step, so the
// page goes on while a long run is told.

import type { RunLog, RunLogAction, RunSummary } from "@yard/protocol";
import type { ActionKey, CardFace, Difficulty, Engine, GameClient, GameShape, ObsOf, Profiles, StateOf } from "../game.ts";
import type { MapFacts } from "../page.ts";
import { stateHash } from "../../../protocol/src/runlog/hash.ts";
import type { FightsKept } from "../lookback/kept.ts";
import { keptAfter, keptAt } from "../lookback/kept.ts";
import { seenIn } from "../session/seen.ts";
import type { SortCardView } from "../ui/sort.ts";
import { chassisOf, plainFace } from "../ui/sort.ts";
import type { ActTold, CardKey, DeedTold, FightTold, FoeTold, Got, KeptStory, OfferTold, PartTold, StopSaid, StopTold, TurnTold } from "./story.ts";
import { gave } from "./story.ts";

/** What a run is told by: what is read here of a game's client, and what a game says of its runs that the shell cannot read by itself. */
export type Told<G extends GameShape> = Pick<GameClient<G>, "id" | "sort" | "wiki" | "upgradesOf"> & {
  readonly engine: Pick<Engine<G>, "schema" | "contentHash" | "newRun" | "observe" | "legal" | "step" | "name" | "marks" | "opening" | "ended"> & { readonly profiles: Pick<Profiles<G>, "parse"> };
  /** The state a run of this header began in, for a game that begins one from more than its seed, its difficulty and its tuning. */
  readonly begins?: (head: RunLog["header"]) => StateOf<G>;
  /** For a game whose run travels on no map of stops: what the stop he stands at is, by what he does there (`key`), or as he comes to it (null); null where that says nothing of it. */
  readonly stop?: (obs: ObsOf<G>, key: ActionKey | null) => StopSaid | null;
};

/** The parts of the chassis's observation that are read here. */
type CardSeen = SortCardView & { readonly tier?: number; readonly upgraded?: boolean };
type RelicSeen = { readonly relic: string; readonly name: string; readonly text: string };
type RunSeen = { readonly act: number; readonly day: number; readonly hp: number; readonly maxHp: number; readonly gold: number; readonly deck: readonly CardSeen[]; readonly relics: readonly RelicSeen[]; readonly map?: MapFacts };
type Shelf<T> = readonly (T & { readonly sold?: boolean })[];
type ScreenSeen = {
  readonly view: string;
  readonly turn?: number;
  readonly case?: { readonly id: string; readonly name: string };
  readonly hand?: readonly CardSeen[];
  readonly enemies?: readonly { readonly enemy: string; readonly name: string }[];
  readonly choice?: { readonly choice: string; readonly options: readonly unknown[] };
  readonly cards?: Shelf<{ readonly card: CardSeen }>;
  readonly secondShelf?: Shelf<{ readonly card: CardSeen }>;
  readonly relics?: Shelf<RelicSeen>;
};
type Seen = { readonly run: RunSeen; readonly screen: ScreenSeen };

const isObj = (x: unknown): x is Readonly<Record<string, unknown>> => typeof x === "object" && x !== null && !Array.isArray(x);

/** The chassis's observation inside a game's, or null for a game on none. */
export function chassisIn<G extends GameShape>(game: Pick<GameClient<G>, "sort">, obs: ObsOf<G>): Seen | null {
  const o: unknown = chassisOf(game, obs);
  for (const x of [o, ...(isObj(o) ? [o["inner"], o["core"], o["pack"]] : [])]) {
    if (!isObj(x) || !isObj(x["run"]) || !isObj(x["screen"]) || typeof x["screen"]["view"] !== "string") continue;
    const { deck, relics, hp, gold } = x["run"];
    if (Array.isArray(deck) && Array.isArray(relics) && typeof hp === "number" && typeof gold === "number") return x as unknown as Seen;
  }
  return null;
}

const isCard = (x: unknown): x is CardSeen => isObj(x) && typeof x["card"] === "string" && typeof x["name"] === "string";
const isRelic = (x: unknown): x is RelicSeen => isObj(x) && typeof x["relic"] === "string" && typeof x["name"] === "string";
const tierOf = (c: CardSeen): number => c.tier ?? (c.upgraded === true ? 1 : 0);
const keyOf = (c: CardSeen): CardKey => (tierOf(c) === 0 ? c.card : `${c.card}+${tierOf(c)}`);

/** Puts equal things together, in the order they first came. */
function counted<T extends object>(all: readonly T[], id: (t: T) => string): (T & { readonly n: number })[] {
  const by = new Map<string, T & { n: number }>();
  for (const x of all) {
    const has = by.get(id(x));
    if (has === undefined) by.set(id(x), { ...x, n: 1 });
    else has.n++;
  }
  return [...by.values()];
}

/** The map without what only a player who still goes over it needs: what each stop pays, and where he may go. */
const mapKept = (map: MapFacts): MapFacts => ({
  ...map,
  stops: map.stops.map(({ id, kind, row, col, been, name, lifted }) => ({ id, kind, ...(row === undefined ? {} : { row }), ...(col === undefined ? {} : { col }), ...(been === undefined ? {} : { been }), ...(name === undefined ? {} : { name }), ...(lifted === undefined ? {} : { lifted }) })),
  next: [],
});

/** The story as it grows. */
class Teller<G extends GameShape> {
  private readonly game: Told<G>;
  private readonly model: unknown;
  private readonly faces: Record<CardKey, CardFace> = {};
  private readonly relics: Record<string, { name: string; text: string }> = {};
  private readonly acts = new Map<number, MapFacts>();
  private readonly stops: { act: number; day: number; at: string | null; kind: string | null; name: string | null; parts: PartTold[]; said?: StopSaid }[] = [];
  private fight: { id: string | null; name: string; foes: readonly FoeTold[]; from: number; turns: Map<number, { did: { name: string; card?: string }[]; cost: number }> } | null = null;
  /** The page of things to take that stands open, by what lies on it. */
  private offer: { readonly sig: string; readonly part: OfferTold } | null = null;

  constructor(game: Told<G>, model: unknown) {
    this.game = game;
    this.model = model;
  }

  private face(c: CardSeen, obs: ObsOf<G>): CardKey {
    const key = keyOf(c);
    if (key in this.faces) return key;
    const { sort, wiki, upgradesOf } = this.game, tier = tierOf(c);
    const own = sort === undefined || sort === "own" ? undefined : sort.face?.(c, obs);
    const printed = own ?? wiki?.cardFace?.(c.card) ?? null;
    const face = own !== undefined || printed === null || tier === 0 ? printed : (upgradesOf?.(printed, this.model as never)?.[tier - 1] ?? null);
    this.faces[key] = { ...(face ?? plainFace(c)), uid: 0, id: c.card, tier };
    return key;
  }

  private relic(r: RelicSeen): string {
    this.relics[r.relic] ??= { name: r.name, text: r.text };
    return r.relic;
  }

  /** What a step gave and took, by what the run held before it and holds after it. */
  private got(a: RunSeen, b: RunSeen, obs: ObsOf<G>): Got {
    const had = new Map(a.deck.map((c) => [c.uid, c])), has = new Map(b.deck.map((c) => [c.uid, c]));
    const cards = b.deck.filter((c) => !had.has(c.uid)), gone = a.deck.filter((c) => !has.has(c.uid));
    const better = b.deck.filter((c) => had.has(c.uid) && keyOf(had.get(c.uid)!) !== keyOf(c));
    const relics = b.relics.filter((r) => !a.relics.some((x) => x.relic === r.relic)), lost = a.relics.filter((r) => !b.relics.some((x) => x.relic === r.relic));
    return {
      ...(b.hp === a.hp ? {} : { hp: b.hp - a.hp }),
      ...(b.maxHp === a.maxHp ? {} : { most: b.maxHp - a.maxHp }),
      ...(b.gold === a.gold ? {} : { gold: b.gold - a.gold }),
      ...(cards.length === 0 ? {} : { cards: cards.map((c) => this.face(c, obs)) }),
      ...(gone.length === 0 ? {} : { gone: gone.map((c) => this.face(c, obs)) }),
      ...(better.length === 0 ? {} : { better: better.map((c) => this.face(c, obs)) }),
      ...(relics.length === 0 ? {} : { relics: relics.map((r) => this.relic(r)) }),
      ...(lost.length === 0 ? {} : { lost: lost.map((r) => this.relic(r)) }),
    };
  }

  /** The stop the run stands at: the one it stood at last, or another. */
  private stopAt(run: RunSeen): (typeof this.stops)[number] {
    const { act, day, map } = run, at = map?.at ?? null;
    if (map !== undefined) this.acts.set(act, map);
    const last = this.stops.at(-1);
    if (last !== undefined && last.act === act && last.at === at && (map !== undefined || last.day === day)) return last;
    const stop = map?.stops.find((s) => s.id === at);
    const next = { act, day, at, kind: stop?.kind ?? null, name: stop?.name ?? (stop === undefined ? null : (map!.kinds?.[stop.kind] ?? null)), parts: [] };
    this.stops.push(next);
    return next;
  }

  /** What the game itself says of a stop (`Told.stop`): as he comes to it only where nothing is said of it yet. Whether it said it of this step. */
  private says(stop: (typeof this.stops)[number], obs: ObsOf<G>, key: ActionKey | null): boolean {
    if (this.game.stop === undefined || (key === null && stop.said !== undefined)) return false;
    const said = this.game.stop(obs, key);
    if (said === null) return false;
    stop.said = { ...stop.said, ...said };
    return true;
  }

  /** A stop for a game that says nothing of its way: all that is told stands at one. */
  private anywhere(): PartTold[] {
    if (this.stops.length === 0) this.stops.push({ act: 1, day: 0, at: null, kind: null, name: null, parts: [] });
    return this.stops.at(-1)!.parts;
  }

  opens(first: ObsOf<G>): void {
    const seen = chassisIn(this.game, first), opens = this.game.engine.opening?.(first) ?? null;
    if (seen !== null) this.says(this.stopAt(seen.run), first, null);
    if (opens !== null) this.begins(opens, seen);
  }

  private begins(m: { readonly id: string; readonly name: string; readonly hp: number }, seen: Seen | null): void {
    this.fight = { id: m.id, name: m.name, foes: this.foesIn(seen), from: m.hp, turns: new Map() };
  }

  private foesIn(seen: Seen | null): readonly FoeTold[] {
    return counted((seen?.screen.enemies ?? []).map((e) => ({ foe: e.enemy, name: e.name })), (e) => `${e.foe}:${e.name}`);
  }

  private ends(result: FightTold["result"], hp: number, parts: PartTold[], got: Got = {}): void {
    const f = this.fight;
    if (f === null) return;
    this.fight = null;
    const turns = [...f.turns].map(([n, t]): TurnTold => ({ n, did: counted(t.did, (d) => d.name), cost: t.cost }));
    parts.push({ t: "fight", id: f.id, name: f.name, foes: f.foes, from: f.from, cost: f.from - hp, took: turns.length, result, turns, ...(gave(got) ? { got } : {}) });
  }

  step(key: ActionKey, before: ObsOf<G>, after: ObsOf<G>, marks: ReturnType<NonNullable<GameClient<G>["engine"]["marks"]>>): void {
    const { game } = this;
    const a = chassisIn(game, before), b = chassisIn(game, after);
    const inFight = this.fight, stop = a === null ? null : this.stopAt(a.run), parts = stop?.parts ?? this.anywhere();
    const named = inFight === null && stop !== null && this.says(stop, before, key);
    if (inFight !== null) {
      const n = a?.screen.turn ?? 1;
      const turn = inFight.turns.get(n) ?? { did: [], cost: 0 };
      inFight.turns.set(n, turn);
      const plays = marks.filter((m) => m.t === "play");
      if (plays.length > 0) turn.did.push(...plays.map((m) => ({ name: m.name, card: m.card })));
      if (a !== null && b !== null) turn.cost += a.run.hp - b.run.hp;
      if (inFight.foes.length === 0 && a !== null) inFight.foes = this.foesIn(a);
    }
    for (const m of marks) {
      if (m.t === "fought") {
        const { hp: _, ...got } = a === null || b === null ? {} : this.got(a.run, b.run, after);
        this.ends(m.result, m.hp, parts, got);
      }
      else if (m.t === "fight") this.begins(m, b);
    }
    if (a === null || b === null) return;
    if (inFight === null) this.between(key, a, b, before, after, parts, named);
    this.says(this.stopAt(b.run), after, null);
  }

  /** A step of a page between fights. `named`: the stop is named by it already. */
  private between(key: ActionKey, a: Seen, b: Seen, before: ObsOf<G>, after: ObsOf<G>, parts: PartTold[], named: boolean): void {
    const { screen, run } = a, got = this.got(run, b.run, after);
    const laid = this.laidOut(screen);
    if (laid !== null) {
      const sig = `${run.act}:${run.map?.at ?? run.day}:${screen.view}:${screen.view === "fence" ? "" : laid.sig}`;
      if (this.offer?.sig !== sig) {
        const part: OfferTold = { t: "offer", shop: screen.view === "fence", cards: laid.cards.map((c) => this.face(c, before)), relics: laid.relics.map((r) => this.relic(r)), got: {} };
        this.offer = { sig, part };
        parts.push(part);
      }
      const at = parts.lastIndexOf(this.offer.part);
      if (gave(got) && at >= 0) this.offer = { sig, part: (parts[at] = { ...this.offer.part, got: added(this.offer.part.got, got) }) as OfferTold };
      return;
    }
    // A step onto the next stop is the way itself.
    const goes = run.map === undefined ? run.day !== b.run.day : run.map.at !== b.run.map?.at || run.act !== b.run.act;
    if (!gave(got) && (goes || b.screen.view !== screen.view)) return;
    if (!gave(got)) return;
    const { engine } = this.game;
    const others = goes || named ? [] : engine.legal(before).filter((l) => l.key !== key).map((l) => engine.name(before, l.key));
    const deed: DeedTold = { t: "deed", name: named ? "" : engine.name(before, key), of: [...new Set(others)].slice(0, 6), got };
    parts.push(deed);
  }

  /** What a page lays out to take, or null for one that lays out nothing. */
  private laidOut(screen: ScreenSeen): { readonly sig: string; readonly cards: readonly CardSeen[]; readonly relics: readonly RelicSeen[] } | null {
    if (screen.view === "fence") return { sig: "", cards: [...(screen.cards ?? []), ...(screen.secondShelf ?? [])].filter((c) => c.sold !== true).map((c) => c.card), relics: (screen.relics ?? []).filter((r) => r.sold !== true) };
    if (screen.view !== "reward" || screen.choice === undefined) return null;
    const { options } = screen.choice;
    const inner = options.map((o) => (isObj(o) && isCard(o["card"]) ? o["card"] : o));
    const cards = inner.filter(isCard), relics = inner.filter(isRelic);
    return { sig: [...cards.map(keyOf), ...relics.map((r) => r.relic)].join(), cards, relics };
  }

  story(last: ObsOf<G>, whole: boolean): KeptStory {
    const seen = chassisIn(this.game, last);
    if (this.fight !== null) this.ends(null, seen?.run.hp ?? this.fight.from, seen === null ? this.anywhere() : this.stopAt(seen.run).parts);
    const run = seen?.run;
    const end = run === undefined ? null : { hp: run.hp, most: run.maxHp, gold: run.gold, deck: counted(run.deck.map((c) => ({ card: this.face(c, last) })), (c) => c.card), relics: run.relics.map((r) => this.relic(r)) };
    const acts = [...this.acts].map(([act, map]): ActTold => ({ act, map: mapKept(map) }));
    const stops = this.stops.filter((s) => s.parts.length > 0 || s.at !== null || s.said !== undefined).map(({ day: _, said, ...s }): StopTold => ({ ...s, ...said }));
    return { v: 1, acts, stops, faces: this.faces, relics: this.relics, end, whole };
  }
}

/** Two steps' gains as one's. */
function added(a: Got, b: Got): Got {
  const n = (k: "hp" | "most" | "gold") => ((a[k] ?? 0) + (b[k] ?? 0) === 0 ? {} : { [k]: (a[k] ?? 0) + (b[k] ?? 0) });
  const l = (k: "cards" | "gone" | "better" | "relics" | "lost") => (a[k] === undefined && b[k] === undefined ? {} : { [k]: [...(a[k] ?? []), ...(b[k] ?? [])] });
  return { ...n("hp"), ...n("most"), ...n("gold"), ...l("cards"), ...l("gone"), ...l("better"), ...l("relics"), ...l("lost") };
}

/** A name for an id this build has no word for any more. */
const spoken = (id: string): string => ((words) => `${words.slice(0, 1).toUpperCase()}${words.slice(1)}`)(id.replace(/[_-]+/g, " ").trim());

/** What a run's last line says of it, for a build that cannot step it: its fights, each with its turns and what it cost, and what it ended with. */
export function summed<G extends GameShape>(game: Told<G>, log: RunLog, model: unknown): KeptStory {
  // The shell's own last line says how the run ended and no more (session/record.ts); the chassis's says all of this.
  const said: Partial<RunSummary> | undefined = log.footer?.summary, faces: Record<CardKey, CardFace> = {};
  const face = (id: string): CardKey => {
    const card = id.replace(/\++$/, ""), tier = id.length - card.length, printed = game.wiki?.cardFace?.(card) ?? null;
    const now = printed === null || tier === 0 ? printed : (game.upgradesOf?.(printed, model as never)?.[tier - 1] ?? printed);
    faces[id] = { ...(now ?? plainFace({ uid: 0, card, name: spoken(card), text: "", cost: null, type: "", rarity: "common" })), uid: 0, id: card, tier };
    return id;
  };
  const stops = (said?.cases ?? []).map((c): StopTold => {
    const fight: FightTold = { t: "fight", id: c.case, name: c.name, foes: [], cost: c.hpLost, took: c.turns, result: c.how === "lost" ? "lost" : c.how === "open" ? null : "won", turns: [] };
    return { act: c.act, at: null, kind: null, name: null, parts: [fight] };
  });
  const relics = Object.fromEntries((said?.relics ?? []).map((r) => [r, { name: spoken(r), text: "" }]));
  const { hp, maxHp: most, gold } = said ?? {}, whole = hp !== undefined && most !== undefined && gold !== undefined && said?.deck !== undefined;
  const end = !whole ? null : { hp, most, gold, deck: counted(said.deck.map((c) => ({ card: face(c) })), (c) => c.card), relics: said.relics ?? [] };
  return { v: 1, acts: [], stops, faces, relics, end, whole: false };
}

/** Whether this build is the one that played the run, and can step it again. */
export const sameBuild = <G extends GameShape>(game: Pick<Told<G>, "id" | "engine">, { game: of, build, setup }: RunLog["header"]): boolean =>
  of === game.id && build.schema === game.engine.schema && build.contentHash === game.engine.contentHash((setup as { readonly tuning?: string }).tuning ?? null);

/** What stepping a run again comes to: its story, and the fight it was lost in, for "Why did I lose?"; null where this build cannot begin it. */
export type Retold<G extends GameShape> = { readonly story: KeptStory; readonly fights: FightsKept<G> | null } | null;

/**
 * Steps a run again and tells it. `model`: the page's own now, which some games read a card's better face with. A step this
 * build refuses, or a state that is not the one recorded, ends the story there, and it says so (`KeptStory.whole`).
 */
export function* tellRun<G extends GameShape>(game: Told<G>, log: RunLog, model: unknown): Generator<void, Retold<G>, void> {
  const { engine } = game, { header } = log;
  const setup = header.setup as unknown as { readonly seed: number; readonly difficulty: Difficulty; readonly tuning?: string; readonly profile?: unknown };
  const variant = setup.tuning ?? null;
  if (!sameBuild(game, header)) return null;
  let state: StateOf<G>;
  try {
    state = game.begins?.(header) ?? engine.newRun({ seed: setup.seed, difficulty: setup.difficulty, variant }, engine.profiles.parse(setup.profile ?? null));
  } catch {
    return null;
  }
  if (stateHash(state) !== header.start) return null;
  const teller = new Teller(game, model);
  let obs = seenIn(engine, state), fights: FightsKept<G> | null = keptAt(engine, state), whole = true;
  teller.opens(obs);
  for (const act of log.actions) {
    const next = stepped(engine, state, act);
    if (next === null) {
      whole = false;
      fights = null;
      break;
    }
    const after = seenIn(engine, next.state), marks = engine.marks?.(next.log, obs, after) ?? [];
    teller.step(act.key as ActionKey, obs, after, marks);
    fights = keptAfter(fights, act.key as ActionKey, marks, next.state, engine.ended(next.log));
    [state, obs] = [next.state, after];
    yield;
  }
  if (log.footer !== null && whole && stateHash(state) !== log.footer.hash) whole = false;
  return { story: teller.story(obs, whole), fights };
}

function stepped<G extends GameShape>(engine: Told<G>["engine"], state: StateOf<G>, act: RunLogAction) {
  try {
    const r = engine.step(state, act.key as ActionKey);
    return r.ok && (act.hash === undefined || stateHash(r.state) === act.hash) ? r : null;
  } catch {
    return null;
  }
}
