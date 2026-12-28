// The words of a fight: a part's text with its numbers, what an act is called, and what there is to say of anything on
// the board now. No number is typed here or in a record: each is printed from where the rule reads it.

import { fill, inTurns } from "../rules/fill.ts";
import { plusOf } from "../rules/plus.ts";
import { HER } from "../rules/siege.ts";
import type { Kind, Known } from "./engine.ts";
import { bruise, due, Fight, heldBy, kindIn, newFoe, RULES } from "./engine.ts";
import { hullHere, repays } from "./types.ts";
import type { Act, Card, Coming, Face, Foe, Part, SeenFoe, State, Thing, ThingKind } from "./types.ts";

export { fill, inTurns };

const INSTEAD = "Instead:";
const waysOf = (p: Part, way: Face) => (way === null ? [] : way === "both" ? [p.own, p.metal] : [p[way]]);
/** A part's words as it is, or grown one way, or both. What a way says stands under the part's own words, or in their place. */
export function textOf(p: Part, way: Face): string {
  const word = p.trait === undefined ? "" : `${p.trait.name}. `;
  if (way === "both" && p.both !== undefined) return word + said(p, way, p.both);
  const ways = waysOf(p, way);
  // What says "Instead:" stands first, in the place of the part's own words, and what the other way says comes after it.
  const instead = ways.find((w) => w?.text.startsWith(INSTEAD) === true), own = [instead?.text.slice(INSTEAD.length) ?? p.text, ...ways.flatMap((w) => (w === undefined || w === instead ? [] : [w.text]))].join(" ");
  return (word + said(p, way, own.trim())).trim();
}
/** Any text about a part with the numbers it has as it is, or grown one way, or both. */
export function said(p: Part, way: Face, text: string): string {
  let n = { ...p.n };
  let { grip, places } = p;
  for (const w of waysOf(p, way)) if (w) {
    n = { ...n, ...w.n };
    grip = way === "both" ? Math.max(grip, w.grip ?? grip) : (w.grip ?? grip);
    places = way === "both" ? Math.min(places, w.places ?? places) : (w.places ?? places);
  }
  return fill(text, { ...n, grip, places });
}

const KIND: Readonly<Record<ThingKind, string>> = { crate: "Container", wreck: "Wreck", shell: "Missile", plate: "Plate", gun: "Weapon", scrap: "Scrap", /* the ship calls what hangs on its hooks so (a player, 2026-12-28) */ fruit: "Load" };
/** Ribs are counted from her bow. */
/** By what is seen: she lies with her head to the right, and a player took the last rib for the first (2026-12-22). */
const RIB = ["the bay nearest your head", "the second bay from your head", "the middle bay", "the second bay from your tail", "the bay nearest your tail"] as const;

/** What anything is called, by its id. */
export function nameOf(k: Known, s: State, id: string): string {
  const { name } = k.book;
  switch (id[0]) {
    case "a": {
      const a = s.arms.find((x) => x.id === id) ?? s.gone.find((x) => x.id === id) ?? s.deck.find((x) => x.id === id);
      return a ? `${k.book.parts[a.card]?.name ?? name(a.card)}${plusOf(a)}` : "a hand";
    }
    case "f": {
      const f = s.foes.find((x) => x.id === id);
      return f ? name(f.kind) : "a ship";
    }
    case "w": return `the wound at ${RIB[Number(id[1])]}`;
    case "r": return RIB[Number(id[1])] ?? "a bay";
    case "x": return "a blow";
    case "o": return "the spent";
    case "d": return "the deck";
    case "q": return name(id.slice(1));
    default: {
      const x = s.things.find((t) => t.id === id);
      return x ? titleOf(k, x) : "something";
    }
  }
}
const kindOf = (k: Known, x: Thing): string => (x.kind === "shell" ? k.foes.get(String(x.memo["from"]))?.lobs : undefined) ?? KIND[x.kind];
const titleOf = (k: Known, x: Thing): string => (x.card ? `${k.book.parts[x.card.card]?.name ?? x.card.card}${plusOf(x.card)}` : x.kind === "wreck" && x.of !== null ? `Wreck, ${k.book.name(x.of)}` : kindOf(k, x));
/** The same in the middle of a sentence, "the missile" or "your planter", for every line on the page (asked for so, 2026-12-24: two tables of the page had said "slug"). */
export const inWords = (k: Known, x: Thing): string => (x.card ? titleOf(k, x) : kindOf(k, x).toLowerCase());

