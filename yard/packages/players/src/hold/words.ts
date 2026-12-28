// What can be done now, in the page's words, and the way back from words to a key. In a fight the page's own sentence (fight/words.ts
// `actText`) says "Palm: take hold of Container" for forty of them, so here every hand, ship and thing has its id behind its name.

import { cardName, inFight, pageOf } from "./game.ts";
import type { CardInDeck, Fight, Hold, RunState, Seen, Thing } from "./game.ts";

/**
 * One thing that can be done: its key in the run, what it is called, what else is understood for it, and whether the screen lists it.
 * `other`: it is not listed, and comes to something that nothing on the list does.
 */
export type Offer = { readonly key: string; readonly words: string; readonly also: readonly string[]; readonly listed: boolean; readonly other?: true };

/** What anything on the board is called, by its id. */
export type Names = (id: string) => string;
const NUMBERED = new Set(["a", "f", "c", "k", "s", "p", "g", "h", "b"]);
export function namesIn(h: Hold, f: Fight): Names {
  const known = h.book.door.known;
  return (id) => {
    // Swarmers can be sent to her as well.
    if (id === "her") return "you";
    const name = h.words.nameOf(known, f, id);
    if (id[0] === "x") { const [foe = "", nth = "0"] = id.slice(1).split("."); return `blow ${Number(nth) + 1} of ${h.words.nameOf(known, f, foe)} ${foe}`; }
    return NUMBERED.has(id[0]!) ? `${name} ${id}` : name;
  };
}
/** The same for things that are not on the board now: what a ship has taken, what was thrown. */
export const nameAmong = (h: Hold, things: readonly Thing[], id: string): string => `${h.words.nameOf(h.book.door.known, { things } as Fight, id)} ${id}`;
/** All that somebody may call it by: the whole name, the name alone, the id alone. */
function calledIn(h: Hold, f: Fight, names: Names): (id: string) => readonly string[] {
  return (id) => [names(id), ...(NUMBERED.has(id[0]!) ? [id, h.words.nameOf(h.book.door.known, f, id)] : id[0] === "r" ? [id, `bay ${Number(id[1]) + 1}`] : id[0] === "w" ? [id, `wound ${Number(id[1]) + 1}`, `wound at bay ${Number(id[1]) + 1}`] : id === "her" ? ["yourself", "me"] : [id])];
}

/** The verbs of a fight: what the page says of each, and what is understood besides. `who` and `to` stand for the names. */
function saysOf(verb: string, to: string, from: string): readonly string[] {
  switch (verb) {
    // A hand whose ship was just thrown has nothing left to let go of, and a line thought out before may still say so.
    case "grab": return ["WHO: take hold of TO", "WHO: grab TO", "WHO: hold TO", "WHO: let go, and take hold of TO"];
    case "move": return ["WHO: let go, and take hold of TO", "WHO: take hold of TO", "WHO: grab TO", "WHO: hold TO"];
    case "pass": return [`WHO: take TO from ${from}`, "WHO: take TO"];
    case "throw": return ["Throw WHO at TO"];
    case "strike": return ["WHO: hit TO"];
    case "use": return ["Use WHO on TO", "WHO: TO"];
    case "drop": return ["WHO: let go"];
    case "put": return ["WHO: in front of TO", "Put WHO in front of TO"];
    case "stow": return [`WHO: into cubicle ${to}`];
    case "sit": return [`WHO: to place ${Number(to) + 1}`];
    case "swarm": return ["Swarmers: to WHO", "Send the Swarmers to WHO", "Swarmers to WHO"];
    default: return ["End the turn", "End turn"];
  }
}

