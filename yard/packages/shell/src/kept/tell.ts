// Makes a kept run's story (story.ts): the run is stepped again by its own keys in the build that played it, and what each
// step showed, offered and changed is written down. What a state shows is a `RunLook` (look.ts): the game's own word for it, or
// read off the chassis's observation (packages/core `Observation`) by its shape alone, as session/stood.ts does, whatever a game
// adds to it. A game may write its runs down itself instead (`GameClient.kept.own`). One with none of these is told by what its
// engine says of each step (`Engine.marks`), its fights. Pure: no DOM, no store. `tellRun` gives way after each step, so the page
// goes on while a long run is told.

import type { RunLog, RunLogAction, RunSummary } from "@yard/protocol";
import type { ActionKey, CardFace, Difficulty, Engine, GameClient, GameShape, KeptOwn, ObsOf, Profiles, StateOf } from "../game.ts";
import { offeredAs } from "../game.ts";
import type { MapFacts } from "../page.ts";
import { stateHash } from "../../../protocol/src/runlog/hash.ts";
import type { FightsKept } from "../lookback/kept.ts";
import { keptAfter, keptAt } from "../lookback/kept.ts";
import { didBy } from "../session/did.ts";
import { seenIn } from "../session/seen.ts";
import type { SortCardView } from "../ui/sort.ts";
import { chassisOf, plainFace } from "../ui/sort.ts";
import type { CardLook, FoeLook, RelicLook, RunLook } from "./look.ts";
import type { ActTold, CardKey, DeedTold, FightTold, Got, KeptStory, OfferTold, PartTold, StopSaid, StopTold, TurnTold } from "./story.ts";
import { gave } from "./story.ts";

/** What a run is told by: what is read here of a game's client, or the same of a client of a game's own. */
export type Told<G extends GameShape> = Pick<GameClient<G>, "id" | "sort" | "wiki" | "upgradesOf" | "kept" | "renamed"> & {
  readonly engine: Pick<Engine<G>, "schema" | "contentHash" | "newRun" | "observe" | "legal" | "step" | "name" | "did" | "marks" | "opening" | "ended"> & { readonly profiles: Pick<Profiles<G>, "parse"> };
  /** The state a run of this header began in, for a client that begins one from more than its seed, its difficulty and its tuning. */
  readonly begins?: (head: RunLog["header"]) => StateOf<G>;
};

/** The parts of the chassis's observation that are read here. */
type CardSeen = CardLook & { readonly uid: number; readonly upgraded?: boolean };
type RunSeen = { readonly act: number; readonly day: number; readonly hp: number; readonly maxHp: number; readonly gold: number; readonly deck: readonly CardSeen[]; readonly relics: readonly RelicLook[]; readonly map?: MapFacts };
type Shelf<T> = readonly (T & { readonly sold?: boolean })[];
type ScreenSeen = {
  readonly view: string;
  readonly turn?: number;
  readonly enemies?: readonly { readonly enemy: string; readonly name: string; readonly uid?: number }[];
  readonly choice?: { readonly options: readonly unknown[] };
  readonly cards?: Shelf<{ readonly card: CardSeen }>;
  readonly secondShelf?: Shelf<{ readonly card: CardSeen }>;
  readonly relics?: Shelf<RelicLook>;
};

const isObj = (x: unknown): x is Readonly<Record<string, unknown>> => typeof x === "object" && x !== null && !Array.isArray(x);

const isCard = (x: unknown): x is CardSeen => isObj(x) && typeof x["card"] === "string" && typeof x["name"] === "string";
const isRelic = (x: unknown): x is RelicLook => isObj(x) && typeof x["relic"] === "string" && typeof x["name"] === "string";
const unsold = <T,>(shelf: Shelf<T> | undefined): readonly T[] => (shelf ?? []).filter((x) => x.sold !== true);

/** What a page of the chassis's lays out to take: a reward's cards and relics, a shop's shelf without what is sold. */
function laidOut(screen: ScreenSeen): Pick<RunLook, "offers"> {
  if (screen.view === "fence") return { offers: { shop: true, cards: [...unsold(screen.cards), ...unsold(screen.secondShelf)].map((c) => c.card), relics: unsold(screen.relics) } };
  if (screen.view !== "reward" || screen.choice === undefined) return {};
  const inner = screen.choice.options.map((o) => (isObj(o) && isCard(o["card"]) ? o["card"] : o));
  return { offers: { shop: false, cards: inner.filter(isCard), relics: inner.filter(isRelic) } };
}