/** What a key does, for a tooltip and a transcript. */
export function actText(k: Known, s: State, key: string): string {
  const [verb, who = "", to = ""] = key.split(":");
  const it = (id: string): string => nameOf(k, s, id);
  switch (verb) {
    case "grab": return `${it(who)}: take hold of ${it(to)}`;
    case "pass": return `${it(who)}: take ${it(to)}`;
    case "move": return `${it(who)}: let go, and take hold of ${it(to)}`;
    case "throw": return `Throw ${it(who)} at ${it(to)}`;
    case "strike": return `${it(who)}: hit ${it(to)}`;
    case "use": return `${it(who)}: ${it(to)}`;
    case "drop": return `${it(who)}: let go`;
    case "put": return `${it(who)}: in front of ${RIB[Number(to)]}`;
    case "stow": return `${it(who)}: into you`;
    case "sit": return `${it(who)}: to place ${Number(to) + 1}`;
    case "swarm": return `Swarmers: to ${who === HER ? "you" : it(who)}`;
    default: return "End the turn";
  }
}

/** What the player did, told of a step gone by: "you grabbed the Slick with Suture" (the shell's `Engine.did`, asked for so, 2026-12-24). A verb, once done and after "had", and the rest of the sentence. */
const PAST = {
  choose: ["chose", "chosen"], cut: ["cut", "cut"], eat: ["ate", "eaten"], end: ["ended", "ended"], fight: ["fought", "fought"], go: ["went", "gone"], grab: ["grabbed", "grabbed"], graft: ["grafted", "grafted"], grow: ["grew", "grown"],
  have: ["had", "had"], hit: ["hit", "hit"], leave: ["left", "left"], let: ["let", "let"], lie: ["lay", "lain"], lift: ["lifted", "lifted"], make: ["made", "made"], pay: ["paid", "paid"], pick: ["picked", "picked"], put: ["put", "put"],
  send: ["sent", "sent"], set: ["set", "set"], stow: ["stowed", "stowed"], strip: ["stripped", "stripped"], take: ["took", "taken"], throw: ["threw", "thrown"], undock: ["undocked", "undocked"], use: ["used", "used"],
} as const;
export type Deed = { readonly do: string; readonly did: string; readonly done: string };
export function deed(verb: keyof typeof PAST, rest = ""): Deed {
  const [did, done] = PAST[verb], tail = rest === "" ? "" : ` ${rest}`;
  return { do: verb + tail, did: did + tail, done: done + tail };
}

/** An act of the fight told so, in the verbs of the cards. `the`: a kind of ship where it is spoken of. */
export function didAct(k: Known, s: State, key: string, the: (kind: string) => string): Deed {
  const [verb, who = "", to = ""] = key.split(":");
  const it = (id: string): string => {
    const foe = s.foes.find((f) => f.id === id), x = s.things.find((t) => t.id === id);
    if (foe !== undefined) return the(foe.kind);
    if (x === undefined || x.card !== null) return nameOf(k, s, id);
    return x.kind === "crate" ? "a container" : x.kind === "wreck" && x.of !== null ? `the wreck of ${the(x.of)}` : `the ${inWords(k, x)}`;
  };
  switch (verb) {
    case "grab": case "pass": return deed("grab", `${it(to)} with ${it(who)}`);
    case "move": return deed("have", `${it(who)} let go and grab ${it(to)}`);
    case "throw": return deed("throw", `${it(who)} at ${it(to)}`);
    case "strike": return deed("hit", `${it(to)} with ${it(who)}`);
    case "use": return deed("use", `${it(who)} on ${it(to)}`);
    case "drop": return deed("have", `${it(who)} let go`);
    case "put": return deed("put", `${it(who)} before ${RIB[Number(to)]}`);
    case "stow": return deed("stow", it(who));
    case "sit": return deed("send", `${it(who)} to place ${Number(to) + 1}`);
    case "swarm": return deed("send", `Swarmers to ${who === HER ? "yourself" : it(who)}`);
    case "back": return deed("take", `back what ${it(who)} did`);
    default: return deed("end", "the turn");
  }
}