function fightOffers(h: Hold, s: RunState, f: Fight): Offer[] {
  const known = h.book.door.known, names = namesIn(h, f), called = calledIn(h, f, names);
  const few = new Set(h.engine.keys(known, f, false)), stowed = new Set<string>();
  const offers = h.run.legal(s).map(({ key }): Offer => {
    const own = key.slice(2), [verb = "", who = "", to = "", from = ""] = own.split(":"), target = verb === "put" ? `r${to}` : to;
    const says = saysOf(verb, to, from === "" ? "" : names(from)), fills = (w: string, t: string) => (form: string) => form.replace("WHO", () => w).replace("TO", () => t);
    const [first = "", ...more] = says.map(fills(names(who), target === "" ? "" : names(target)));
    // One place inside is as good as another in most turns, so the list has one, called as the page calls it, and the others by their number.
    const stows = verb === "stow" && few.has(own) && !stowed.has(who);
    if (stows) stowed.add(who);
    const words = stows ? `${names(who)}: into you` : first;
    const also = called(who).flatMap((w) => (target === "" ? [""] : called(target)).flatMap((t) => [...says, ...(stows ? ["WHO: into you", "Stow WHO"] : [])].map(fills(w, t))));
    return { key, words, also: [...more, ...also], listed: few.has(own) && (verb !== "stow" || stows) };
  });
  /** What an act comes to, whichever of several like things it names: a cubicle is as good as another in its bay, and so is what stands there and is the same. */
  const comesTo = ({ key }: Offer): string => { const [verb = "", who = "", to = "", from = ""] = key.slice(2).split(":"), x = f.things.find((t) => t.id === to && t.home !== null); return verb === "stow" ? `stow ${who} ${h.bayAt(Number(to))}` : x === undefined ? key : JSON.stringify([verb, who, from, x.home, x.kind, x.n, x.of, x.memo]); };
  const told = new Set(offers.filter((o) => o.listed).map(comesTo)), all = offers.map((o): Offer => (o.listed || told.has(comesTo(o)) ? o : { ...o, other: true }));
  const undone = [...new Set((s.place.since?.acts ?? []).map((a) => a.split(":")[1] ?? "").filter((id) => f.arms.some((a) => a.id === id)))];
  const back = undone.map((id): Offer => ({ key: `f:back:${id}`, words: `Take back what ${names(id)} did`, also: called(id).flatMap((n) => [`take back what ${n} did`, `take back ${n}`]), listed: true })).filter((o) => h.run.step(s, o.key).ok);
  return [...all, ...back];
}

/** Cards of the deck that are the same in all: whichever goes, the same goes. */
const alike = (c: CardInDeck): string => `${c.id} ${c.way} ${c.both} ${c.from === "start"}`;
/** For a page that asks for one of her parts: the first of several like ones by its name, the others with their number too. */
function ofDeck(h: Hold, obs: Seen, says: (name: string) => readonly string[]): (key: string, uid: string) => Offer {
  const first = new Map<string, string>();
  for (const c of obs.deck) if (!first.has(alike(c))) first.set(alike(c), c.uid);
  return (key, uid) => {
    const c = obs.deck.find((x) => x.uid === uid)!, name = cardName(h, c), one = first.get(alike(c)) === uid, twice = obs.deck.some((x) => cardName(h, x) === name && alike(x) !== alike(c));
    const [words = "", ...more] = says(one && !twice ? name : `${name} ${uid}`);
    return { key, words, also: [...more, ...says(`${name} ${uid}`), ...says(uid)], listed: one };
  };
}

