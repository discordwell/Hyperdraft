// A made-up floor to play one card on: her second turn against a made-up hunter alone, whose strikes no tuning of the pack's
// hunts moves, with as much health and mana as nothing runs out of. What stands there is said by key ("grenadier", "grenadier+" practised, "grenadier^2"
// grown 2), and what is there after is read back in the same words.

import type { Action, EncSim, EnemyUid, Game, GameState, LogEntry, RunState } from "../../../../packages/core/src/index.ts";
import { SCHEMA, addEnemy, arrivalOrigin, caseId, cardId, contentHash, createLog, encSim, enemyId, initialRun, legalActions, relicId, seed, startEncounter, step } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { flat, packWith } from "./fight.ts";
import { faceAt, cardOf, idOf } from "../../mechanics/fall/data.ts";
import { foeMark, kinPower, powerOf, sourcesOf, toughnessOf } from "../../mechanics/fall/floor.ts";
import { fallOf, fallRunOf } from "../../mechanics/state.ts";
import type { FallState, Follower, Ledger, OrderKind } from "../../mechanics/types.ts";
import { FALL } from "../../mechanics/types.ts";
import type { TestHunt } from "./hunt.ts";
import { HUNT, HUNTER, eat, grow, strike, withHunt } from "./hunt.ts";

/** Health enough that no card fells the hunter. */
const HEALTH = 200;
/** What a row plays on where it names no pack. */
const PACK = packWith();
const MANA = 20;
const DECK = ["nip", "scraps", "grouper", "rockfish", "krill", "moray", "settle", "goatfish"];

const light = (n: number) => strike(n, "light", "through");
const heavy = (n: number) => strike(n, "heavy");
const last = (n: number) => strike(n, "heavy", "through");
/** The hunts of the water's own. Each hunter grows 1 on turn 1, so what lands is 1 more than what stands here. */
const HUNTS = {
  /** It strikes lightly on turn 2 and hard on turn 3, and so on. */
  lone: { turns: [[grow(1)], [light(3)], [heavy(7)], [light(3)], [heavy(8)]], frenzy: [[light(4), last(8)]] },
  /** Two strikes from turn 3. */
  twice: { turns: [[grow(1)], [light(3)], [light(3), light(3)], [heavy(10)]], frenzy: [[light(4), light(4)], [last(13)]] },
  /** On turn 4 it eats up to 3 and strikes. */
  eater: { turns: [[grow(1)], [light(4)], [heavy(9)], [eat(3), light(2)], [last(10)], [light(5)]], frenzy: [[light(5), last(11)]] },
  /** Its numbers show only while the floor glows. No hunter of the game is so since 2026-12-23. */
  dark: { dark: true, turns: [[grow(1)], [heavy(8)], [heavy(8)]] },
} as const satisfies Readonly<Record<string, TestHunt>>;
const isOwn = (key: string): key is keyof typeof HUNTS => Object.hasOwn(HUNTS, key);

const packs = new WeakMap<Game, Map<string, Game>>();
/** The pack with this hunt of the water's own in it, made once. */
function packOf(g: Game, key: keyof typeof HUNTS): Game {
  const made = packs.get(g) ?? new Map<string, Game>();
  packs.set(g, made);
  if (!made.has(key)) made.set(key, withHunt(g, HUNTS[key]));
  return made.get(key)!;
}

export type Given = {
  readonly floor?: readonly string[];
  readonly hand?: readonly string[];
  /** The deck, top first. */
  readonly deck?: readonly string[];
  readonly spent?: readonly string[];
  readonly sources?: readonly string[];
  /** Cards of hers left at home, which are in no fight. */
  readonly home?: readonly string[];
  /** Places that hang closed since the fight before (No Vacancy), by their numbers. */
  readonly shut?: readonly number[];
  readonly kin?: readonly string[];
  readonly keepsakes?: readonly string[];
  readonly food?: number;
  /** The mana of this turn, for a card that asks what is left of it; else more than she can spend, of any colour. */
  readonly mana?: Partial<FallState["mana"]>;
  /** What this turn, the last and the fight have counted so far. */
  readonly turn?: Partial<Ledger["turn"]>;
  readonly last?: Partial<Ledger["last"]>;
  readonly fight?: Partial<Ledger["fight"]>;
  /** Another hunt than the `lone` one: one more of the water's own (`HUNTS`), or a fight of the pack's by its key. */
  readonly hunt?: string;
  /** The hunter's health, and its Sting. */
  readonly health?: number;
  readonly stung?: number;
  /** Her first turn in place of the second. `dealt`: with what the fight opened on, and nothing set out here. */
  readonly first?: "set" | "dealt";
  /** On Hard. */
  readonly hard?: true;
};

