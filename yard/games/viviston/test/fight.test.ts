// The fight, over random fights with every part in all its faces, everybody aboard, every kind of place and every foe:
// what holds for any of them, whoever wrote it. What one part does is in the tests of its file.

import { beforeAll, describe, expect, it } from "vitest";
import { BEGIN_WORDS } from "../content/words.ts";
import { door, resultOf } from "../fight/door.ts";
import { forecast, type FightBook, heldBy, keys, know, RULES, start, step } from "../fight/engine.ts";
import { roller } from "../fight/players.ts";
import { broughtUpFight } from "../fight/older.ts";
import { type Arm, type FoeKind, onHard, type Part, type Rule, type State } from "../fight/types.ts";
import { actText, tell, tellAll, textOf } from "../fight/words.ts";
import type { Begin, Json } from "../rules/types.ts";
import { BOOK, allowed, ask, board, end, night, press } from "./board.ts";

const FIGHTS = 400;
const FACES = [null, "own", "metal", "both"] as const;

/** Hooks that have run, and numbers a rule has read, by "part way hook" and "part way number". */
const ran = new Set<string>();
const read = new Set<string>();
type Hook = (c: unknown, a: unknown, n: Record<string, number>, ...rest: unknown[]) => unknown;
const watched = (who: string, on: object | undefined): object => Object.fromEntries(Object.entries(on ?? {}).map(([name, hook]) => [name, (c: unknown, a: unknown, n: Record<string, number>, ...rest: unknown[]) => {
  ran.add(`${who} ${name}`);
  return (hook as Hook)(c, a, new Proxy(n, { get: (of, key) => { read.add(`${who.split(" ")[0]} ${String(key)}`); return of[String(key)]; } }), ...rest);
}]));
const watchedPart = (p: Part): Part => ({
  ...p, on: watched(`${p.id} -`, p.on), ...(p.own ? { own: { ...p.own, on: watched(`${p.id} own`, p.own.on) } } : {}), ...(p.metal ? { metal: { ...p.metal, on: watched(`${p.id} metal`, p.metal.on) } } : {}),
});
const watchedRule = (id: string, r: Rule<any>): Rule<any> => ({ ...r, on: watched(`${id} -`, r.on), ...(r.asks ? { asks: { ...r.asks, on: watched(`${id} asks`, r.asks.on) } } : {}) });
const each = <T, U>(of: Readonly<Record<string, T | undefined>>, f: (id: string, x: T) => U): Record<string, U> => Object.fromEntries(Object.entries(of).flatMap(([id, x]) => (x === undefined ? [] : [[id, f(id, x)]])));
const { post: _, ...KINDS } = BOOK.foes;
/** Sits aboard in every fight and does nothing: it is told of each act that a foe is about to do. */
const acted: { foe: string; always: boolean }[] = [];
const watcher: Rule<any> = { n: {}, text: "", on: { foeActs: (_c, _a, _n, act, f) => acted.push({ foe: f.id, always: act.always === true }) > 0 } };
const watchedBook: FightBook = { ...BOOK, parts: each(BOOK.parts, (_id, p) => watchedPart(p)), people: { ...each(BOOK.people, watchedRule), watcher }, places: each(BOOK.places, watchedRule) };
const K = know(watchedBook);
const DOOR = door(watchedBook);

const frozen = <T>(x: T): T => {
  if (typeof x === "object" && x !== null && !Object.isFrozen(x)) {
    Object.freeze(x);
    Object.values(x).forEach(frozen);
  }
  return x;
};
const text = (x: unknown): string => JSON.stringify(x);
const events = (all: readonly Json[], t: string): boolean => all.some((e) => (e as { t: string }).t === t);
/** Which acts of which ship, in which of its forms, stood announced in a fight that was saved. */
const saved = new Set<string>();
const formIn = (s: State, f: State["foes"][number]): "hard" | "regular" => (s.hard === true && f.memo["blood"] === undefined ? "hard" : "regular");
/** The first few of each kind of fault, with how to come to it. */
const faults: Record<string, string[]> = {};
const fault = (kind: string, how: string): void => { const had = (faults[kind] ??= []); if (had.length < 5) had.push(how); };