/** What a state of the run shows, as the game says it or as the chassis's observation inside the game's has it; null for a game with neither. */
function lookOf<G extends GameShape>(game: Pick<GameClient<G>, "sort" | "kept">, obs: ObsOf<G>): RunLook | null {
  if (game.kept?.look !== undefined) return game.kept.look(obs);
  const o: unknown = chassisOf(game, obs);
  for (const x of [o, ...(isObj(o) ? [o["inner"], o["core"], o["pack"]] : [])]) {
    if (!isObj(x) || !isObj(x["run"]) || !isObj(x["screen"]) || typeof x["screen"]["view"] !== "string") continue;
    if (!Array.isArray(x["run"]["deck"]) || !Array.isArray(x["run"]["relics"]) || typeof x["run"]["hp"] !== "number" || typeof x["run"]["gold"] !== "number") continue;
    const { act, day, hp, maxHp: most, gold, deck, relics, map } = x["run"] as unknown as RunSeen, screen = x["screen"] as unknown as ScreenSeen;
    const { turn, enemies } = screen, fight = turn === undefined && enemies === undefined ? {} : { fight: { turn: turn ?? 1, foes: (enemies ?? []).map((e) => ({ foe: e.enemy, name: e.name, ...(e.uid === undefined ? {} : { uid: e.uid }) })) } };
    return { act, day, hp, most, gold, deck, relics, ...(map === undefined ? {} : { map }), ...fight, ...laidOut(screen) };
  }
  return null;
}

const tierOf = (c: CardLook & { readonly upgraded?: boolean }): number => c.tier ?? (c.upgraded === true ? 1 : 0);
const keyOf = (c: CardLook): CardKey => (tierOf(c) === 0 ? c.card : `${c.card}+${tierOf(c)}`);

/**
 * A card's face at `tier`: the printed one, or one of those above it (`GameClient.upgradesOf`). A game's cards may start at a
 * tier of their own, which the printed face says, and they are counted from there; null where the game has no face that high.
 */
function faceAt(printed: CardFace, tier: number, above: () => readonly CardFace[] | null | undefined): CardFace | null {
  const raises = tier - (printed.tier ?? 0);
  return raises <= 0 ? printed : (above()?.[raises - 1] ?? null);
}