type Printed = { readonly key: string; readonly tier: 0 | 1; readonly growth: number };
const read = (s: string): Printed => {
  const m = /^([a-z-]+(?:-\d)?)(\+)?(?:\^(\d+))?$/.exec(s);
  if (m === null) throw new Error(`"${s}" is no card of the water`);
  return { key: m[1]!, tier: m[2] === undefined ? 0 : 1, growth: Number(m[3] ?? 0) };
};
/** A key in the state's words as the pool writes it. */
const said = (id: string): string => id.replaceAll("_", "-");
const TOKEN: Readonly<Record<string, readonly [number, number]>> = { fry: [1, 1], pup: [2, 2], ghost: [0, 3] };

/** What is named as a card is let go: followers, sources, and cards of the hand, the spent pile and those at home, by key, and places as "place 3"; a foe as `at`. */
export type Let = { readonly at?: string; readonly name?: readonly string[]; readonly young?: true; /** The one of hers it is let go on, whose place it takes. */ readonly on?: string };

const isHunter = (e: { readonly enemy: string }): boolean => e.enemy.startsWith("hunter") || e.enemy === HUNTER;

export class Water {
  state: GameState;
  readonly game: Game;
  private readonly health: number;

  constructor(given: Given, pack: Game = PACK) {
    const hunt = given.hunt ?? "lone";
    const g = isOwn(hunt) ? packOf(pack, hunt) : pack;
    this.game = g;
    this.health = given.health ?? HEALTH;
    const cards = [...(given.hand ?? []), ...(given.floor ?? []).filter((k) => TOKEN[read(k).key] === undefined), ...(given.deck ?? DECK), ...(given.spent ?? []), ...(given.sources ?? [])];
    const run = initialRun(g, {
      seed: seed(3),
      difficulty: given.hard === true ? "hard" : "regular",
      forced: {},
      deck: [...cards, "source-glow", ...(given.home ?? [])].map((k) => ({ card: cardId(idOf(read(k).key)), upgraded: read(k).tier === 1, tier: read(k).tier })),
      hp: g.content.economy.maxHp,
      gold: 0,
      relics: (given.keepsakes ?? []).map((k) => relicId(idOf(k))),
      flags: [],
    });
    if (given.home !== undefined) {
      const all = Object.keys(run.deck).map(Number).sort((a, b) => a - b);
      const home = all.slice(all.length - given.home.length);
      run.mech = { ...run.mech, [FALL]: { ...fallRunOf(run), home } };
    }
    if (given.shut !== undefined) run.mech = { ...run.mech, [FALL]: { ...fallRunOf(run), shut: given.shut } };
    this.state = { schema: SCHEMA, contentHash: contentHash(g.content), run, screen: { screen: "board" } };
    startEncounter({ game: g, state: this.state, log: createLog(false) }, { caseId: caseId(isOwn(hunt) ? HUNT : idOf(hunt)), soured: false, street: null });
    for (const k of given.kin ?? []) {
      const es = this.es;
      const enemy = enemyId(idOf(k));
      addEnemy(es, enemy, { origin: arrivalOrigin(es, enemy), cast: null, ownStep: null, from: null });
    }
    if (given.first === undefined) this.take({ t: "endTurn", payload: "" });
    if (given.first === "dealt") this.refill();
    else this.plant(given, run);
  }

  get es(): EncSim {
    return encSim({ game: this.game, state: this.state, log: createLog(false) });
  }
  get s(): FallState {
    return fallOf(this.es)!;
  }