/** What must hold of any state. */
function sound(s: State): string | null {
  const ids = [...s.arms, ...s.deck, ...s.gone, ...s.later].map((c) => c.id).concat(s.things.flatMap((x) => (x.card ? [x.card.id] : [])), s.things.map((x) => x.id), s.foes.map((f) => f.id));
  if (new Set(ids).size !== ids.length) return "something is there twice";
  if (s.blood > s.max) return "more blood than she can have";
  if (s.over === null && s.foes.some((f) => f.hull <= 0)) return "a foe with no hull";
  if (s.things.some((x) => x.n <= 0 || !Number.isInteger(x.n))) return "a thing with no number";
  if (s.wounds.some((w) => w.n < 0 || !Number.isInteger(w.n))) return "a wound with no number";
  const here = new Set([...ids, ...s.wounds.flatMap((w, r) => (w.n > 0 ? [`w${r}`] : [])), ...s.people.map((p) => `q${p.id}`), "o", "d"]);
  for (const a of s.arms) for (const id of heldBy(a)) if (!here.has(id)) return `${a.card} holds ${id}, which is not there`;
  const seats = s.arms.flatMap((a) => (a.at < 0 ? [] : [a.at]));
  if (new Set(seats).size !== seats.length) return "two hands in one place";
  return null;
}

const partIds = Object.values(BOOK.parts).filter((p) => !p.brief).map((p) => p.id).sort();
const personIds = Object.keys(BOOK.people).sort();
const placeIds = ["plain", ...Object.keys(BOOK.places).sort()];
const foeIds = Object.keys(KINDS).sort();
const deckOf = (seed: number): { uid: string; id: string; way: (typeof FACES)[number] }[] => {
  const d = roller(seed);
  // Every part comes round in every face; beside it, whatever comes.
  return Array.from({ length: 12 }, (_, i) => {
    const at = seed * 7 + i;
    const id = (i < 7 ? partIds[at % partIds.length] : partIds[Math.floor(d() * partIds.length)]) as string;
    const p = BOOK.parts[id] as Part;
    return { uid: `c${i}`, id, way: p.own && p.metal ? (FACES[Math.floor(d() * 4)] ?? null) : null };
  });
};
const HOWS = Object.keys(BEGIN_WORDS) as Begin[];
/** `whose`: somebody aboard, a kind of place, or ships, that must be there; ships so asked for break soon. */
function begin(seed: number, deck = deckOf(seed), whose: readonly string[] = []): State {
  const d = roller(seed * 31);
  const some = <T>(of: readonly T[], n: number): T[] => { const left = [...of]; return Array.from({ length: Math.min(n, left.length) }, () => left.splice(Math.floor(d() * left.length), 1)[0] as T); };
  const foes = Array.from({ length: 1 + Math.floor(d() * 4) }, () => foeIds[Math.floor(d() * foeIds.length)] as string), asked = whose.filter((x) => x in KINDS);
  foes.splice(0, asked.length, ...asked);
  return start(K, {
    seed, group: "", act: 1, rank: "fight", foes, ...(foes.length > 1 && seed % 3 === 0 ? { arrives: [{ foe: foes.length - 1, turn: 3 + (seed % 2) }] } : {}), deck, people: [...new Set([...whose.filter((x) => x in BOOK.people), ...some(personIds, 3), "watcher"])].map((id) => ({ id, counts: {} })),
    places: [...Array.from({ length: 5 }, () => whose.find((x) => x in BOOK.places) ?? "plain"), ...some(placeIds, 2)], blood: 30 + Math.floor(d() * 41), max: 70, containers: Math.floor(d() * 17), ...(d() < 0.25 ? { battle: true as const, lights: Math.floor(d() * 81) - 40 } : { lights: Math.floor(d() * 41) }), hits: d() < 0.3 ? 0.75 : 1, begins: d() < 0.4 ? [HOWS[Math.floor(d() * HOWS.length)] as Begin] : [], carry: {},
    // Every second fight is on Hard, with the hull of a later act.
    hard: seed % 2 === 0, hulls: asked.length > 0 ? 0.2 : seed % 2 === 0 ? 1.3 : 1,
    // In some, ships come back that cost her blood.
    ...(foes.length < 3 && seed % 3 !== 0 && seed % 5 < 2 ? { back: some(foeIds, 2).map((kind) => ({ kind, blood: 1 + Math.floor(d() * 30) })) } : {}),
  });
}
const OFTEN: Readonly<Record<string, number>> = { grab: 6, move: 1.5, pass: 1.5, strike: 3, throw: 4, put: 1, drop: 0.8, use: 3, sit: 0.5, swarm: 1, end: 1.6 };
/** Something comes down on her where nobody can know before: a blow, or their Swarmers. */
const vague = (events: readonly Json[]): boolean => (events as readonly { readonly t: string; readonly rib?: number | null }[]).some((e) => e.t === "unknown" || (e.t === "boards" && e.rib === null));