function runOffers(h: Hold, s: RunState, obs: Seen): Offer[] {
  const page = pageOf(obs), name = h.tongue.name, low = (x: string): string => x.replace(/^(A|An|The|Your) /, (a) => a.toLowerCase());
  const say = (key: string, words: string, ...also: string[]): Offer => ({ key, words, also, listed: true });
  const deck = page.kind === "room" ? ofDeck(h, obs, (n) => [`Cut ${n} loose`, `cut loose ${n}`]) : page.kind === "further" ? ofDeck(h, obs, (n) => [`Make ${n} better`, `pick ${n}`])
    : ofDeck(h, obs, (n) => (page.kind === "home" && page.days !== undefined ? [`Send ${n} out`, `send out ${n}`] : page.kind === "home" && page.into !== undefined ? [`Use ${n} up`, `use up ${n}`] : [`Leave ${n} here`, `leave ${n}`]));
  return h.run.legal(s).map(({ key }): Offer => {
    const [verb = "", a = "", b = ""] = key.split(":"), i = Number(a);
    switch (verb) {
      case "go": return say(key, `Go to ${a}`, `go ${a}`, a);
      case "feed": return say(key, "Eat a container", "feed");
      case "graft": case "eat": case "strip": {
        const { wrecks } = page as Extract<typeof page, { kind: "wrecks" }>, open = wrecks.filter((w) => w.fate === null), one = open.length === 1 || open.filter((w) => w.foe === wrecks[i]!.foe).length === 1, w = `wreck ${i + 1}`, its = [w, `wreck ${i + 1}, ${name(wrecks[i]!.foe)}`, ...(one ? [name(wrecks[i]!.foe)] : []), ...(open.length === 1 ? ["it", "wreck"] : [])];
        if (verb !== "graft") return say(key, `${verb === "eat" ? "Eat" : "Strip"} ${w}`, ...its.map((x) => `${verb} ${x}`));
        const c = wrecks[i]!.parts.find((x) => x.id === b)!, part = cardName(h, c), only = open.flatMap((x) => x.parts).filter((x) => x.id === b).length === 1;
        return say(key, `Graft ${part} off ${w}`, ...its.flatMap((x) => [`graft ${part} off ${x}`, `graft ${name(b)} off ${x}`, `graft ${part} from ${x}`]), ...(only ? [`graft ${part}`, `graft ${name(b)}`] : []));
      }
      case "yes": return say(key, `Take ${name(a)} aboard`, `${name(a)} comes aboard`, `take ${name(a)}`, name(a));
      case "nobody": return say(key, "Nobody comes aboard", "nobody", "none of them");
      case "arm": return say(key, `Grow ${low(name(a))}`, `grow ${name(a)}`, name(a));
      case "take": { const c = (page as Extract<typeof page, { kind: "parts" }>).cards.find((x) => x.id === a)!; return say(key, `Take ${low(cardName(h, c))}`, `take ${cardName(h, c)}`, `take ${name(a)}`, `grow ${cardName(h, c)}`, cardName(h, c)); }
      case "none": return say(key, "None of them", "take none of them", "take nothing");
      case "over": return a === "container" ? say(key, "Cut a container loose", "cut loose a container", "a container") : deck(key, a);
      case "pick": case "home": return a === "" ? say(key, "Leave a part here") : deck(key, a);
      // Each way has a name of its own on its card.
      case "way": { const { uid } = page as Extract<typeof page, { kind: "further" }>, one = obs.deck.find((c) => c.uid === uid)!, way = h.page.faceOf({ id: one.id, level: 1, way: a as "own" | "metal" }).way ?? a; return say(key, `Choose ${way}`, way, ...(a === "own" ? ["own", "own way", "one way"] : ["metal", "metal's way", "the other way"])); }
      case "back": return say(key, "Go back", "back");
      case "deal": {
        const { who, goods } = (page as Extract<typeof page, { kind: "port" }>).deals[i]!, seller = name(who);
        const gets = goods.kind === "part" ? [`buy ${cardName(h, goods.card)}`, `buy ${name(goods.card.id)}`] : goods.kind === "person" ? [`hire ${name(goods.id)}`, `buy ${name(goods.id)}`] : goods.kind === "blood" ? ["buy blood"] : ["make a part better"];
        return say(key, `Pay ${low(seller)}`, `pay ${seller}`, ...gets);
      }
      case "heal": return say(key, "Lie still", "heal", "rest");
      case "further": return say(key, "Make a part better");
      case "grow": return say(key, "Grow a new part");
      case "lift": case "down": {
        const { things } = page as Extract<typeof page, { kind: "graveyard" }>, said = (t: (typeof things)[number]): string => (t.card !== null ? cardName(h, t.card) : name(t.salvage!)), its = said(things[i]!), same = things.filter((t) => said(t) === its), full = same.length > 1 ? `${its} (${same.indexOf(things[i]!) + 1})` : its;
        return verb === "lift" ? say(key, `Lift ${low(full)}`, `lift ${full}`, `take ${full}`) : say(key, `Put down ${low(full)}`, `put ${full} down`, `put down ${full}`);
      }
      case "done": { const { held } = page as Extract<typeof page, { kind: "graveyard" }>; return held > 0 ? say(key, "Take them", "take it", "go on", "done") : say(key, "Take nothing", "go on", "done"); }
      case "choose": { const { id, about } = page as Extract<typeof page, { kind: "signal" }>; return say(key, h.page.signalWords(id, about).choice(a)); }
      case "leave": return page.kind === "port" ? say(key, "Undock", "leave", "go on") : page.kind === "signal" ? say(key, "None of these", "go on", "leave") : say(key, "Go on", "leave");
      default: return say(key, "Go on", "on");
    }
  });
}

/**
 * A key as the page's data gives it out (page.ts `Act.id`): always with a ":" in it and never with a space or a ";", which no
 * words of an act are, so that an id is only ever taken as that act and as no other.
 */
export const idOf = (key: string): string => (key.includes(":") ? key : `${key}:`);
export const IS_ID = /^[a-z]+:[^\s;]*$/;
const keyOf = (id: string): string => (/^[a-z]+:$/.test(id) ? id.slice(0, -1) : id);