/** A deck by what tells its cards apart: each its number, and where it has none, the how manieth of its kind it is. */
function byNumber(deck: readonly CardLook[]): ReadonlyMap<string, CardLook> {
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

/** Whether a step goes on to another stop: it is the way itself, and no choice of the stop it left. */
const goesOn = (a: RunLook, b: RunLook): boolean => (a.map === undefined ? a.day !== b.day : a.map.at !== b.map?.at || a.act !== b.act);

/** The story as it grows. */
class Teller<G extends GameShape> {
  private readonly game: Told<G>;
  private readonly model: unknown;
  private readonly faces: Record<CardKey, CardFace> = {};
  private readonly relics: Record<string, { name: string; text: string }> = {};
  private readonly acts = new Map<number, MapFacts>();
  private readonly stops: { act: number; day: number | undefined; at: string | null; kind: string | null; name: string | null; parts: PartTold[]; said?: StopSaid }[] = [];
  private fight: { id: string | null; name: string; /** Everybody who has stood in it. */ foes: readonly FoeLook[]; from: number; /** What the run held as it began. */ first: RunLook | null; turns: Map<number, { did: { name: string; card?: string }[]; cost: number }> } | null = null;
  /** The page of things to take that stands open, by what lies on it. */
  private offer: { readonly sig: string; readonly part: OfferTold } | null = null;

  constructor(game: Told<G>, model: unknown) {
    this.game = game;
    this.model = model;
  }

  /** A card's key, and with it the card as it was seen last. Regression (a player by hand, 2026-12-28): it stood as it was seen first, and in one deck cards from before a relic had their old cost beside others with the new one. */
  private face(c: CardLook, obs: ObsOf<G>): CardKey {
    const key = keyOf(c);
    const { sort, wiki, upgradesOf } = this.game, tier = tierOf(c), card: SortCardView = { uid: 0, ...c };
    const own = sort === undefined || sort === "own" ? undefined : sort.face?.(card, obs);
    const printed = own ?? wiki?.cardFace?.(c.card) ?? null;
    const face = own !== undefined || printed === null ? printed : faceAt(printed, tier, () => upgradesOf?.(printed, this.model as never));
    this.faces[key] = { ...(face ?? plainFace(card)), uid: 0, id: c.card, tier };
    return key;
  }

  private relic(r: RelicLook): string {
    this.relics[r.relic] ??= { name: r.name, text: r.text };
    return r.relic;
  }

  /** What a step gave and took, by what the run held before it and holds after it. */
  private got(a: RunLook, b: RunLook, obs: ObsOf<G>): Got {
    const had = byNumber(a.deck), has = byNumber(b.deck);
    const cards = [...has].flatMap(([n, c]) => (had.has(n) ? [] : [c])), gone = [...had].flatMap(([n, c]) => (has.has(n) ? [] : [c]));
    const better = [...has].flatMap(([n, c]) => (had.has(n) && keyOf(had.get(n)!) !== keyOf(c) ? [c] : []));
    // A card with no number of its own that was made better is another one now: it stands for the one that went.
    for (const c of cards.filter((x) => x.uid === undefined)) {
      const was = gone.findIndex((g) => g.uid === undefined && g.card === c.card);
      if (was < 0) continue;
      gone.splice(was, 1);
      better.push(...cards.splice(cards.indexOf(c), 1));
    }
    const relics = b.relics.filter((r) => !a.relics.some((x) => x.relic === r.relic)), lost = a.relics.filter((r) => !b.relics.some((x) => x.relic === r.relic));
    return {
      ...(b.hp === a.hp ? {} : { hp: b.hp - a.hp }),
      ...(b.most === a.most ? {} : { most: b.most - a.most }),
      ...(b.gold === a.gold ? {} : { gold: b.gold - a.gold }),
      ...(cards.length === 0 ? {} : { cards: cards.map((c) => this.face(c, obs)) }),
      ...(gone.length === 0 ? {} : { gone: gone.map((c) => this.face(c, obs)) }),
      ...(better.length === 0 ? {} : { better: better.map((c) => this.face(c, obs)) }),
      ...(relics.length === 0 ? {} : { relics: relics.map((r) => this.relic(r)) }),
      ...(lost.length === 0 ? {} : { lost: lost.map((r) => this.relic(r)) }),
    };
  }

  /** The stop the run stands at: the one it stood at last, or another. */
  private stopAt(run: RunLook): (typeof this.stops)[number] {
    const { act, day, map } = run, at = map?.at ?? null;
    if (map !== undefined) this.acts.set(act, map);
    const last = this.stops.at(-1);
    if (last !== undefined && last.act === act && last.at === at && (map !== undefined || last.day === day)) return last;
    const stop = map?.stops.find((s) => s.id === at);
    const next = { act, day, at, kind: stop?.kind ?? null, name: stop?.name ?? (stop === undefined ? null : (map!.kinds?.[stop.kind] ?? null)), parts: [] };
    this.stops.push(next);
    return next;
  }

  /** What the game itself says of a stop (`GameClient.kept.stop`): as he comes to it only where nothing is said of it yet. Whether it said it of this step. */
  private says(stop: (typeof this.stops)[number], obs: ObsOf<G>, key: ActionKey | null): boolean {
    if (this.game.kept?.stop === undefined || (key === null && stop.said !== undefined)) return false;
    const said = this.game.kept.stop(obs, key);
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
    const seen = this.stands(first), opens = this.game.engine.opening?.(first) ?? null;
    if (opens !== null) this.begins(opens, seen);
  }

  /** The run stands at the stop this state shows, and what the game says of that. */
  stands(at: ObsOf<G>): RunLook | null {
    const seen = lookOf(this.game, at);
    if (seen !== null) this.says(this.stopAt(seen), at, null);
    return seen;
  }

  private begins(m: { readonly id: string; readonly name: string; readonly hp: number }, seen: RunLook | null): void {
    this.fight = { id: m.id, name: m.name, foes: seen?.fight?.foes ?? [], from: m.hp, first: seen, turns: new Map() };
  }

  /** What the fight that ends gave and took beside what it cost: of the deck, the relics and the money all of it, and of health what came as it ended at `hp`. */
  private spoils(b: RunLook, hp: number, obs: ObsOf<G>): Got {
    const first = this.fight?.first ?? null, { hp: _, ...got } = first === null ? {} : this.got(first, b, obs);
    return { ...(b.hp === hp ? {} : { hp: b.hp - hp }), ...got };
  }

  /** `took`: how many turns it was, where no state of them was shown. */
  private ends(result: FightTold["result"], hp: number, parts: PartTold[], got: Got = {}, took = 0): void {
    const f = this.fight;
    if (f === null) return;
    this.fight = null;
    const turns = [...f.turns].map(([n, t]): TurnTold => ({ n, did: counted(t.did, (d) => d.name), cost: t.cost }));
    parts.push({ t: "fight", id: f.id, name: f.name, foes: counted(f.foes.map(({ foe, name }) => ({ foe, name })), (e) => `${e.foe}:${e.name}`), from: f.from, cost: f.from - hp, took: turns.length === 0 ? took : turns.length, result, turns, ...(gave(got) ? { got } : {}) });
  }

  step(key: ActionKey, before: ObsOf<G>, after: ObsOf<G>, marks: ReturnType<NonNullable<GameClient<G>["engine"]["marks"]>>): void {
    const { game } = this;
    const a = lookOf(game, before), b = lookOf(game, after);
    const inFight = this.fight, stop = a === null ? null : this.stopAt(a), parts = stop?.parts ?? this.anywhere();
    const named = inFight === null && stop !== null && this.says(stop, before, key);
    // Regression (one game's lead, 2026-12-24): a game that shows none of its states had one empty box, "1", for a fight of many turns.
    if (inFight !== null && a?.fight !== undefined) {
      const { turn: n } = a.fight, turn = inFight.turns.get(n) ?? { did: [], cost: 0 };
      inFight.turns.set(n, turn);
      turn.did.push(...marks.flatMap((m) => (m.t === "play" ? [{ name: m.name, card: m.card }] : [])));
      // Regression (somebody new to such pages, 2026-12-25): what came back as a fight ended was taken off its last turn, and "−20" stood over turns of 12 and 2.
      if (b !== null) turn.cost += a.hp - (marks.find((m) => m.t === "fought")?.hp ?? b.hp);
      const { foes } = inFight;
      inFight.foes = foes.length === 0 ? a.fight.foes : [...foes, ...a.fight.foes.filter((x) => x.uid !== undefined && !foes.some((f) => f.uid === x.uid))];
    }
    for (const m of marks) {
      if (m.t === "fought") this.ends(m.result, m.hp, parts, b === null ? {} : this.spoils(b, m.hp, after), m.turns);
      // The deck as it was before the way there: what a game lays into it for the fight alone (two empty wagons behind a train) was neither got on the way nor lost in the fight.
      else if (m.t === "fight") this.begins(m, a !== null && b !== null && inFight === null && goesOn(a, b) ? { ...b, deck: a.deck } : b);
    }
    if (a === null || b === null) return;
    if (inFight === null) this.between(key, a, b, before, after, parts, named);
    this.says(this.stopAt(b), after, null);
  }

  /** What he did by a step, as one tells it afterwards: "Fixed Ollie". A name that is no order stands as it is, and whoever is answered stands before the answer: "Friday Money: Gave it back". */
  private did(before: ObsOf<G>, key: ActionKey): string {
    const { engine, kept } = this.game, { did } = didBy(engine, before, key), name = engine.name(before, key);
    if (did.startsWith('chose "')) return name.charAt(0).toUpperCase() + name.slice(1);
    const who = kept?.answers?.(before, key) === true ? /^.*?: /.exec(name)?.[0] ?? "" : "";
    return who + did.charAt(0).toUpperCase() + did.slice(1);
  }

  /** A step of a page between fights. `named`: the stop is named by it already. */
  private between(key: ActionKey, a: RunLook, b: RunLook, before: ObsOf<G>, after: ObsOf<G>, parts: PartTold[], named: boolean): void {
    // Health that comes as an act is left behind is not of the last thing done there: "Remove Ollie" gave 23.
    // And what the way into a fight does to the deck is told with the fight.
    const all = this.got(this.fight !== null && goesOn(a, b) ? { ...a, deck: b.deck } : a, b, after), { hp, ...rest } = all, onward = a.act !== b.act && hp !== undefined;
    this.chosen(key, a, b, before, after, parts, named, onward ? rest : all);
    if (onward) parts.push({ t: "deed", name: `On to act ${b.act}`, of: [], got: { hp } });
  }

  private chosen(key: ActionKey, a: RunLook, b: RunLook, before: ObsOf<G>, after: ObsOf<G>, parts: PartTold[], named: boolean, got: Got): void {
    const { offers, act, map } = a;
    if (offers !== undefined) {
      const { shop, cards, relics } = offers, sig = `${act}:${map?.at ?? a.day}:${shop ? "shop" : [...cards.map(keyOf), ...relics.map((r) => r.relic)].join()}`;
      if (this.offer?.sig !== sig) {
        const part: OfferTold = { t: "offer", shop, cards: cards.map((c) => this.face(c, before)), relics: relics.map((r) => this.relic(r)), got: {} };
        this.offer = { sig, part };
        parts.push(part);
      }
      const at = parts.lastIndexOf(this.offer.part);
      if (gave(got) && at >= 0) this.offer = { sig, part: (parts[at] = { ...this.offer.part, got: added(this.offer.part.got, got) }) as OfferTold };
      return;
    }
    const goes = goesOn(a, b);
    // Where the stops are days, one that a step gave away with nothing else to tell of it is told by that step.
    const spent = this.game.kept?.stop !== undefined && goes && !named && parts.length === 0;
    if (!gave(got) && !spent && this.game.kept?.answers?.(before, key) !== true) return;
    const { engine } = this.game;
    const others = goes || named ? [] : engine.legal(before).filter((l) => l.key !== offeredAs(key)).map((l) => engine.name(before, l.key));
    const deed: DeedTold = { t: "deed", name: named ? "" : this.did(before, key), of: [...new Set(others)].slice(0, 6), got };
    parts.push(deed);
  }

  story(last: ObsOf<G>, whole: boolean): KeptStory {
    const run = lookOf(this.game, last);
    if (this.fight !== null) this.ends(null, run?.hp ?? this.fight.from, run === null ? this.anywhere() : this.stopAt(run).parts, run === null ? {} : this.spoils(run, run.hp, last));
    const end = run === null ? null : { hp: run.hp, most: run.most, gold: run.gold, deck: counted(run.deck.map((c) => ({ card: this.face(c, last) })), (c) => c.card), relics: run.relics.map((r) => this.relic(r)) };
    const acts = [...this.acts].map(([act, map]): ActTold => ({ act, map: mapKept(map) }));
    const stops = this.stops.filter((s) => s.parts.length > 0 || s.at !== null || s.said !== undefined).map(({ day, said, ...s }): StopTold => ({ ...s, ...(this.game.kept?.stop === undefined || day === undefined ? {} : { day }), ...said }));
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

/**
 * A run's last state on a story that did not come to it: the map of the act it ended in, with the way it took there, and what it
 * ended with. The story as it was for a game that does not say what its states show.
 */
export function closed<G extends GameShape>(story: KeptStory, game: Told<G>, last: ObsOf<G>, model: unknown): KeptStory {
  const teller = new Teller(game, model);
  teller.stands(last);
  const { acts, faces, relics, end } = teller.story(last, false);
  if (end === null) return story;
  return { ...story, acts: [...story.acts.filter((a) => !acts.some((b) => b.act === a.act)), ...acts], faces: { ...story.faces, ...faces }, relics: { ...story.relics, ...relics }, end };
}

/** What a run's last line says of it, for a build that cannot step it: its fights, each with its turns and what it cost, and what it ended with. */
export function summed<G extends GameShape>(game: Told<G>, log: RunLog, model: unknown): KeptStory {
  // The shell's own last line says how the run ended and no more (session/record.ts); the chassis's says all of this.
  const said: Partial<RunSummary> | undefined = log.footer?.summary, faces: Record<CardKey, CardFace> = {};
  const face = (id: string): CardKey => {
    const card = id.replace(/\++$/, ""), tier = id.length - card.length, printed = game.wiki?.cardFace?.(card) ?? null;
    const now = printed === null ? null : (faceAt(printed, tier, () => game.upgradesOf?.(printed, model as never)) ?? printed);
    faces[id] = { ...(now ?? plainFace({ uid: 0, card, name: spoken(card), text: "", cost: null, type: "", rarity: "common" })), uid: 0, id: card, tier };
    return id;
  };
  const stops = (said?.cases ?? []).map((c): StopTold => {
    const fight: FightTold = { t: "fight", id: c.case, name: game.renamed?.[c.name] ?? c.name, foes: [], cost: c.hpLost, took: c.turns, result: c.how === "lost" ? "lost" : c.how === "open" ? null : "won", turns: [] };
    return { act: c.act, at: null, kind: null, name: null, parts: [fight] };
  });
  const relics = Object.fromEntries((said?.relics ?? []).map((r) => [r, { name: spoken(r), text: "" }]));
  const { hp, maxHp: most, gold } = said ?? {}, whole = hp !== undefined && most !== undefined && gold !== undefined && said?.deck !== undefined;
  const end = !whole ? null : { hp, most, gold, deck: counted(said.deck.map((c) => ({ card: face(c) })), (c) => c.card), relics: said.relics ?? [] };
  return { v: 1, acts: [], stops, faces, relics, end, whole: false, summed: true };
}

/** Whether this build is the one that played the run, and can step it again. */
export const sameBuild = <G extends GameShape>(game: Pick<Told<G>, "id" | "engine">, { game: of, build, setup }: RunLog["header"]): boolean =>
  of === game.id && build.schema === game.engine.schema && build.contentHash === game.engine.contentHash((setup as { readonly tuning?: string }).tuning ?? null);

/** What stepping a run again comes to: its story, and the fight it was lost in, for "Why did I lose?"; null where this build cannot begin it. */
export type Retold<G extends GameShape> = { readonly story: KeptStory; readonly fights: FightsKept<G> | null } | null;

/**
 * Steps a run again and tells it. `model`: the page's own now, which some games read a card's better face with. A step this
 * build refuses, or a state that is not the one recorded, ends the story there, and it says so (`KeptStory.whole`). `own`:
 * who writes it down in a game that does so itself.
 */
export function* tellRun<G extends GameShape>(game: Told<G>, log: RunLog, model: unknown, own: Pick<KeptOwn<G>, "tells"> | null = null): Generator<void, Retold<G>, void> {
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
  let obs = seenIn(engine, state), fights: FightsKept<G> | null = keptAt(engine, state), whole = true;
  const teller = own === null ? new Teller(game, model) : null, owns = own?.tells(obs);
  teller?.opens(obs);
  for (const act of log.actions) {
    const next = stepped(engine, state, act);
    if (next === null) {
      whole = false;
      fights = null;
      break;
    }
    const after = seenIn(engine, next.state), marks = engine.marks?.(next.log, obs, after) ?? [];
    teller?.step(act.key as ActionKey, obs, after, marks);
    owns?.step(act.key as ActionKey, obs, after, next.log);
    fights = keptAfter(fights, act.key as ActionKey, marks, next.state, engine.ended(next.log));
    [state, obs] = [next.state, after];
    yield;
  }
  if (log.footer !== null && whole && stateHash(state) !== log.footer.hash) whole = false;
  return { story: teller?.story(obs, whole) ?? { v: 1, acts: [], stops: [], faces: {}, relics: {}, end: null, whole, own: owns!.story(obs) }, fights };
}

function stepped<G extends GameShape>(engine: Told<G>["engine"], state: StateOf<G>, act: RunLogAction) {
  try {
    const r = engine.step(state, act.key as ActionKey);
    return r.ok && (act.hash === undefined || stateHash(r.state) === act.hash) ? r : null;
  } catch {
    return null;
  }
}