  /** Sets the table as given: every card where it was said to lie, by the order the deck was made in. */
  private plant(given: Given, run: RunState): void {
    const { es, s } = this;
    const uids = Object.keys(run.deck).map(Number).sort((a, b) => a - b);
    const take = (n: number): number[] => uids.splice(0, n);
    const hand = take(given.hand?.length ?? 0);
    const floor = (given.floor ?? []).map((k) => ({ ...read(k), card: TOKEN[read(k).key] === undefined ? take(1)[0]! : null }));
    const deck = take((given.deck ?? DECK).length);
    const spent = take(given.spent?.length ?? 0);
    const sources = take(given.sources?.length ?? 0);
    const { piles } = es.enc;
    piles.hand = hand.map((uid) => ({ ...(piles.hand[0] ?? {}), uid })) as typeof piles.hand;
    piles.window = [];
    piles.unseen = deck as never;
    piles.discard = spent as never;
    piles.exhausted = [...floor.flatMap((f) => (f.card === null ? [] : [f.card])), ...sources, ...uids.filter((uid) => !fallRunOf(run).home.includes(uid))] as never;
    s.followers = floor.map((f, i): Follower => {
      const face = f.card === null ? null : faceAt(cardOf(this.game, idOf(f.key))!, f.tier);
      const [power, toughness] = face?.body === undefined ? TOKEN[f.key]! : [face.body.power, face.body.toughness];
      return { id: 100 + i, card: f.card, key: idOf(f.key), tier: f.tier, joined: i + 1, power, toughness, growth: f.growth, damage: 0, pump: { power: 0, toughness: 0 }, isNew: false, tapped: false, quick: false, stood: 1, stung: 0, young: null, guests: [], held: [], num: 0, more: 0, clear: false, wake: false, until: null };
    });
    s.nextId = 200;
    s.joins = 50;
    // What a thief took on turn 1 lies where it was said to.
    delete s.loot;
    s.sources = sources.map((card, i) => ({ card, colours: cardOf(this.game, idOf(read(given.sources![i]!).key))!.colours, laid: i, rested: false }));
    s.fall = given.food ?? 0;
    Object.assign(s.ledger.turn, given.turn);
    Object.assign(s.ledger.last, given.last);
    Object.assign(s.ledger.fight, given.fight);
    const hunter = es.enc.enemies.find((e) => isHunter(e))!;
    Object.assign(hunter, { hp: this.health, maxHp: this.health });
    if (given.stung !== undefined) foeMark(s, hunter.uid).stung = given.stung;
    this.refill();
    if (given.mana !== undefined) this.s.mana = { glow: 0, drift: 0, heat: 0, any: 0, ...given.mana };
  }

  private refill(): void {
    this.s.mana = { glow: 0, drift: 0, heat: 0, any: MANA };
  }

  /** What each step told, where `saidAs` listens. */
  heard: LogEntry[] | null = null;
  take(a: Action): void {
    const r = step(this.game, this.state, a, { events: this.heard !== null });
    if (!r.ok) throw new Error(`${JSON.stringify(a)} was refused: ${r.rejected.reason}`);
    this.state = r.state;
    this.heard?.push(...(r.events as unknown as LogEntry[]));
  }

  // ---- finding things by their words
  private cardIn(pile: readonly (number | { readonly uid: number })[], k: string): number | undefined {
    const { key, tier } = read(k);
    return pile.map((x) => (typeof x === "number" ? x : x.uid)).find((uid) => {
      const inst = this.es.run.deck[uid as never] as { readonly card: string; readonly tier: number } | undefined;
      return inst !== undefined && inst.card === idOf(key) && (inst.tier > 0 ? 1 : 0) === tier;
    });
  }
  follower(k: string): Follower {
    const f = this.s.followers.find((x) => x.key === idOf(read(k).key));
    if (f === undefined) throw new Error(`no ${k} on the floor: ${this.floor.join(", ")}`);
    return f;
  }
  foe(k: string): EnemyUid {
    const e = this.es.enc.enemies.find((x) => (k === "hunter" ? isHunter(x) : x.enemy === idOf(k)));
    if (e === undefined) throw new Error(`no ${k} in the water`);
    return e.uid;
  }
  private things(names: readonly string[]): string {
    const taken = new Set<string>();
    const free = (t: string): boolean => !taken.has(t) && taken.add(t) !== undefined;
    const { piles } = this.es.enc;
    return names
      .map((k) => {
        if (k.startsWith("place ")) return `p${k.slice(6)}`;
        const { key } = read(k);
        for (const f of this.s.followers) if (f.key === idOf(key) && free(`f${f.id}`)) return `f${f.id}`;
        for (const x of this.s.sources) if (this.es.run.deck[x.card as never] !== undefined && (this.es.run.deck[x.card as never] as { card: string }).card === idOf(key) && free(`s${x.card}`)) return `s${x.card}`;
        for (const uid of [...piles.hand.map((h) => h.uid as number), ...(piles.discard as unknown as number[]), ...fallRunOf(this.es.run).home]) if ((this.es.run.deck[uid as never] as { card: string }).card === idOf(key) && free(`c${uid}`)) return `c${uid}`;
        throw new Error(`nothing to name is called ${k}`);
      })
      .join(".");
  }