/** One random fight. `look` is told of each step before it is done. */
function romp(seed: number, look: (s: State, key: string, how: () => string) => void, deck = deckOf(seed), whose: readonly string[] = []): void {
  const d = roller(seed * 77);
  let s = begin(seed, deck, whose);
  const pressed: string[] = [];
  const how = (): string => `seed ${seed}: ${pressed.slice(-6).join(" ")}`;
  for (let i = 0; i < 150 && s.over === null && s.turn < 14; i++) {
    const by = new Map<string, string[]>();
    for (const key of keys(K, s)) { const v = key.split(":")[0] as string; by.set(v, [...(by.get(v) ?? []), key]); }
    let x = d() * [...by.keys()].reduce((n, v) => n + (OFTEN[v] ?? 1), 0);
    const kind = [...by.keys()].find((v) => (x -= OFTEN[v] ?? 1) <= 0) ?? "end";
    const of = by.get(kind) as string[];
    const key = of[Math.floor(d() * of.length)] as string;
    pressed.push(key);
    try {
      look(s, key, how);
      s = step(K, s, key).state;
    } catch (e) {
      return fault("it throws", `${how()}: ${String(e)}`);
    }
    const wrong = sound(s);
    if (wrong !== null) return fault("it is not sound", `${how()}: ${wrong}`);
  }
}