/** What there is to say of something. `now`: what its rule comes to at this moment; for a foe, what it does as this turn ends. `next`: what a foe does in the turn after, when she can know it. */
export type Told = { readonly title: string; readonly words: string; readonly now?: string; readonly next?: string };

/** "a Clerk", "an Oyster", "The Dreadnought". */
const oneOf = (name: string): string => (name.startsWith("The ") ? name : `${"AEIOU".includes(name.charAt(0)) ? "an" : "a"} ${name}`);
/** As many are there already as this call brings, and will be when it is made: nobody comes. */
function full(k: Known, s: State, x: Act): boolean {
  if (x.of === undefined) return false;
  const f = new Fight(k, s);
  return s.foes.filter((g) => g.kind === x.of && g.hull > f.gripOn(g.id)).length >= (x.most ?? RULES.foes);
}
const up = (x: string): string => x.charAt(0).toUpperCase() + x.slice(1);
/** What a blow does that nothing stops. `soft`: the hand that makes a wound of a blunt one (`bruises`). */
export const getsIn = (blunt: boolean, soft: string | null = null): string => (blunt && soft !== null ? `What gets through takes no blood: ${soft} makes a wound of half of it.` : /* "takes the blood at once and leaves no wound" was understood by nobody who had not seen a wound yet (2026-12-26) */ `What gets through ${blunt ? "costs you that much blood" : "opens a wound, and that bleeds"}.`);
/** The name of the hand that makes a wound of a blunt blow just now; null: none does. */
export const softBy = (k: Known, s: State): string | null => { const it = bruise(k, s, 0, 2, ""); return it === null ? null : k.book.name(it.hand.card); };
/** An act of a foe in words. */
function planOf(k: Known, s: State, f: SeenFoe, x: Act): string {
  const at = x.rib === null || x.rib === undefined ? "nobody knows where" : `at ${RIB[x.rib]}`;
  const later = x.t !== "load" && (x.in ?? 0) > 0 ? `, ${inTurns(x.in ?? 0)}` : "";
  // Which of the two kinds it is decides whether a hand is needed there next turn (asked for so, 2026-12-23).
  const gets = getsIn(new Fight(k, s).blunt(f as Foe, x), softBy(k, s));
  switch (x.t) {
    case "shot": return `Strikes for ${x.n}, ${at}${later}. ${gets}`;
    case "lob": { const own = k.foes.get(f.kind)?.lobs; return `${own === undefined ? `Lets a missile of ${x.n} go` : `Throws a lump of ${own.toLowerCase()} of ${x.n}`}, ${at}${later}. ${gets}`; }
    case "blast": return `Goes off for ${x.n}, ${at}${later}. ${gets}`;
    case "load": return x.n === undefined ? "Gets ready." : `Gets ready. ${x.in === undefined ? "Soon" : up(inTurns(Math.max(1, x.in)))} it strikes for ${x.n}.`;
    case "call": {
      const own = kindIn(k, s, f.kind, f.memo["blood"]);
      return full(k, s, x) ? "" : own?.calls !== undefined ? fill(own.calls, own.n) : x.of === undefined ? "Calls for help." : `Calls ${oneOf(k.book.name(x.of))}.`;
    }
    case "seize": return `Takes ${nameOf(k, s, x.id ?? "")}.`;
    case "stick": return `Gets hold of ${nameOf(k, s, x.id ?? "")}.`;
    case "cut": return `Takes ${x.n} grip from ${nameOf(k, s, x.id ?? "")}.`;
    case "lift": return "Takes a container out of your fullest bay.";
    case "mend": return `Mends ${x.n}${x.id === undefined || x.id === f.id ? "" : ` on ${nameOf(k, s, x.id)}`}.`;
    case "light": return "Puts out a light.";
    case "leave": return "Leaves.";
    case "none": return "Does nothing.";
    default: {
      const own = kindIn(k, s, f.kind, f.memo["blood"]);
      const said = own?.does?.[x.t]?.text;
      return said === undefined ? "" : fill(said, { ...own?.n, ...(x.n === undefined ? {} : { n: x.n }) });
    }
  }
}
/** The same thing said once for as often as it is done: the Lurker's plate had one sentence three times over, and hid half of her on a phone (a player, 2026-12-27). */
const often = (line: string, x: number): string => {
  if (x === 1) return line; const many = line.replace(/^Lets a missile of/, fill("Lets {x:word} missiles of", { x })).replace(/^Throws a lump of/, fill("Throws {x:word} lumps of", { x })).replace(/^Strikes for/, fill("Strikes {x:times} for", { x }));
  return many === line ? `${line} ${up(fill("{x:times}", { x }))}.` : many;
};
export const plans = (k: Known, s: State, f: SeenFoe, acts: readonly Act[]): string => {
  const all = acts.map((x) => planOf(k, s, f, x)).filter((x) => x !== ""); return [...new Set(all)].map((line) => often(line, all.filter((x) => x === line).length)).join(" ");
};