  // ---- doing
  /** Plays a card of the hand (a source is laid by it too). */
  cast(k: string, how: Let = {}): this {
    const card = this.cardIn(this.es.enc.piles.hand, k);
    if (card === undefined) throw new Error(`no ${k} in the hand: ${this.hand.join(", ")}`);
    const named = this.things(how.name ?? []);
    const text = [how.young === true ? "young" : "", how.on === undefined ? "" : `in=f${this.follower(how.on).id}`, named].filter((x) => x !== "").join(";");
    this.take({ t: "play", card: card as never, target: how.at === undefined ? null : this.foe(how.at), ...(text === "" ? {} : { how: text }) });
    return this;
  }
  /** Plays guests of the hand, one after another, on to a follower. */
  board(host: string, ...guests: readonly string[]): this {
    for (const k of guests) {
      const card = this.cardIn(this.es.enc.piles.hand, k);
      if (card === undefined) throw new Error(`no ${k} in the hand: ${this.hand.join(", ")}`);
      this.take({ t: "play", card: card as never, target: null, how: `on=f${this.follower(host).id}` });
    }
    return this;
  }
  act(k: string, how: Let = {}): this {
    const at = how.at === undefined ? "" : `>e${this.foe(how.at)}`;
    const named = this.things(how.name ?? []);
    this.take({ t: "mech", id: FALL, payload: `act:f${this.follower(k).id}${at}${named === "" ? "" : `:${named}`}` });
    return this;
  }
  /** One of hers with Rise goes back to her hand. */
  rise(k: string): this {
    this.take({ t: "mech", id: FALL, payload: `rise:f${this.follower(k).id}` });
    return this;
  }
  /** Inks with cards of the hand; one of no colour is said with the colour picked, "nip:h", and one whose ghost takes a place with whose, "krill@fry". */
  ink(...cards: readonly string[]): this {
    const places: string[] = [];
    const parts = cards.map((c) => {
      const [what = "", ...on] = c.split("@");
      places.push(...on.map((k) => `f${this.follower(k).id}`));
      const [k = "", colour = ""] = what.split(":");
      return `c${this.cardIn(this.es.enc.piles.hand, k)}${colour}`;
    });
    this.take({ t: "mech", id: FALL, payload: `ink:${parts.join(".")}${places.length === 0 ? "" : `;in=${places.join(".")}`}` });
    return this;
  }
  /** Answers a look: this one is taken. */
  pick(k: string): this {
    const want = idOf(read(k).key);
    const a = legalActions(this.game, this.state).find((l) => l.action.t === "scryPlace" && this.cardOfPick(l.action.window as readonly number[]) === want);
    if (a === undefined) throw new Error(`${k} is not among the cards shown`);
    this.take(a.action);
    return this;
  }
  /** The card a look's answer takes: the first of its window (core scry `take`). */
  private cardOfPick(window: readonly number[]): string | undefined {
    return (this.es.run.deck[window[0] as never] as { readonly card: string } | undefined)?.card;
  }
  /** Ends the turn: each follower by its key and what it does, "s", "e", "s@kin-mouth-1" (at a part of the hunter), or a guard's "g>h" (the hunter's strike) or "g>kin-squid-1". Those of one key take the orders in turn. `light`: the hunter's strikes she puts her Dazzles on. */
  end(orders: readonly (readonly [string, string])[] = [], light: readonly string[] = []): this {
    const used = new Set<number>();
    const text = orders
      .map(([k, o]) => {
        const f = this.s.followers.find((x) => x.key === idOf(read(k).key) && !used.has(x.id));
        if (f === undefined) throw new Error(`no ${k} to give an order: ${this.floor.join(", ")}`);
        used.add(f.id);
        const [does, against] = o.split(">") as [string, string | undefined];
        const [kind, part] = does.split("@") as [OrderKind, string | undefined];
        return `${f.id}:${kind}${part === undefined ? "" : `@${this.foe(part)}`}${against === undefined ? "" : `>${against.startsWith("kin") ? this.foe(against) : against}`}`;
      })
      .join(",");
    this.take({ t: "endTurn", payload: light.length === 0 ? text : `${text};light:${light.join(".")}` });
    if (this.state.screen.screen === "encounter") this.refill();
    return this;
  }
  /** Puts a card of the deck in her hand. */
  give(k: string): this {
    const { piles } = this.es.enc;
    const uid = this.cardIn(piles.unseen as unknown as number[], k);
    if (uid === undefined) throw new Error(`no ${k} in the deck`);
    piles.unseen = piles.unseen.filter((u) => (u as unknown as number) !== uid);
    piles.hand.push({ ...(piles.hand[0] ?? {}), uid } as never);
    return this;
  }