const hooksOf = (who: string, on: object | undefined): string[] => Object.keys(on ?? {}).map((h) => `${who} ${h}`);
/** A part's hook that both its ways replace never runs in the part itself but as it is. */
const partHooks = (p: Part): string[] => [...hooksOf(`${p.id} -`, p.on), ...hooksOf(`${p.id} own`, p.own?.on), ...hooksOf(`${p.id} metal`, p.metal?.on)];
/** What the people aboard and the places do. */
const ruleHooks = Object.entries({ ...BOOK.people, ...BOOK.places }).flatMap(([id, r]) => [...hooksOf(`${id} -`, r?.on), ...hooksOf(`${id} asks`, r?.asks?.on)]);
const printed = (t: string): string[] => [...t.matchAll(/\{(\w+)/g)].map((m) => m[1] as string).filter((x) => x !== "grip" && x !== "places");
/** Said, and right, though no hook reads them. */
const SAID: Readonly<Record<string, string>> = {
  "greenThumb second": "x times `times`, worked out beside them", "greenThumb third": "the same once more",
  "lap x": "the engine calls a held person's hooks once more for each hand that holds them", "milkTeeth one": "the grip of a finger, which is a part of its own",
};
/** What of this part, dealt this way, has not come up yet: hooks that have not run, printed numbers that nothing has read. */
const unseen = (p: Part, way: "own" | "metal" | null): string[] => {
  const its = way === null ? p : p[way];
  return [...hooksOf(`${p.id} ${way ?? "-"}`, its?.on).filter((h) => !ran.has(h)), ...printed(its?.text ?? "").map((x) => `${p.id} ${x}`).filter((x) => !read.has(x) && !(x in SAID))];
};
const TIME = 180_000;
/** So many fights for a rare moment at the most. */
const RARE = 1000;
/** How often each comparison was made, so that none stands on nothing. */
const compared = { acts: 0, ends: 0, wins: 0, caught: 0, broken: 0, left: 0 };
/** What a ship does and no other kind, in either of its forms. */
const ownActs = Object.entries(KINDS as Record<string, FoeKind>).flatMap(([id, k]) => [["regular", k], ["hard", onHard(k)]].flatMap(([form, x]) => Object.keys((x as FoeKind).does ?? {}).map((t) => `${id} ${form} ${t}`)));
beforeAll(() => {
  const look = (s: State, key: string, how: () => string): void => {
    frozen(s);
    const r = step(K, s, key);
    if (events(r.events, "fuse")) fault("a turn that does not end", how());
    // The players in fight/players.ts try their acts with nobody listening. A Throwing Iron never grew for them: the ships it hit were counted out of the events (found 2026-12-25).
    if (text(step(K, s, key, true).state) !== text(r.state)) fault("an act nobody hears does something else", how());
    // Saved here and opened by another build, it is the same fight, and the same act does the same in it. Clearance on Hard lost "No hand can grab it this turn" by that, and a Lyrebird that came back its hull (found 2026-12-25).
    const opened = broughtUpFight(KINDS, JSON.parse(text(s)) as State);
    for (const f of s.foes) for (const { t } of f.acts) saved.add(`${f.kind} ${formIn(s, f)} ${t}`);
    if (text(opened) !== text(s)) fault("a saved fight opens as another", how());
    if (text(step(K, opened, key)) !== text(r)) fault("the same act does something else", how());
    // What the page tries on what it was shown is what happens, unless the act says that it shows something.
    const seen = frozen(DOOR.see(s) as State);
    const a = DOOR.read(seen, key);
    if (a === null) fault("what she sees cannot be done", how());
    else if (key !== "end") {
      const real = DOOR.step(s, a);
      if (!real.reveals) compared.acts++;
      if (!real.reveals && text(DOOR.see(real.state)) !== text(DOOR.see(DOOR.step(seen, a).state))) fault("what she sees comes out differently", how());
    } else {
      // 2026-12-22: Tam's hands let go before the ships had acted, and a ship with a full ring fired. "A caught foe that fires breaks the one rule I trusted."
      const ring = s.foes.filter((x) => ask(s).caught(x));
      compared.caught += ring.length;
      acted.length = 0;
      forecast(K, s);
      // 2026-12-22: "On the first turn no foe acts", and they scraped her all the same.
      for (const x of s.foes) if (x.still > 0 && acted.some((y) => y.foe === x.id)) fault("a foe acts that does nothing this turn", `${how()}: ${x.kind}`);
      for (const x of ring) if (acted.some((y) => y.foe === x.id && !y.always)) fault("a caught foe acts", `${how()}: ${x.kind}; ${s.people.map((p) => p.id).join(" ")}; ${s.arms.filter((a) => a.on !== null).map((a) => `${a.card} ${a.way ?? ""} on ${a.on}`).join(", ")}`);
      const f = forecast(K, seen);
      if (!f.showed && !vague(f.events)) compared.ends++;
      if (f.state.over !== null) compared.wins++;
      // A won fight pays what was foretold, whether the last ship breaks or leaves.
      if (!f.showed && !vague(f.events) && f.state.over === "won") {
        if (text(resultOf(K, f.state)) !== text(resultOf(K, r.state))) fault("a won fight does not pay what was foretold", how());
        if (events(r.events, "leave")) compared.left++; else compared.broken++;
      }
      if (!f.showed && !vague(f.events) && text(r.events.slice(0, f.events.length)) !== text(f.events)) fault("the end of the turn is not as foretold", how());
      // A light went out and a person had seen no sign of it (2026-12-22): what the turn takes from her stands in the forecast, a light with a sign of its own.
      const has = (x: State): string => text([x.lights, x.blood, x.wounds.map((w) => w.n)]);
      if (!f.showed && !vague(f.events) && r.state.over === null && has(f.state) !== has(r.state)) fault("the turn takes what was not foretold", `${how()}: ${has(f.state)}, then ${has(r.state)}`);
      if (s.battle === undefined && events(f.events, "dark") !== f.state.lights < s.lights) fault("the turn takes what was not foretold", `${how()}: a light goes out unsaid`);
      // A blow at a place nobody knows yet can bring in what stops the next one: Petty's container before a rib.
      if (!f.showed && !(f.state.over === "lost" && vague(f.events)) && f.state.over !== r.state.over && f.state.over !== null) fault("the end of the fight is not as foretold", how());
      const other = step(K, { ...s, dice: 12345 }, "end");
      if (!f.showed && !vague(f.events) && text(other.events.slice(0, f.events.length)) !== text(f.events)) fault("the forecast hangs on hidden dice", how());
    }
  };
  for (let seed = 1; seed <= FIGHTS; seed++) romp(seed, look);
  // Where a ship does another one's job (the Relief), that one is there too.
  for (const act of ownActs) { const [id = "", , t = ""] = act.split(" "), whose = [id, ...foeIds.filter((x) => x !== id && Object.hasOwn(KINDS[x]?.does ?? {}, t)).slice(0, 1)]; for (let seed = 1; seed <= 400 && !saved.has(act); seed++) romp(seed, look, deckOf(seed), whose); }
  // A ship is dragged along her with a hand on it that answers that, and with one that never lets go but by it: hundreds of random fights did not come to either.
  let drag = board({ hand: ["keelhaul:12", "deadAhead:12", "coldHands:1"], on: { a0: "f1", a1: "f1", a2: "f1" }, foes: [{ hull: 400 }], turn: 2 });
  for (const key of ["put:f1:0", "put:f1:4"]) drag = step(K, drag, key).state;
  // A Finger is in no deck: another hand has to make it first, and whether one did hung on which ships there are.
  step(K, board({ hand: ["finger", "palm"], on: { a0: "f1" }, foes: [{ hull: 90 }] }), "end");
  // What else needs a rare moment gets decks, or places and company, of its own until it comes.
  for (const p of Object.values(BOOK.parts)) if (!p.brief) for (const way of [null, "own", "metal"] as const) {
    for (let seed = 1; seed <= RARE && unseen(p, way).length > 0; seed++) romp(seed, () => {}, [...Array.from({ length: 5 }, (_, i) => ({ uid: `x${i}`, id: p.id, way })), ...deckOf(seed).slice(0, 7)]);
  }
  for (const h of ruleHooks) for (let seed = 1; seed <= 400 && !ran.has(h); seed++) romp(seed, () => {}, deckOf(seed), h.split(" ").slice(0, 1));
}, TIME);

describe("any fight", () => {
  for (const [kind, what] of Object.entries({
    "it throws": "no act that is offered throws, whoever plays it", "it is not sound": "nothing is there twice, held and not there, or less than nothing", "a turn that does not end": "no act sets off hooks without end",
    "a saved fight opens as another": "a fight saved in the middle opens as it was", "the same act does something else": "the same state and act give the same fight, saved in between or not", "an act nobody hears does something else": "an act that a player only tries comes to the same as one that is done", "what she sees cannot be done": "every act can be tried on what she sees", "what she sees comes out differently": "an act that shows nothing comes to the same on what she sees",
    "a foe acts that does nothing this turn": "what does nothing this turn does nothing at all, not even what a caught one still does",
    "a caught foe acts": "what is caught when the turn is ended does not act that turn, but for what its own line says it does all the same",
    "the end of the turn is not as foretold": "the end of a turn is what was foretold", "the turn takes what was not foretold": "what the end of a turn takes from her was in the forecast", "the end of the fight is not as foretold": "a fight foretold as over is over", "a won fight does not pay what was foretold": "a won fight pays what was foretold, whichever way it was left", "the forecast hangs on hidden dice": "a forecast that says so of nothing hangs on nothing hidden",
  })) it(what, () => expect(faults[kind] ?? []).toEqual([]));

  it("was saved while each ship was about to do each thing that only it does, on Regular and on Hard", () => {
    expect(ownActs.filter((x) => !saved.has(x))).toEqual([]);
  });
  it("was looked at often enough", () => {
    expect(compared.acts).toBeGreaterThan(5000);
    expect(compared.ends).toBeGreaterThan(1000);
    expect(compared.wins).toBeGreaterThan(100);
    expect(compared.caught).toBeGreaterThan(100);
    expect(compared.broken).toBeGreaterThan(20);
    expect(compared.left).toBeGreaterThan(2);
  });
  it("looks the same to her whatever the order of the deck and the dice", () => {
    for (let seed = 1; seed <= 40; seed++) {
      const s = begin(seed);
      expect(DOOR.see({ ...s, dice: s.dice ^ 0x5bd1e995, deck: [...s.deck].reverse() })).toEqual(DOOR.see(s));
      expect(DOOR.see(DOOR.guess(s, 7))).toEqual(DOOR.see(s));
    }
  });
  it("every act has a line, and everything on the board has its words", () => {
    for (let seed = 1; seed <= 60; seed++) {
      const s = begin(seed);
      for (const a of DOOR.legal(s)) expect(a.text, a.key).not.toMatch(/undefined|\{|^$/);
      for (const [id, t] of Object.entries(tellAll(K, s))) expect(`${t.title} ${t.words} ${t.now ?? ""} ${t.next ?? ""}`, id).not.toMatch(/undefined|NaN|\{/);
      expect(actText(K, s, "end")).toBe("End the turn");
    }
  });
});

describe("every rule", () => {
  it("of a part, a person and a place has run in these fights", () => {
    const all = [...Object.values(BOOK.parts).flatMap(partHooks), ...ruleHooks];
    expect(all.filter((h) => !ran.has(h))).toEqual([]);
  });
  const typed = /\d|\b(two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twice)\b/i;
  const bare = (t: string): string => t.replace(/\{[^}]*\}/g, "");
  it("prints its numbers and types none", () => {
    const texts: [string, string][] = [
      ...Object.values(BOOK.parts).flatMap((p): [string, string][] => [[p.id, p.text], [p.id, p.now?.text ?? ""], ...[p.own, p.metal].flatMap((w): [string, string][] => (w ? [[`${p.id} ${w.name}`, w.text], [`${p.id} ${w.name}`, w.now?.text ?? ""]] : []))]),
      ...Object.entries({ ...BOOK.people, ...BOOK.places }).flatMap(([id, r]): [string, string][] => (r ? [[id, r.text], [id, r.asks?.text ?? ""]] : [])),
      ...Object.entries(KINDS as Record<string, FoeKind>).map(([id, f]): [string, string] => [id, f.text]),
    ];
    expect(texts.filter(([, t]) => typed.test(bare(t))).map(([id, t]) => `${id}: ${t}`)).toEqual([]);
    for (const p of Object.values(BOOK.parts)) for (const way of FACES) expect(() => textOf(p, way), p.id).not.toThrow();
  });
  it("reads every number that a part prints", () => {
    const all = Object.values(BOOK.parts).flatMap((p) => [p.text, p.own?.text ?? "", p.metal?.text ?? ""].flatMap(printed).map((x) => `${p.id} ${x}`));
    expect([...new Set(all)].filter((x) => !read.has(x) && !(x in SAID))).toEqual([]);
  });
});

describe("how a fight begins", () => {
  const first = (...begins: Begin[]): State => start(K, {
    seed: 5, group: "", act: 1, rank: "boss", foes: ["bailiff"], deck: Array.from({ length: 9 }, (_, i) => ({ uid: `c${i}`, id: "palm", way: null })), people: [], places: Array.from({ length: 5 }, () => "plain"),
    blood: 60, max: 70, containers: 3, lights: 40, hits: 1, begins, carry: {},
  });
  // 2026-12-22: "wounded" and "weak" came with the fight and did nothing. A kind that is added without a rule fails here.
  it.each(Object.keys(BEGIN_WORDS) as Begin[])("%s: her first sight of the board is another", (how) => {
    const bare = (s: State): string => text({ ...s, begins: [] });
    expect(bare(first(how))).not.toBe(bare(first()));
  });
  it("wounded: a wound in her middle rib, as large as the words say, and it bleeds this turn", () => {
    const s = first("wounded", "unseen");
    expect(s.wounds.map((w) => w.n)).toEqual([0, 0, RULES.wounded, 0, 0]);
    expect(BEGIN_WORDS.wounded).toContain(` ${RULES.wounded} `);
    expect(forecast(K, s).state.blood).toBe(60 - RULES.wounded);
  });
  it("weak: the first hand on the boss counts double, for as long as it holds on, and none after it", () => {
    const s = first("weak");
    const [a, b, c] = s.arms.map((x) => x.id) as [string, string, string];
    const at = press(s, `grab:${a}:f1`, `grab:${b}:f1`);
    expect([ask(at).power(at.arms[0] as Arm), ask(at).power(at.arms[1] as Arm), ask(at).gripOn("f1")]).toEqual([6, 3, 9]);
    expect(night(at).foes[0]?.hull).toBe((s.foes[0]?.hull ?? 0) - 9);
    expect(ask(press(at, `drop:${a}`, `grab:${c}:f1`)).gripOn("f1")).toBe(6);
  });
  it("unseen: they show nothing and do nothing on the first turn, and are themselves on the second", () => {
    const s = first("unseen");
    expect([s.foes.flatMap((f) => f.acts), night(s).blood]).toEqual([[], 60]);
    expect(end(s).foes.flatMap((f) => f.acts).length).toBeGreaterThan(0);
  });
});

describe("found in play", () => {
  // 2026-12-22: with as many Clerks there as it may have, the boss's sign still said that one comes.
  it("says that it calls another only when another can come", () => {
    const calls = { acts: [{ t: "call", of: "clerk", most: 1 }] } as const;
    const said = (s: State): string | undefined => tell(K, s, "f1").now;
    expect(said(board({ hand: ["palm"], foes: [calls] }))).toBe("Calls a clerk.");
    const full = board({ hand: ["palm"], foes: [calls, { kind: "clerk", hull: 3 }] });
    expect(said(full) ?? "").toBe("");
    expect(night(full).foes.length).toBe(2);
    // The one that is there breaks first, so the next one comes.
    expect(said(press(full, "grab:a0:f2"))).toBe("Calls a clerk.");
  });
  // 2026-12-22: a hand whose throw was put off slipped, and stayed in play with no grip.
  it("a hand that loses what it was to throw next turn is spent like any other", () => {
    const s = end(board({ hand: ["sling"], foes: [{ kind: "usualChannels", acts: [] }], crates: 1, on: { a0: "c0" }, blood: 70 }));
    const t = press(s, "throw:c0:f1");
    expect(t.arms.find((a) => a.id === "a0")?.waits).toBe("throw:c0:f1");
    expect(end(t).arms.every((a) => a.grip > 0)).toBe(true);
  });
  // 2026-12-22, the first stranger: Tam's hands let go before the ships acted, and a ship in a full ring fired.
  it("a foe that was caught as the turn ended does nothing in it, whatever has let go since; one that the squeeze catches still does", () => {
    const foes = [{ hull: 90, pull: 3, acts: [{ t: "shot" as const, rib: 2, n: 9 }] }];
    const tam = night(board({ hand: ["palm"], foes, on: { a0: "f1" }, turn: 3, people: ["tam"] }));
    expect([tam.wounds[2]?.n, tam.arms.some((a) => a.on === "f1")]).toEqual([0, false]);
    const boots = night(board({ hand: ["goodBoots+own", "palm"], foes, on: { a1: "f1", a0: "a1" } }));
    expect([boots.wounds[2]?.n, ask(boots).caught(boots.foes[0]!)]).toEqual([0, false]);
    const hug = night(board({ hand: ["hug"], foes: [{ ...foes[0]!, pull: 5 }], on: { a0: "f1" } }));
    expect(hug.wounds[2]?.n).toBe(9);
  });
  // 2026-12-22: Hug made a foe that had been let go easy to hold, and it stood before its own shot.
  it("a foe that is loose as the turn ends stands in front of nothing", () => {
    const s = press(board({ hand: ["hug", "palm"], foes: [{ hull: 50, pull: 5, acts: [{ t: "shot", rib: 2, n: 9 }] }] }), "grab:a0:f1", "grab:a1:f1", "put:f1:2", "drop:a1");
    expect(end(s).wounds[2]?.n).toBe(9);
  });
  // 2026-12-22: a Boa's own turns count for catching, but its turn was counted after the hold was asked: never caught.
  it("a foe has been caught for as many turns as it was so when they ended", () => {
    const turns: (number | undefined)[] = [];
    let s = board({ hand: ["boa:6"], foes: [{ hull: 90, pull: 7 }], on: { a0: "f1" } });
    for (let i = 0; i < 3; i++) turns.push((s = end(s)).foes[0]?.turns);
    expect(turns).toEqual([0, 1, 2]);
  });
  // 2026-12-22: only what the wounds bled was asked about, and she played on at 0.
  it("blood that a foe's act takes counts at once", () => {
    const s = board({ hand: ["palm"], foes: [{ kind: "tick", acts: [{ t: "graze", n: 3, always: true }] }], blood: 3 });
    expect([night(s).over, night({ ...s, blood: 4 }).over]).toEqual(["lost", null]);
  });
  // 2026-12-22: "Next turn it fires 16", and 17 to 20 came: the sign left out the siege, and what had been taken off it.
  it.each(["picket", "oyster"])("a gun that loads says what it will fire, and when: %s", (kind) => {
    for (const lights of [40, 25, 10]) for (const hits of [1, 0.7]) for (const begins of [[], ["seen"]] as Begin[][]) for (const less of [0, 3]) for (const foes of [[kind], [kind, kind]]) {
      const f = ask({ ...board({ hand: ["palm"], foes, blood: 999, lights }), hits, begins });
      f.aim();
      if (less > 0) for (const x of f.s.foes) f.weaken(x, less);
      const said = new Map<string, number | undefined>();
      let checked = 0;
      for (let s = f.s, turn = 1; turn <= 5; turn++, s = { ...end(s), lights }) for (const x of s.foes) {
        const shot = x.acts.find((q) => q.t === "shot");
        const at = `${x.id} ${s.turn}`;
        if (said.has(at)) { expect([at, shot?.n]).toEqual([at, said.get(at)]); checked++; }
        const load = x.acts.find((q) => q.t === "load");
        if (load !== undefined) said.set(`${x.id} ${s.turn + (load.in ?? 1)}`, load.n);
      }
      expect(checked).toBeGreaterThan(0);
    }
  });
  // 2026-12-22: Hug took all 3 off a lob of 3, and a shell of 0 was in the air.
  it("a lob that is weakened to nothing does not fly", () => {
    const s = board({ hand: ["palm"], foes: [{ hull: 20, pull: 9, acts: [{ t: "lob", rib: 2, n: 0 }] }] });
    expect(night(s).things).toEqual([]);
  });
  it("what cannot be done is not offered and not taken", () => {
    const s = board({ hand: ["palm", "palm"], foes: [{ hull: 20, pull: 3 }], on: { a0: "f1" } });
    expect(allowed(s, "throw:f1:f1")).toBe(false);
    expect(DOOR.read(s, "grab:a0:c9")).toBeNull();
  });
});