/** A window that the long ship's lights pass by next turn has a plan, and will not come to it: all four were said to fire, and two do (2026-12-22). */
const unlit = (s: State, f: SeenFoe): boolean => {
  const soon = f.kind === "station" ? s.foes.find((x) => x.memo["soon"] !== undefined)?.memo["soon"] : undefined;
  return soon !== undefined && !String(soon).split(",").includes(f.id);
};

/** The words of a card, those it has learned after them. */
export const cardText = (k: Known, c: Pick<Card, "card" | "way" | "learned">): string => [c, ...c.learned].flatMap(({ card, way }) => { const p = k.book.parts[card]; return p ? [textOf(p, way)] : []; }).join(" ");

/** A ship that is still to come as it will be, and what it plans for its first turn where the dice show `n`. */
function comer(k: Known, s: State, x: Coming, kind: Kind): { readonly it: Foe; readonly acts: (n: number) => Act[] } {
  const f = new Fight(k, structuredClone(s)), turn = s.turn + x.in, it: Foe = { ...newFoe("", x.kind, kind, x.slot, hullHere(kind, s, x)), since: turn };
  return { it, acts: (n) => { const plan = kind.plan(it, turn, (below) => n % below, kind.n, f); return f.planned(it, x.ready === true ? due(plan) : plan, turn); } };
}
/** The blow of a ship still to come that lands in the turn it comes, and at how many bays; null: its blow takes its turns first, or the dice still choose it. A Champion comes with two of 26, and "next" was all that stood there (2026-12-28). */
export function comesWith(k: Known, s: State, x: Coming): (Act & { readonly times: number }) | null {
  const kind = kindIn(k, s, x.kind, x.blood); if (kind === undefined) return null;
  const { acts } = comer(k, s, x, kind), blows = (n: number): readonly Act[] => acts(n).filter((a) => a.t === "shot" && a.n !== undefined && !((a.in ?? 0) > 0)), said = new Set([0, 1, 2, 3, 4, 5].map((n) => blows(n).map((a) => a.n).join())), [first] = blows(0);
  return said.size > 1 || first === undefined || blows(0).some((a) => a.n !== first.n) ? null : { ...first, times: blows(0).length };
}
/** Who is still to come: what is always said of its kind, what it will do in its first turn if the dice do not choose that, and when that is (asked for so, 2026-12-23). */
function late(k: Known, s: State, x: Coming): Told {
  const kind = kindIn(k, s, x.kind, x.blood); if (kind === undefined) return { title: k.book.name(x.kind), words: "" };
  const { it, acts } = comer(k, s, x, kind), does = new Set([0, 1, 2, 3, 4, 5].map((n) => plans(k, s, it, acts(n).map((a) => ({ ...a, ...(a.rib === undefined ? {} : { rib: null }) })))));
  return { title: k.book.name(x.kind), words: fill(kind.text, { ...kind.n, hits: s.hits }), now: [...(x.sent === true && (x.blood ?? 0) > 0 ? [`Took ${x.blood} blood from you in this run. You get ${repays(x.blood ?? 0)} back when it breaks.`] : []), `Comes ${inTurns(Math.max(1, x.in))}.`, does.size === 1 ? [...does][0]! : ""].filter((q) => q !== "").join(" ") };
}