  // ---- what is there
  private keyOf(uid: number): string {
    const inst = this.es.run.deck[uid as never] as { readonly card: string; readonly tier: number };
    return `${said(inst.card)}${inst.tier > 0 ? "+" : ""}`;
  }
  /** Her followers in the order they joined: "krill 1/1". */
  get floor(): string[] {
    const { es, s } = this;
    return [...s.followers].sort((a, b) => a.joined - b.joined).map((f) => `${said(f.key)} ${powerOf(es, s, f)}/${toughnessOf(es, s, f)}`);
  }
  get kin(): string[] {
    const { es, s } = this;
    return es.enc.enemies.filter((e) => !isHunter(e)).map((e) => `${said(e.enemy)} ${kinPower(es, s, e)}/${e.hp}`);
  }
  get hand(): string[] {
    return this.es.enc.piles.hand.map((h) => this.keyOf(h.uid)).sort();
  }
  get spent(): string[] {
    return (this.es.enc.piles.discard as unknown as number[]).map((u) => this.keyOf(u)).sort();
  }
  /** The deck, top first. */
  get deck(): string[] {
    const { window, unseen } = this.es.enc.piles;
    return ([...window, ...unseen] as unknown as number[]).map((u) => this.keyOf(u));
  }
  get food(): number {
    return this.s.fall;
  }
  /** Mana spent since the turn's start; less than nothing when cards gave more. */
  get paid(): number {
    const { glow, drift, heat, any } = this.s.mana;
    return MANA - glow - drift - heat - any;
  }
  /** Health the hunter has lost. */
  get dealt(): number {
    return this.health - (this.es.enc.enemies.find((e) => isHunter(e))?.hp ?? 0);
  }
  /** Health Maren has lost. */
  get hurt(): number {
    return this.game.content.economy.maxHp - this.state.run.hp;
  }
  get sources(): number {
    return sourcesOf(this.s);
  }
  mark(k: string, what: "stung" | "dazzled"): number {
    return this.s.foes[String(this.foe(k))]?.[what] ?? 0;
  }
}

/** The sentences the log says while this is done. */
export function saidAs(w: Water, does: () => unknown): readonly string[] {
  w.heard = [];
  does();
  const all = flat(w.heard).flatMap((e) => (e.e === "mech" && e.told !== undefined ? [e.told] : []));
  w.heard = null;
  return all;
}

/** What stands on the table after: only what is written is looked at. */
export type After = Partial<Pick<Water, "floor" | "kin" | "hand" | "spent" | "deck" | "food" | "paid" | "dealt" | "hurt" | "sources">> & { readonly also?: (w: Water) => void };
/** A floor, what is done on it, and what comes of it. */
export type Row = readonly [given: Given, does: (w: Water) => unknown, after: After];

/** Plays a row, and gives what came of it beside what it says. */
export function played([given, does, after]: Row, pack: Game = PACK): { readonly is: object; readonly said: object } {
  const w = new Water(given, pack);
  does(w);
  const { also, ...said } = after;
  const is = Object.fromEntries(Object.keys(said).map((k) => [k, w[k as keyof typeof said]]));
  also?.(w);
  return { is, said };
}