/** All that can be done now, the listed ones in the order in which the screen numbers them. */
export function offersOn(h: Hold, s: RunState, obs: Seen = h.run.observe(s)): readonly Offer[] {
  const f = inFight(s);
  return f === null ? runOffers(h, s, obs) : fightOffers(h, s, f);
}

/** Only what tells two things apart: letters, numbers and the plus of a part that was made better. */
const plain = (x: string): string => x.toLowerCase().replace(/['’]/g, "").replace(/[^\p{L}\p{N}+]+/gu, " ").replace(/\bthe /g, "").trim();

export type Read = { readonly ok: true; readonly offer: Offer } | { readonly ok: false; readonly why: string };
/** The one thing that these words ask for. `byNumber`: a number is one of the screen's list, which holds only as long as the screen does. */
export function read(offers: readonly Offer[], typed: string, byNumber: boolean): Read {
  const text = typed.trim(), number = /^#?(\d+)$/.exec(text)?.[1], listed = offers.filter((o) => o.listed);
  if (number !== undefined) {
    const offer = listed[Number(number) - 1];
    if (!byNumber) return { ok: false, why: "a number is one of the last screen's list, so it can only be the first command of a call" };
    return offer === undefined ? { ok: false, why: `the list ends at ${listed.length}` } : { ok: true, offer };
  }
  const key = keyOf(text), by = offers.find((o) => o.key === key || o.key === `f:${key}`);
  if (by !== undefined) return { ok: true, offer: by };
  if (IS_ID.test(text)) return { ok: false, why: "that can't be done now" };
  const said = plain(text), exact = offers.filter((o) => plain(o.words) === said), hits = exact.length > 0 ? exact : offers.filter((o) => o.also.some((a) => plain(a) === said));
  if (hits.length === 1) return { ok: true, offer: hits[0]! };
  if (hits.length > 1) return { ok: false, why: `that could be ${some(hits)}` };
  const words = new Set(said.split(" ")), near = (o: Offer): number => { const its = plain(o.words).split(" "); return its.filter((w) => words.has(w)).length / its.length; };
  const close = offers.filter((o) => o.listed && near(o) >= 0.4).sort((a, b) => near(b) - near(a));
  return { ok: false, why: `that can't be done now${close.length === 0 ? "" : `; what comes near it: ${some(close)}`}` };
}
const some = (its: readonly Offer[]): string => `${its.slice(0, 5).map((o) => `"${o.words}"`).join(", ")}${its.length > 5 ? ` and ${its.length - 5} more` : ""}`;

/** What `read` can't know of a command that it refused: that the hand it is for is done for this turn, or that something is no longer there. */
export function whyNot(h: Hold, s: RunState, typed: string, why: string): string {
  const f = inFight(s);
  if (f === null) return why;
  const names = namesIn(h, f), [verb = "", who = "", to = ""] = IS_ID.test(typed.trim()) ? typed.trim().replace(/^f:/, "").split(":") : [];
  // An id has no words of its own: its reason is the one that its words would be given.
  const gone = [who, to].find((id) => /^[a-z]\d+$/.test(id) && NUMBERED.has(id[0]!) && ![f.arms, f.foes, f.things].some((its) => its.some((x) => x.id === id)));
  if (gone !== undefined) return `there is no ${gone} on the board now`;
  const said = plain(verb === "" ? typed : saysOf(verb, to, "").map((form) => form.replace("WHO", () => names(who)).replace("TO", () => (to === "" || verb === "stow" || verb === "sit" ? to : names(verb === "put" ? `r${to}` : to))))[0]!), called = calledIn(h, f, names), fits = (id: string): number => Math.max(0, ...called(id).filter((n) => said.startsWith(`${plain(n)} `)).map((n) => plain(n).length));
  const most = Math.max(0, ...f.arms.map((a) => fits(a.id))), meant = f.arms.filter((a) => most > 0 && fits(a.id) === most);
  if (meant.length === 0) return why;
  if (meant.every((a) => a.acted || a.limp)) return `${meant.map((a) => names(a.id)).join(" and ")} can do no more this turn`;
  const full = meant.filter((a) => a.on !== null && f.things.some((x) => x.id === a.on));
  return full.length === meant.length && /\b(take hold of|grab|hold)\b/.test(said) ? `${full.map((a) => `${names(a.id)} holds ${names(a.on!)}`).join(" and ")}: use an empty hand; ${why}` : why;
}