/** Anything by its id: a hand, wherever it is, a foe or a shot of it, a thing, a wound, a person; `late` and its place: who is still to come. */
export function tell(k: Known, s: State, id: string): Told {
  const later = id.startsWith("late") ? s.comes?.find((x) => `late${x.slot}` === id) : undefined; if (later !== undefined) return late(k, s, later);
  const title = nameOf(k, s, id);
  const f = new Fight(k, s);
  if (id[0] === "a") {
    const a = f.hand(id);
    const c = a ?? s.gone.find((x) => x.id === id) ?? s.deck.find((x) => x.id === id);
    if (!c) return { title, words: "" };
    const d = f.def(c);
    const of = a && d.now?.n(f, a, d.n);
    const now = of && d.now ? fill(d.now.text, { ...d.n, ...of }) : a && d.now?.or;
    return { title, words: cardText(k, c), ...(now === undefined ? {} : { now }) };
  }
  const foe = id[0] === "f" ? f.foe(id) : id[0] === "x" ? f.foe(id.slice(1).split(".")[0] ?? "") : undefined;
  if (foe) {
    const kind = f.kind(foe);
    const caught = f.caught(foe);
    const acts = foe.still > 0 ? [] : caught ? foe.acts.filter((x) => x.always) : foe.acts;
    return {
      title: nameOf(k, s, foe.id), words: fill(kind.text, { ...kind.n, hits: s.hits }), now: [foe.thin === null ? "" : fill(foe.thin === "" ? "The first hand on it has {x:times} its grip." : "The first hand on it has {x:times} its grip, as long as it holds on.", { x: RULES.thin }), caught ? "Caught." : "", foe.still > 0 ? "Does nothing this turn." : "", plans(k, s, foe, acts)].filter((x) => x !== "").join(" "),
      ...(foe.next === null ? {} : { next: plans(k, s, foe, unlit(s, foe) ? [{ t: "none" }] : f.planned(foe, foe.next, s.turn + 1)) }),
    };
  }
  const x = f.thing(id);
  const by = x?.kind === "fruit" ? s.foes.find((g) => g.id === x.by) : undefined, fruit = by && x?.of != null ? k.foes.get(by.kind)?.fruits?.[x.of] : undefined;
  if (x && by && fruit) { const n = k.foes.get(by.kind)?.n; return { title: `${fruit.name}, ${x.n}`, words: fill(fruit.text, { ...n, x: x.n, hits: s.hits }), now: fruit.when(x, n) }; }
  if (x) {
    const held = s.arms.some((a) => heldBy(a).includes(id));
    const goes = x.land !== null ? `Lands ${inTurns(x.air)}, on ${typeof x.land === "number" ? RIB[x.land] : nameOf(k, s, x.land)}.`
      : x.home !== null || x.stands || held ? "" : `Drifts. Gone ${inTurns(x.left ?? 0)}.`;
    const words = x.card ? cardText(k, x.card) : x.words ? cardText(k, { ...x.words, learned: [] }) : x.kind === "crate" || x.kind === "wreck" || x.kind === "shell" ? /* nobody said what the number is (2026-12-27) */ `In front of a bay it stops ${x.n}. Thrown at a ship it takes ${x.n} off it.` : "";
    return { title: `${title}, ${x.n}`, words, ...(goes === "" ? {} : { now: goes }) };
  }
  if (id[0] === "w") return { title: `Wound, ${s.wounds[Number(id[1])]?.n ?? 0}`, words: `Bleeds ${f.bleedOf(Number(id[1]))} as the turn ends.` };
  if (id[0] === "q") {
    const who = id.slice(1);
    const d = k.people.get(who);
    return { title, words: d ? [d.text, d.asks?.text ?? ""].filter((t) => t !== "").map((t) => fill(t, d.n)).join(" ") : "" };
  }
  return { title, words: "" };
}
/** Everything that is there, by id. */
export const tellAll = (k: Known, s: State): Record<string, Told> =>
  Object.fromEntries([...s.arms, ...s.gone, ...s.deck, ...s.foes, ...s.things].map((x) => x.id).concat(s.wounds.flatMap((w, r) => (w.n > 0 ? [`w${r}`] : [])), s.people.map((p) => `q${p.id}`)).map((id) => [id, tell(k, s, id)]));

/** A line for the page before a light goes out. */
export const darkens = (s: State): boolean => s.turn >= RULES.dark && s.lights > 0;
