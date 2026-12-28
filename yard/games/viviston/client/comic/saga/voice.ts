// The narrator: what is said over the pictures of an act, as one text that runs on from picture to picture (asked for so by
// the owner, 2026-12-26: "it reads like a log; it's supposed to be a comic and narrative"). The lines themselves are written
// by hand (`story/comic/lines.json`, and the plainest in `plain.ts`); here they are chosen, by what was so in this run, and
// joined: a sentence that ends in "…" is taken up by the next picture. Pure: the same for the page, the tests and a printout.

import { book, tongue } from "../../../content/game.ts";
import EVENTS from "../../../story/comic/event-lines.json" with { type: "json" };
import LINES from "../../../story/comic/lines.json" with { type: "json" };
import PEOPLE from "../../../story/comic/people-lines.json" with { type: "json" };
import PARTS from "../../../story/comic/part-lines.json" with { type: "json" };
import { PLAIN } from "../../../story/comic/plain.ts";
import { filledBy } from "./about.ts";
import type { Turn, Who } from "./log.ts";
import { aShip, gang, handOf, leftOf, nameOf, says, spell, theShip, upper, whenOf } from "./names.ts";
import { type Fact, type Scene, type Told, heldWreck, kindsIn } from "./story.ts";

/** What has to be so for a line to be said. */
export type Need = "hair" | "close" | "hurt" | "fatal" | "heavy" | "only" | "again" | "many" | "lastOne" | "boxes0" | "boxes1" | "boxes2" | "boxesFew" | "boxesMany" | "down" | "kept" | "dark" | "slow" | "quick" | "alone" | "first" | "act1" | "act2" | "act3" | "scarred" | "low" | "boxWeapon" | "struck" | "torn" | "box" | "most" | "last" | "wreck" | "long" | "calm" | "dim" | "linked" | "used" | "strikes" | "blows" | "mended" | "cut" | "final";
/** One to three captions that belong together. `slot`: where they are said, `key`: of which ship, hand or person; "" fits all. */
export type Line = { readonly slot: string; readonly key: string; readonly needs?: readonly string[]; readonly say: readonly string[]; /** It winks, or it says plainly what was so. */ readonly dry?: boolean };
/** The captions of each scene, in the order of the scenes. */
export type Words = readonly (readonly string[])[];
/** Two captions of one line, where they stand as one: what the first left open the second goes on with. */
const run = (say: readonly string[]): string => say.reduce((a, b) => `${a} ${a.endsWith("…") && b.startsWith("…") ? b.slice(1) : b}`);
/** What has been said: in this run, which is said no second time, and in others not long ago, which waits until there is nothing else. */
export type Memory = { readonly said: ReadonlySet<string>; readonly heard: ReadonlySet<string> };
export const NOTHING: Memory = { said: new Set(), heard: new Set() };

const BY = new Map<string, { readonly line: Line; readonly id: string; readonly plain: boolean }[]>();
/** A line by a short name of its own, the same as long as its words are. */
function idOf({ slot, key, say }: Line): string { let h = 0x811c9dc5; for (const c of `${slot}|${key}|${say.join("|")}`) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0; return h.toString(36); }
for (const [all, plain] of [[LINES as readonly Line[], false], [EVENTS as readonly Line[], false], [PEOPLE as readonly Line[], false], [PARTS as readonly Line[], false], [PLAIN, true]] as const) for (const line of all) { const k = `${line.slot}|${line.key}`, had = BY.get(k); if (had === undefined) BY.set(k, [{ line, id: idOf(line), plain }]); else had.push({ line, id: idOf(line), plain }); }
/** The words of a line that hardly any other has: where one of them was heard already in this act, the same joke would come twice ("ninety shutters", in the first picture of a fight and in its last). */
const wordsOf = (line: Line): readonly string[] => [...new Set(line.say.join(" ").match(/\b[a-z]{5,}\b/g) ?? [])];
const OFTEN = new Map<string, number>(); for (const all of BY.values()) for (const { line } of all) for (const w of wordsOf(line)) OFTEN.set(w, (OFTEN.get(w) ?? 0) + 1);
const RARE = new Map<Line, readonly string[]>(); for (const all of BY.values()) for (const { line } of all) RARE.set(line, wordsOf(line).filter((w) => OFTEN.get(w)! <= 9));
/** The slot and the key of a line, by its name. */
export const lineOf = (id: string): { readonly line: Line; readonly plain: boolean } | undefined => { for (const all of BY.values()) { const it = all.find((x) => x.id === id); if (it !== undefined) return it; } return undefined; };
export const allLines = (): readonly Line[] => [...BY.values()].flatMap((x) => x.map((y) => y.line));

/** Ships that are part of another, or stand for it: they are told of as that one. */
const PART_OF: Readonly<Record<string, string>> = { station: "everythingInItsPlace", chain: "capstan", cable: "properDistance", turretA: "knowYourStation", turretB: "knowYourStation", turretC: "knowYourStation", turretD: "knowYourStation", clerk: "usualChannels", pigeon: "loft" };

/** What is known where a line is said. */
type Here = { readonly told: Told; readonly day: number; readonly fact: Fact | undefined; /** Of the scene itself. */ readonly is?: Partial<Readonly<Record<Need, boolean>>>; readonly fill: Readonly<Record<string, string>> };
function holds(need: string, { told, day, fact, is }: Here): boolean {
  const own = is?.[need as Need]; if (own !== undefined) return own;
  const f = told.facts, boxes = fact?.boxes ?? null, share = (n: number): number => n / Math.max(1, fact?.max ?? 1);
  switch (need as Need) {
    case "hair": return fact !== undefined && fact.low > 0 && fact.low <= 3;
    case "close": return fact !== undefined && fact.low > 0 && share(fact.low) < 1 / 6;
    case "hurt": return fact !== undefined && share(fact.blood - fact.left) >= 1 / 3;
    case "again": return fact?.again === true; case "first": return fact?.again === false;
    case "many": return (fact?.foes.length ?? 0) > 1; case "lastOne": return (fact?.broke ?? 0) > 1;
    case "boxes0": return boxes === 0; case "boxes1": return boxes === 1; case "boxes2": return boxes === 2; case "boxesFew": return boxes !== null && boxes >= 3 && boxes <= 5; case "boxesMany": return boxes !== null && boxes >= 7;
    case "down": return f !== undefined && f.start !== null && boxes !== null && f.start - boxes >= 3; case "kept": return f !== undefined && f.start !== null && boxes !== null && boxes >= f.start;
    case "dark": return f !== undefined && (f.lights.findLast(([d]) => d <= day)?.[1] ?? 99) <= 15;
    case "long": return (fact?.long ?? 0) >= 10; case "calm": return fact !== undefined && share(fact.blood - fact.low) <= 0.12;
    case "cut": return fact?.cut === true;
    case "slow": return day > 50; case "quick": return told.act === 3 && day < 24;
    case "alone": return f !== undefined && !f.people.some(([, d]) => d <= day);
    case "act1": return told.act === 1; case "act2": return told.act === 2; case "act3": return told.act === 3;
    case "struck": return fact?.struck === true; case "torn": return fact?.torn === true; case "scarred": return f?.scarred === true; case "low": return fact !== undefined && share(fact.blood) < 1 / 3;
    // What only a scene of its own can know is not so unless that says it.
    default: return false;
  }
}

/** She had half of her blood or more: nobody is "down to" that. */
const much = (fact: Fact | undefined): boolean => fact !== undefined && (fact.stood ?? fact.low) / Math.max(1, fact.max) >= 0.45;
const LITTLE = /\b(down to|only|barely|just|hardly|no more than|nothing but|all we had was)\s+\{left\}/i;
/** `dry`: line by line, whether it winks; null: nobody has said. */
type Said = { readonly say: readonly string[]; readonly ids: readonly string[]; readonly rank: number; readonly dry: readonly (boolean | null)[]; /** It says how close it was. */ readonly near?: boolean };
const NONE: Said = { say: [], ids: [], rank: 0, dry: [] };

/** Of whom, and of which hands, these lines tell: whoever has read them in the last few runs knows them. */
export const metIn = (heard: ReadonlySet<string>): ReadonlySet<string> => new Set([...heard].flatMap((id) => { const it = lineOf(id)?.line; return it !== undefined && ["door", "pod", "came", "had", "got", "kept", "helps", "rides", "stayed"].includes(it.slot) && it.key !== "" ? [it.key] : []; }));
/** What is said where everybody goes off in the pods. */
export function gotOut(seed: number, { said, heard }: Memory): Line & { readonly id: string } {
  const all = [...(BY.get("out|") ?? [])].map(({ line, id, plain }, i) => ({ line, id, rank: (said.has(id) ? 100 : 0) + (heard.has(id) ? 10 : 0) + (plain ? 4 : 0) - (line.needs?.length ?? 0) + ((seed + i * 7) % 11) / 20 })).filter(({ line }) => (line.needs ?? []).length === 0).toSorted((a, b) => a.rank - b.rank)[0]!; return { ...all.line, id: all.id };
}
/** It says how a hand is, or how it had been, and not what it did next. */
const HABIT = /^our [\w' -]+? (is|has|had|was|never|always|does|still|only|fills|gets|cheers|goes|takes|would|wanted|meant)\b/;
const AFTER = ["when it was over", "after that", "afterwards"], ALONG = ["on the way", "one evening", "between two fights", "one quiet morning", "somewhere along the way"], /** In one and the same battle no day goes by. */ SOON = ["then", "before long", "a little later"];
/** Puts the words of an act together. `fits`: how much too large these captions would be in the picture of that scene, 0 where they have room. */
export function compose(told: Told, scenes: readonly Scene[], fits: (scene: number, say: readonly string[]) => number, memory: Memory): { readonly words: Words; readonly said: readonly string[] } {
  const said = new Set(memory.said), out: string[][] = scenes.map(() => []); let roll = told.seed >>> 0;
  /** The same each time it is told, and another from one line to the next. */
  const dice = (): number => { roll = (Math.imul(roll, 1664525) + 1013904223) >>> 0; return roll / 2 ** 32; };
  const factOf = (day: number): Fact | undefined => told.facts?.fights.find((f) => f.day === day);

  /** The ship that a part of one is told of as. Such a part is in a fight only with a ship that has a name of its own. */
  const whole = (kind: string): string => { const group = factOf(day)?.group; return PART_OF[kind] === undefined ? kind : group !== undefined && group !== "appeal" && ["hard", "boss"].includes(book.groups[group]?.rank ?? "") ? group : PART_OF[kind]!; };
  const keysOf = (...kinds: readonly (string | undefined)[]): readonly string[] => [...new Set(kinds.flatMap((k) => (k === undefined ? [] : [k, whole(k)]))), ""];
  const echoed = new Set<string>();
  /** Every line that may be said here, filled in, the best first: one that says most of what was so; what was said before stands last. */
  function lines(slot: string, keys: readonly string[], here: Here): readonly Said[] {
    const all = keys.flatMap((key, nth) => (BY.get(`${slot}|${key}`) ?? []).flatMap(({ line, id, plain }): Said[] => {
      if (!(line.needs ?? []).every((need) => holds(need, here)) || (much(here.fact) && line.say.some((s) => LITTLE.test(s)))) return [];
      // The word stands there once.
      let whole = true; const blood = line.say.some((s) => /\bblood\b/.test(s)), say = line.say.map((s) => s.replace(/\{(\w+)\}/g, (_, k: string) => { const low = k.charAt(0).toLowerCase() + k.slice(1), v = low === "left" && blood ? here.fill[low]?.replace(/(drops?) of blood$/, "$1") : here.fill[low]; if (v === undefined || v === "") { whole = false; return ""; } return k === low ? v : upper(v); }));
      return whole ? [{ say, ids: [id], rank: (said.has(id) ? 100 : 0) + (memory.heard.has(id) ? 10 : 0) + (plain ? 14 : 0) + (echoed.size > 0 && RARE.get(line)!.some((w) => echoed.has(w)) ? 4 : 0) + (keys.length > 1 && nth === keys.length - 1 && !plain ? 1.5 : 0) - (line.needs?.length ?? 0) + 0.8 * dice(), dry: [plain ? false : (line.dry ?? null)], ...(line.say.some((q) => q.includes("{left}")) ? { near: true } : {}) }] : [];
    }));
    return all.toSorted((a, b) => a.rank - b.rank);
  }
  /** Where a fight hung by a thread, or was lost, it is said once how close it was: here, for there is no later picture of it. */
  const nearly = (all: readonly Said[]): readonly Said[] => all.map((x) => (x.near === true ? { ...x, rank: x.rank - 30 } : x)).toSorted((a, b) => a.rank - b.rank);
  /** How a time was named that is no day: each of these once, while there are others. */
  const told_ = new Set<string>();
  /** The first few of them, and as many of each kind: which of these stands well here is only known once they are joined. */
  const some = (all: readonly Said[], n = 6): readonly Said[] => { const wry = all.filter((x) => x.dry[0] !== false), plain = all.filter((x) => x.dry[0] === false); return [...wry.slice(0, n), ...plain.slice(0, n), ...all.filter((x) => x.near === true).slice(0, n)].filter((x, i, q) => q.indexOf(x) === i).toSorted((a, b) => a.rank - b.rank); };
  // A mix of tension and jokes, everywhere, also where it is about her life (the owner, 2026-12-26: "since it's fictional you can be funny all the time"): where there is a choice, the other kind than the line before; and in the fight that an act is about at least one of each, so that the danger is said and it is funny as well.
  let kind: boolean | null = null, fight: Set<boolean> | null = null;
  const mixed = (dry: Said["dry"]): number => { let n = 0, had = kind; for (const d of dry) { if (d !== null && d === had) n += 3; if (d !== null) had = d; } return n + (fight !== null && fight.size === 1 && dry.length > 0 && dry.every((d) => d === null || fight!.has(d)) ? 5 : 0); };
  /** Two that belong together, joined in every way that is left. */
  const with_ = (a: readonly Said[], b: readonly Said[], join: (x: readonly string[], y: readonly string[]) => readonly string[] | null): readonly Said[] => some(a).flatMap((x) => some(b).flatMap((y): Said[] => { const say = join(x.say, y.say); return say === null ? [] : [{ say, ids: [...x.ids, ...y.ids], rank: x.rank + y.rank, dry: [...x.dry, ...y.dry], ...(x.near === true || y.near === true ? { near: true } : {}) }]; })).toSorted((a_, b_) => a_.rank - b_.rank);
  /**
   * Takes the first of these for which there is room. `parts`: which captions stand in which scene, as they run on.
   * Where none has room, the one that is least too large. Each of `more` is tried after them: shorter, or of another kind.
   */
  function take(first: readonly Said[], parts: (say: readonly string[]) => readonly (readonly [scene: number, say: readonly string[]])[], ...more: readonly (readonly Said[])[]): Said {
    let best: Said = NONE, over = Infinity;
    for (const x of [first, ...more].flatMap((all) => all.map((y) => ({ ...y, rank: y.rank + mixed(y.dry) })).toSorted((a, b) => a.rank - b.rank).slice(0, 60))) {
      // What was said before is not said again for want of room, as long as something else is a little too large.
      const n = parts(x.say).reduce((sum, [i, say]) => sum + fits(i, say), 0) + (x.rank >= 90 ? 0.5 : 0); if (n < over) { best = x; over = n; } if (n <= 0) break;
    }
    if (best === NONE) return NONE;
    for (const [i, say] of parts(best.say)) out[i] = [...say]; for (const id of best.ids) { said.add(id); const it = lineOf(id); if (it !== undefined) for (const w of RARE.get(it.line)!) echoed.add(w); } for (const w of [...AFTER, ...ALONG]) if (parts(best.say).some(([, all]) => all.some((t) => t.toLowerCase().includes(w)))) told_.add(w); for (const d of best.dry) if (d !== null) { kind = d; fight?.add(d); } return best;
  }
  const here = (i: number) => (say: readonly string[]): readonly (readonly [number, readonly string[]])[] => [[i, say]];

  // The day that the story stands at, and whether only its first picture has said one.
  let day = told.day, since: number | null = told.landed === true ? 0 : null;
  const at = (to: number | undefined): void => { if (to !== undefined) { if (since !== null) since = to - day; if (to !== day) { for (const k of now) seen.add(k); now.clear(); } day = to; } };
  /** The kinds of ship that the pages of this run have told of, before this fight and in it; "another one" is said of no other. And who of her people has been told of: whoever has not is presented as they are named. */
  const seen = new Set(told.facts?.met ?? []), now = new Set<string>(), known = new Set<Who>((told.facts?.people ?? []).filter(([id]) => told.facts?.from?.[id] === undefined).map(([id]) => `p:${id}`));
  let about: string | undefined, /** The ship that the picture before was of. */ last_: string | undefined;
  const base = (i: number, more: Readonly<Record<string, string | undefined>> = {}, is: Here["is"] = {}): Here => {
    const fact = factOf(day), when = told.landed === true && since === 0 ? SOON[(told.seed + i) % SOON.length]! : whenOf(day, since, day === 2 && since === null ? told.seed + i : i), foes = fact === undefined ? "" : ["hard", "boss"].includes(book.groups[fact.group]?.rank ?? "") ? theShip(fact.group) : gang(fact.foes, fact.group);
    return { told, day, fact, is: { again: about !== undefined && seen.has(about), ...is }, fill: { when: when.charAt(0).toLowerCase() + when.slice(1), foe: foes, ...(fact === undefined ? {} : { left: leftOf(fact.stood ?? fact.low, fact.max) }), ...Object.fromEntries(Object.entries(more).filter((e): e is [string, string] => e[1] !== undefined)) } };
  };
  /** One of these that was not said yet, else whichever. `n`: the how many-eth of them, where two are wanted at once. */
  const fresh = (all: readonly string[], n = 0): string => { const left = all.filter((w) => !told_.has(w)); return left.length > n ? left[(n + Math.floor(dice() * left.length)) % left.length]! : all[Math.floor(dice() * all.length)]!; };
  /** Nothing has gone by since the picture before, but that the fight is over. */
  const still = (h: Here): Here => ({ ...h, fill: { ...h.fill, when: fresh(AFTER) } });
  /** What of its own this hand did in that fight: hung in a chain with others (`linked`); was swung or flung over to this ship (`used`). A Trapeze can hold a ship like any other hand, and nobody has swung then. */
  const works = (id: string | null | undefined, kind: string): Partial<Readonly<Record<Need, boolean>>> => { const part = id?.startsWith("c:") === true ? id.slice(2) : null, fact = factOf(day); const struck = (fact?.strikes ?? []).filter((k) => whole(k) === whole(kind)).length; return part === null ? {} : { /* that ship struck in it, and more than once: "Talok struck at it, and struck again" was said of a battle in which he never had (found by the stage builder, 2026-12-28) */ strikes: struck > 0, blows: struck > 1, mended: fact?.mended?.includes(id as Who) === true, linked: fact?.linked?.includes(part) === true, used: fact?.used?.some(([p, on]) => p === part && whole(on) === whole(kind)) === true }; };
  const who = (id: Who | undefined): Readonly<Record<string, string | undefined>> => (id === undefined ? {} : { who: nameOf(id), ...says(id), ...(id.startsWith("c:") ? { part: handOf(id), hand: handOf(id) } : {}) });
  /** The hand that did it: what it does as it breaks something, or as it holds something off; the plainest where it has nothing of its own. */
  const grips = (slot: "breaks" | "holds", id: Who, h: Here): readonly Said[] => { const own = lines(slot, [id.slice(2)], h), plain = lines(slot === "breaks" ? "grips" : "fends", [""], h); return [...own, ...plain].map((x) => ({ ...x, say: [`our ${handOf(id)} ${x.say[0]}`, ...x.say.slice(1)] })); };
  const runsOn = (s: string | undefined): boolean => s !== undefined && s.endsWith("…");
  /** What was begun is taken up: by its own second half, or by what became of the ship. */
  const ended = (all: readonly Said[], kinds: readonly string[], h: Here, broke: boolean): readonly Said[] => all.flatMap((x) => {
    if (!runsOn(x.say.at(-1))) return [x]; const more = lines(broke ? "gaveWay" : "heldOff", kinds, h); return some(more, 3).map((y) => ({ say: [...x.say, y.say[0]!], ids: [...x.ids, ...y.ids], rank: x.rank + y.rank + 0.3, dry: [...x.dry, ...y.dry] }));
  }).toSorted((a, b) => a.rank - b.rank);
  /** Of a hand whose own second half is not the only one: now and then it is the ship's. */
  const orElse = (all: readonly Said[], kinds: readonly string[], h: Here): readonly Said[] => [...all, ...with_(all.filter((x) => x.say.length > 1), lines("gaveWay", kinds.filter((k) => k !== ""), h), (x, y) => [x[0]!, y[0]!]).map((x) => ({ ...x, rank: x.rank + 0.4 }))].toSorted((a, b) => a.rank - b.rank);

  const nameIn = (kind: string, text: string): boolean => text.includes(theShip(kind).replace(/^[Tt]he /, ""));
  /** The ship of a fight that somebody's rule was called in, where there was only one kind: of several nobody has written down which it was. */
  const oneKind = (kind: string | undefined): string | undefined => { const kinds = new Set((factOf(day)?.foes ?? []).map((k) => whole(k))), it = kind === undefined ? undefined : (whole(kind)); return it === undefined || kinds.size > 1 ? "" : theShip(it); };
  const takes = (all: readonly Said[], i: number, ...more: readonly (readonly Said[])[]): Said => take(all, here(i), ...more);
  /** The words of a blow, and after them that it was a part of hers which made it so bad. Where there is no room it is said with her lowest. */
  let owed: readonly Said[] = [];
  const faultOf = (t: Turn): string | undefined => t.fault ?? t.own?.find(([, n]) => t.hits.length === 0 && n >= (t.was - t.blood) / 2 && t.was > t.blood)?.[0];
  const blames = (all: readonly Said[], turns: readonly Turn[], i: number, one = false): readonly Said[] => {
    const part = turns.map(faultOf).find((q) => q !== undefined); if (part === undefined) return all; owed = lines("ownFault", [part], base(i, { part: handOf(`c:${part}`) }));
    return owed.length === 0 ? all : [...with_(all, owed, (a, b) => (runsOn(a.at(-1)) ? null : a.length === 1 && !one ? [...a, b[0]!] : [...a.slice(0, -1), `${a.at(-1)} ${b[0]}`])).map((x) => ({ ...x, rank: x.rank - 60 })), ...all];
  };
  const because = (all: readonly Said[], why: readonly Said[]): readonly Said[] => (why.length === 0 ? all : [...with_(why, all, (a, b) => [`${a[0]} ${b[0]}`, ...b.slice(1)]).map((x) => ({ ...x, rank: x.rank - 60 })), ...all]);
  const blamed = (best: Said): void => { if (owed.some((x) => x.ids.some((id) => best.ids.includes(id)))) owed = []; };
  /** A ship that was thrown at another, and broke of it. */
  const flung = (by: Who, h: Here): readonly Said[] => { const at = by.slice("thrown:".length); return lines("byThrow", [""], { ...h, fill: { ...h.fill, foe: now.has(whole(at)) ? theShip(whole(at)) : aShip(whole(at), factOf(day)?.group) } }); };
  /** Ships of this fight that are told of later in it and have not been let arrive: those that were there from the first, or all of them. */
  const others = (i: number, foes?: readonly string[]): readonly string[] => { const end = scenes.findIndex((q, k) => k > i && (("day" in q && q.day !== day) || q.s === "sum" || q.s === "waits" || q.s === "cell" || q.s === "cabin")); return [...new Set(scenes.slice(i + 1, end < 0 ? undefined : end).flatMap(kindsIn).map((k) => whole(k)))].filter((k) => !now.has(k) && (foes === undefined || foes.includes(k))); };
  let brinkSaid = false;
  for (let i = 0; i < scenes.length; i++) {
    const x = scenes[i]!, next = scenes[i + 1]; about = kindsIn(x)[0];
    switch (x.s) {
      case "opens": { day = x.day; since = null; const fact = factOf(day); take(lines("open", [""], { ...base(i), fact: { ...(fact ?? { day, group: "", foes: [], blood: 1, max: 1, low: 1, left: 1, broke: 0, again: false }), boxes: x.boxes }, is: { ...(fact === undefined ? { low: false } : {}) } }), here(i)); since = null; break; }
      case "joins": {
        const first = since === null; at(x.day); if (first) since = null; const id = x.who.slice(2), fill = { ...who(x.who), ...(x.of === undefined ? { foe: undefined } : { foe: aShip(whole(x.of)) }) };
        if (x.who.startsWith("p:")) { const out_ = x.from === "hard" || x.from === "boss", ship = Object.entries(book.foes).find(([, f]) => (f as { readonly frees?: string }).frees === id)?.[0]; take([...lines(out_ ? "door" : x.from === "lifeboat" ? "pod" : "came", [id, ""], base(i, { ...fill, foe: out_ && ship !== undefined ? theShip(ship) : undefined })), ...(out_ && ship !== undefined ? lines("left", keysOf(ship).slice(0, -1), base(i, fill)) : [])].toSorted((a, b) => a.rank - b.rank), here(i)); known.add(x.who); }
        else { const how = x.of !== undefined ? "cut" : x.from === "port" ? "bought" : x.from === "quiet" ? "grown" : "found"; take([...lines("got", [id], base(i, fill)), ...lines("got", [how], base(i, fill)).map((y) => ({ ...y, rank: y.rank + 1 }))].toSorted((a, b) => a.rank - b.rank), here(i)); }
        since ??= 0; break;
      }
      case "meets": { /* the fight that the act is about */ const on = scenes.slice(i + 1), after = on.findIndex((q) => q.s === "meets"); fight = (after < 0 ? on : on.slice(0, after)).some((q) => q.s === "beat" || q.s === "lowest" || q.s === "bleeds" || q.s === "blow") || x.crown === true ? new Set() : null; const first = since === null; at(x.day); if (first) since = null; const h = base(i), keys = keysOf(x.kind, x.group), all = told.landed === true ? lines("landed", keysOf(x.kind), base(i, { foe: theShip(whole(x.kind)) })) : [...(h.is?.again === true ? lines("comesAgain", keys, h) : []), ...lines("comes", keys, h)].toSorted((a, b) => a.rank - b.rank); now.add(whole(x.kind));
        // Whoever strikes later in this fight arrives here, or, if they came later, before they strike.
        const with__ = others(i, x.foes.map(([, k]) => k)), late = next?.s === "holds" ? [] : others(i).filter((k) => !with__.includes(k)); take(joined_(all, with__, late, i), here(i), all); arrived(i, [...with__, ...late]); since ??= 0; brinkSaid = false; break; }
      case "holds": { const n = x.turn.hands.filter(([, on]) => on !== null && x.turn.foes.some(([id]) => id === on)).length; const all = lines("holds", [""], base(i, { n: n < 2 ? undefined : spell(n) })), late = others(i); takes(joined_(all, [], late, i), i, all); arrived(i, late); break; }
      case "beat": {
        // All of them at once, for they are one sentence. Where it ends with the end, the last of them is the first of its two last words.
        const all = [i]; while (scenes[all.at(-1)! + 1]?.s === "beat") all.push(all.at(-1)! + 1); const end = scenes[all.at(-1)! + 1]?.s === "blow" ? all.pop()! : null, kinds = all.map((q) => (scenes[q] as Extract<Scene, { s: "beat" }>).kind);
        if (all.length > 0) { const h = base(i); const comes_ = (cuts: readonly Said[], kind: string): readonly Said[] => (now.has(whole(kind)) ? cuts : with_(lines("later", [""], base(i, { foe: aShip(kind, factOf(day)?.group) })), cuts, (a, b) => [`${a[0]} ${b[0]}`, ...b.slice(1)]));
          if (new Set(kinds).size === 1) { const cuts = lines(`cuts${Math.min(3, all.length)}`, keysOf(kinds[0]), h); blamed(take(blames(comes_(cuts, kinds[0]!), all.map((q) => (scenes[q] as Extract<Scene, { s: "beat" }>).turn), i, true), (say) => all.map((q, k) => [q, say[k] === undefined ? [] : [say[k]!]] as const), cuts)); } else all.forEach((q, k) => { const cuts = lines("cuts1", keysOf(kinds[k]), h); take(comes_(cuts, kinds[k]!), here(q), cuts); now.add(PART_OF[kinds[k]!] ?? kinds[k]!); });
          for (const k of kinds) now.add(whole(k)); }
        if (end !== null && (scenes[end + 1] as Extract<Scene, { s: "blow" }>).took !== true) { const b = scenes[end + 1] as Extract<Scene, { s: "blow" }>; take(ends(b.kind, end + 1, true), (say) => (say.length > 1 ? [[end, [say[0]!]], [end + 1, say.slice(1)]] : [[end + 1, say]])); i = end + 1; } else i = all.at(-1)!; break;
      }
      case "blow": take(x.took === true ? together(i) : ends(x.kind, i, false, x.other === true), here(i)); break;
      case "lowest": {
        // It goes on in the next picture, where that is the one in which it broke; else it stands for itself.
        const h = base(i), brinks = lines("brink", [""], h), on = next?.s === "breaks", why = owed; owed = []; take(because(on ? [...nearly(lines("lowest", [""], h)), ...brinks.map((y) => ({ ...y, say: [`${y.say[0]!}…`], rank: y.rank + 0.5 }))].toSorted((a, b) => a.rank - b.rank) : [...nearly(lines("lowest", [""], h)).map((y) => ({ ...y, say: [y.say[0]!.replace(/…$/, ".")] })), ...brinks.map((y) => ({ ...y, say: [`${y.say[0]!}.`] }))].toSorted((a, b) => a.rank - b.rank), why), here(i)); brinkSaid = true; break;
      }
      case "earns": { const first = since === null; if (x.meets !== undefined) { at(x.day); if (first) since = null; } earns(x, i); now.add(x.kind); since ??= 0; break; }
      case "breaks": {
        const h = base(i, { foe: now.has(whole(x.kind)) ? theShip(x.kind) : aShip(x.kind, factOf(day)?.group) }, { ...works(x.by, x.kind), boxWeapon: x.by === "box", wreck: x.wreck === true }), keys = keysOf(x.kind), before = scenes[i - 1]?.s === "lowest" && runsOn(out[i - 1]?.at(-1)), wounds = next?.s === "bleeds" ? i + 1 : null;
        const how: readonly Said[] = x.by === "storm" ? ended(lines("byStorm", [""], h), keys, h, true) : x.by === "box" ? ended(lines("byBox", [""], h), keys, h, true) : x.by === "ship" ? ended(lines("byShip", [""], h), keys, h, true) : x.by?.startsWith("thrown:") === true ? flung(x.by, h) : x.by?.startsWith("c:") === true ? (/* another ship than the pictures before were of has to be named, or "it" is that one */ about !== undefined && last_ !== undefined && last_ !== (whole(about)) ? ended(lines("breaksOther", [""], h).map((y) => ({ ...y, say: [`our ${handOf(x.by!)} ${y.say[0]}`, ...y.say.slice(1)] })), keys, h, true) : orElse(ended(grips("breaks", x.by, h), keys, h, true), keys, h)) : ended(lines("byNobody", [""], h), keys, h, true);
        // How the run was won: "By then the whole city was watching, and our Great Arm got a grip on it and…"; and after a battle that went hard, what it was like for her.
        if (x.crown !== undefined) {
          const hard = x.crown.last === true ? lines("final", [""], h).map((y) => ({ ...y, say: [`${y.say[0]}, but `], rank: y.rank - 5 })) : holds("hurt", h) || holds("close", h) ? lines("brink", [""], h).filter((y) => (lineOf(y.ids[0]!)?.line.needs ?? []).length > 0).map((y) => ({ ...y, say: [`${y.say[0]}, but `] })) : [], leads = [...lines("lastly", keysOf(x.kind), h).map((y) => ({ ...y, say: [`${y.say[0]}, and `] })), ...hard].toSorted((a, b) => a.rank - b.rank);
          /* how that one ended is its own to tell: a wall does not "throw itself about"; and of Appeal it was another ship that broke last */ const own = lines("gaveWay", [x.kind], h), all_ = own.length === 0 || x.kind === "talok" ? how : with_(how.filter((y) => runsOn(y.say[0])), own, (y, z) => [y[0]!, z[0]!]);
          /* with him the siege is beaten: whatever was left of it ran (ruled on 2026-12-27) */ const rest = (x.crown.fled ?? []).filter((k) => /* its shutters are no ships */ whole(k) !== whole(x.kind)), ran = rest.length === 0 ? [] : lines("fled", rest.length === 1 ? ["one"] : [""], { ...h, fill: { ...h.fill, rest: now.has(whole(rest[0]!)) ? theShip(whole(rest[0]!)) : aShip(whole(rest[0]!)) } }), end = ran.length === 0 ? all_ : [...with_(all_.filter((y) => y.say.length > 1), ran, (y, z) => [...y.slice(0, -1), `${y.at(-1)} ${z[0]}`]).map((y) => ({ ...y, rank: y.rank - 3 })), ...all_].toSorted((a, b) => a.rank - b.rank);
          /* the city ended it: that is a sentence of its own */ if (x.by === "storm") { take(end.map((y) => ({ ...y, say: [upper(y.say[0]!), ...y.say.slice(1)] })), here(i)); fight = null; break; }
          take(before ? end.map((y) => ({ ...y, say: [`…but ${y.say[0]}`, ...y.say.slice(1)] })) : with_(leads, end, (b, y) => [`${b[0]}${y[0]}`, ...y.slice(1)]), here(i)); fight = null; break;
        }
        const all: readonly Said[] = before ? how.map((y) => ({ ...y, say: [`…but ${y.say[0]}`, ...y.say.slice(1)] })) : brinkSaid ? how.map((y) => ({ ...y, say: [HABIT.test(y.say[0]!) ? upper(y.say[0]!) : `Then ${y.say[0]}`, ...y.say.slice(1)] })) : with_(lines("brink", [""], h), how, (b, y) => [`${b[0]}, but ${y[0]}`, ...y.slice(1)]);
        if (wounds === null) take(all, here(i));
        else take(with_(all, nearly(lines("bleeds", [""], h)), (y, b) => (y.length > 1 ? [y[0]!, `${run(y.slice(1))} ${b[0]}`, ...b.slice(1)] : [y[0]!, ...b])), (say) => [[i, [say[0]!]], [wounds, say.slice(1)]]);
        if (wounds !== null) i = wounds; brinkSaid = true; fight = null; break;
      }
      case "event": { const first = since === null; at(x.day); if (first) since = null; take(lines("event", [x.id], base(i, filledBy(x.about))), here(i)); if (x.who !== undefined) known.add(x.who); since ??= 0; break; }
      case "storm": take(lines("storm", keysOf(x.kind), base(i, { foe: x.kind === "appeal" ? "what Appeal had sent" : theShip(whole(x.kind)), n: spell(x.lit), times: x.times === 2 ? "twice" : `${spell(x.times)} times` }, { many: x.times > 1 })), here(i)); break;
      case "shone": case "allLit": take(lines(x.s, keysOf(x.kind), base(i, { foe: theShip(whole(x.kind)) }, { dim: x.from <= 15 })), here(i)); if (x.s === "allLit") fight = null; break;
      case "bleeds": take(nearly(lines("bleeds", [""], base(i))), here(i)); break;
      case "cabin": take(lines(x.how === "tossed" ? "tossed" : "calm", [""], base(i)), here(i)); break;
      case "cell": { const ship = x.in ?? factOf(day)?.group, h = still(base(i, { ...who(x.who), foe: ship === undefined ? undefined : theShip(ship) })); take([...lines("left", keysOf(ship).slice(0, -1), h), ...lines("door", [x.who.slice(2), ""], h)].toSorted((a, b) => a.rank - b.rank), here(i)); known.add(x.who); break; }
      case "rests": at(x.day); take(lines("rests", [x.days === 1 ? "one" : "many"], base(i, { n: spell(x.days) })), here(i)); day = x.day + x.days; break;
      case "near": at(x.day); take(lines("near", [""], base(i)), here(i)); break;
      case "before": at(x.day); take(lines("before", [""], base(i, { foe: aShip(x.kind) })), here(i)); break;
      case "worst": { const first = since === null; at(x.day); if (first) since = null; const kind = x.by[0]?.[0], it = kind === undefined ? undefined : whole(kind); blamed(takes(blames(lines("hits", keysOf(kind), base(i, { foe: it === undefined ? undefined : aShip(it, factOf(day)?.group) }, { only: x.only, most: x.most === true, box: x.box === true })), [x.turn], i), i)); for (const [k] of x.by) now.add(k); since ??= 0; break; }
      case "spared": {
        const first = since === null; at(x.day); if (first) since = null; const foes = x.foes.length === 0 ? [x.kind] : x.foes, fact = factOf(day), h = base(i, { foe: new Set(foes).size > 2 ? `${aShip(x.kind)} and the others` : new Set(foes).size === 1 && foes.length === 1 && now.has(x.kind) ? theShip(x.kind) : gang(foes, fact?.group), n: spell(x.broke?.[1] ?? 1) }, { ...works(x.by === "broke" ? x.broke?.[0] : x.by, x.kind), fatal: x.due >= x.turn.was, heavy: x.due >= x.turn.max / 3, many: foes.length > 1, wreck: x.by !== null && heldWreck([x.turn], x.by === "broke" ? (x.broke?.[0] ?? null) : x.by, null) }), keys = keysOf(x.kind, foes.length > 1 ? undefined : x.group), some_ = x.broke !== undefined && x.broke[1] < foes.length;
        const what: readonly Said[] = x.by === "box" ? lines("viaBox", [""], h) : x.by === "ship" ? lines("viaShip", [""], h) : x.by === "let go" ? lines("letGo", [""], h) : x.by === "broke" ? (x.broke?.[0].startsWith("thrown:") === true ? flung(x.broke[0], h) : some_ ? lines("brokeSome", [""], h) : x.broke?.[0].startsWith("c:") === true ? orElse(ended(grips("breaks", x.broke[0], h), keys, h, true), keys, h) : lines("brokeFirst", [""], h)) : x.by?.startsWith("c:") === true ? ended(grips("holds", x.by, h), keys, h, false) : lines("missed", [""], h);
        // Somebody aboard has a sentence to themselves; all else ends the one that the ship began.
        if (x.by?.startsWith("p:") === true) take(with_(lines("threat", keys, h), keeps(x.by, { ...h, fill: { ...h.fill, ...(who(x.by) as Record<string, string>) } }), (t, k) => [`${t[0]}.`, run(k)]), here(i));
        else takes(with_(lines("threat", keys, h), ended(what, keys, h, x.by === "broke" || x.by === "ship"), (t, y) => [`${t[0]}, but ${y[0]}`, ...(y.length > 1 ? [run(y.slice(1))] : [])]), i);
        now.add(x.kind); arrived(i, x.foes);
        since ??= 0; break;
      }
      case "easy": {
        const first = since === null; at(x.day); if (first) since = null; const h = base(i, { foe: aShip(x.worst), ...who(x.with?.who) }, { many: x.foes.length > 1 }), keys = keysOf(x.worst), rider = x.with === undefined || (x.way % 2 === 1 && !x.with.out) ? undefined : x.with;
        if (rider === undefined) take(lines("swatted", keys, h), here(i));
        // They stand there on her back: what they did is the whole of it.
        else if (rider.did === true) { const did = lines("helps", [rider.who.slice(2)], { ...h, fill: { ...h.fill, foe: oneKind(x.worst) ?? "" } }); take([...did, ...lines("swatted", keys, h).map((y) => ({ ...y, rank: y.rank + 12 }))], here(i)); }
        else if (rider.out) take([...lines("had", keys, h), ...with_(lines("swatted", keys, h), lines("door", [rider.who.slice(2), ""], h), (a, b) => [[...a, ...b].join(" ")]).map((y) => ({ ...y, rank: y.rank + 3 }))], here(i));
        else take([...lines("rides", [rider.who.slice(2)], h), ...lines("swatted", keys, h).map((y) => ({ ...y, rank: y.rank + 2 }))].toSorted((a, b) => a.rank - b.rank), here(i));
        if (rider !== undefined) known.add(rider.who); now.add(x.worst);
        since ??= 0; break;
      }
      case "boss": {
        const first = since === null; at(x.day); if (first) since = null; const h = base(i, { ...who(x.by ?? undefined), foe: theShip(x.group in book.foes ? x.group : x.kind) }, { ...works(x.by, x.kind), boxWeapon: x.box === true || x.by === "box" }), keys = keysOf(x.group, x.kind), max = h.fact?.max ?? 70, dear = x.cost >= max / 3 || (h.fact !== undefined && h.fact.low < max / 6);
        const hand = x.by !== null && x.by.startsWith("c:") ? lines("kept", [x.by.slice(2), "part"], h) : [], comes = told.landed === true ? lines("landed", keysOf(x.group), h) : lines("comes", keys, h), met = with_(comes, hand, (a, b) => [run(a), run(b)]);
        takes(dear ? lines("dearWin", keys, h) : x.cost < max / 6 ? lines("easyWin", keys, h) : met.length > 0 ? met : comes, i); for (const k of [x.group, x.kind]) now.add(k); since ??= 0; break;
      }
      case "sum": {
        // Whoever is seen here for the first time is told as they came; how life goes on with somebody, only of those who were on these pages before. Two of them at the most have a line, the others are seen.
        const h = base(i), calm = x.stays === true ? (x.room === undefined ? [] : lines("room", [x.room], h)) : x.room !== undefined ? lines("room", [x.room], h) : lines(x.way % 2 === 1 ? "asleep" : "calm", [""], h), last_ = told.facts?.fights.at(-1)?.day;
        const new_ = (x.guests ?? []).filter((g) => !known.has(g)), old = x.seen ?? (new_.length === 0 ? x.guests?.at(-1) : undefined);
        const in_ = new_.map((g, k): readonly Said[] => { const id = g.slice(2), from = x.by?.[x.guests!.indexOf(g)], ship = Object.entries(book.foes).find(([, f]) => (f as { readonly frees?: string }).frees === id)?.[0], on = told.facts?.people.find(([q]) => q === id)?.[1]; return lines(from === undefined ? "stayed" : from === "hard" ? "door" : from === "lifeboat" ? "pod" : "came", [id, ""], base(i, { ...who(g), when: fresh(on !== undefined && on === last_ ? AFTER : ALONG, k), foe: ship === undefined ? undefined : theShip(ship) })); });
        // One thing: who is new, or how life goes on with somebody, or what this room is like. All three stood there, and had nothing to do with each other (main, 2026-12-27).
        const one = in_.flatMap((y) => some(y)).toSorted((a, b) => a.rank - b.rank), lives = old === undefined ? [] : lines("stayed", [old.slice(2)], still(base(i, who(old))));
        /* whoever stands there is what the words are about, as long as there is something to say that nobody has read */ const of_ = lives.filter((y) => y.rank < 90);
        take(in_.length > 0 ? one : of_.length > 0 ? of_ : [...lives, ...calm].toSorted((a, b) => a.rank - b.rank), here(i));
        break;
      }
      case "thrown": take(lines("thrown", [""], base(i)), here(i)); break;
      // Whoever has read that name in one of the last runs knows the picture, and it says the rest by itself; what these know of her is news each time.
      case "waits": if ([...memory.heard].some((id) => { const it = lineOf(id)?.line; return it?.slot === "hook" && it.key === x.id && !it.say.some((t) => t.includes("{")); })) break; take(lines("hook", [x.id], base(i, { foe: x.slots["foe"] === undefined ? undefined : seen.has(x.slots["foe"]) || now.has(x.slots["foe"]) ? theShip(x.slots["foe"]) : aShip(x.slots["foe"]), part: x.slots["a"] === undefined ? undefined : handOf(`c:${x.slots["a"]}`) })), here(i)); break;
    }
    if (about !== undefined) last_ = whole(about);
  }
  return { words: out, said: [...said].filter((id) => !memory.said.has(id)) };

  /** These words, and after them the ships that were there as well, and those that came later. `later` says itself that it was so. */
  function joined_(all: readonly Said[], along: readonly string[], late: readonly string[], i: number): readonly Said[] {
    const adds = (to: readonly Said[], slot: string, kinds: readonly string[]): readonly Said[] => { const left = (x: Said): boolean => kinds.some((k) => !x.say.some((t) => nameIn(k, t))); return kinds.length === 0 ? to : [...to.filter((x) => !left(x)), ...with_(to.filter(left), lines(slot, [""], base(i, { foe: gang(kinds, factOf(day)?.group) })), (a, b) => (runsOn(a.at(-1)) ? null : [...a.slice(0, -1), `${a.at(-1)} ${b[0]}`]))].toSorted((a, b) => a.rank - b.rank); };
    return adds(adds(all, "along", along), "later", late);
  }
  function arrived(i: number, kinds: readonly string[]): void { for (const k of kinds) if (out[i]!.some((t) => nameIn(k, t))) now.add(k); }

  /** The two last things they knew of it: the ship's own, or such as fit any. `before`: the first of them stands in the picture before. */
  function ends(of: string, i: number, before = false, other = false): readonly Said[] {
    const kind = whole(of);
    const h = base(i, { foe: other ? theShip(kind).replace(/^the /, "the other ") : now.has(kind) ? theShip(kind) : aShip(kind, factOf(day)?.group) }), { left } = h.fill, any = nearly([...lines("lost", [""], h), ...lines("kills", [""], h)]);
    // The ship's own last blow, where it was one: what she still had is said before it. As often as a line that fits any ship.
    if (left === undefined || !holds("struck", h)) return any;
    const had = much(h.fact) ? [`We had ${left}.`, `We still had ${left}.`, `That left us with ${left}.`] : [`We had ${left}.`, `We were down to ${left}.`, `That left us with ${left}.`], first = dice() < 0.5 ? -3 : 3, own = lines("kills", keysOf(of, kind).slice(0, -1), h).flatMap((x): Said[] => { const from = Math.floor(dice() * had.length); const all = x.say[0]!.startsWith("We had") ? had.slice(2) : x.say[0]!.startsWith("We were") ? [had[0]!, had[2]!] : had; return all.flatMap((_, k): Said[] => { const says = all[(from + k) % all.length]!, rank = x.rank - 30 + first + k / 10; return [{ ...x, say: [`${says} ${x.say[0]}`, ...x.say.slice(1)], rank, near: true }, ...(before ? [{ ...x, say: [says, ...x.say], rank: rank + 0.05, near: true }] : [])]; }); });
    return [...own, ...any].toSorted((a, b) => a.rank - b.rank);
  }
  /** She had broken it, and that was the end of her too: with what she still had. */
  function together(i: number): readonly Said[] {
    const h = base(i), { left } = h.fill, all = lines("together", [""], h); if (left === undefined) return all;
    return all.flatMap((x, k) => [{ ...x, say: [`${(k + told.seed) % 2 === 0 ? `We had ${left}.` : `That left us with ${left}.`} ${x.say[0]}`, ...x.say.slice(1)], near: true }]);
  }
  /** What somebody, or a hand, did there: in lines of their own, and of somebody aboard also what they do by their own rule; and only then in such as fit anybody. */
  function keeps(id: Who, h: Here): readonly Said[] {
    const all = lines("kept", [id.slice(2), id.startsWith("p:") ? "who" : "part"], h); return id.startsWith("p:") ? [...all, ...lines("helps", [id.slice(2)], h).map((x) => ({ ...x, rank: x.rank + 0.7 }))].toSorted((a, b) => a.rank - b.rank) : all;
  }
  /** Somebody, or a hand, at the thing they are told for; after the ship has come, in the picture before or in the first words of this one. */
  function earns(x: Extract<Scene, { s: "earns" }>, i: number): void {
    const h = base(i, { ...who(x.who), /* another ship of that gang may have been told of, and this one was not named yet */ foe: /* of several ships nobody has written down which it was */ x.small === true && x.who.startsWith("p:") ? oneKind(x.kind) : x.meets !== undefined || now.has(x.kind) ? theShip(x.kind) : aShip(x.kind, factOf(day)?.group) }, { ...works(x.who, x.kind), last: x.last === true, wreck: x.wreck === true }), keys = keysOf(x.kind, factOf(day)?.group), what = x.threw === undefined || ["box", "wreck", "missile"].includes(x.threw) ? undefined : now.has(whole(x.threw)) || seen.has(x.threw) ? theShip(x.threw) : aShip(x.threw, factOf(day)?.group),
      /* with its own blows, or with something thrown: that is said, and not what this hand does otherwise */ once = x.turned === true ? x.who === "c:captainsChair" ? lines("turned", [x.who.slice(2)], h) : lines("turned", [x.kind, ""], h) : x.threw !== undefined ? lines("hurled", [what === undefined ? x.threw : "ship"], { ...h, fill: { ...h.fill, ...(what === undefined ? {} : { what }) } }) : [], kept = once.length > 0 ? once.toSorted((a, b) => a.rank - b.rank) : keeps(x.who, h); if (x.who.startsWith("p:")) known.add(x.who);
    if (x.meets === undefined) { takes(kept, i); return; }
    // A ship that came later is none of those that a line for several can count up: "It was a Snatcher and a Grinder. Raiders go in first" (found 2026-12-27).
    const there = factOf(day)?.foes ?? [], own = base(i, {}, there.length > 1 && x.kind !== factOf(day)?.group && !there.includes(x.kind) ? { many: false } : {}), hit = x.took === true ? lines("hits", keysOf(x.kind), base(i, { foe: aShip(x.kind) })) : [], comes = hit.length > 0 ? hit : [...(own.is?.again === true ? lines("comesAgain", keys, own) : []), ...lines("comes", keys, own)].toSorted((a, b) => a.rank - b.rank);
    // Where there is room for one of the two only, it is the ship that is let arrive in it.
    takes(with_(comes, kept, (a, b) => [run(a), run(b)]), i, keeps(x.who, { ...h, fill: { ...h.fill, foe: aShip(x.kind, factOf(day)?.group) } }).filter((y) => y.say.length === 1), comes);
  }
}
