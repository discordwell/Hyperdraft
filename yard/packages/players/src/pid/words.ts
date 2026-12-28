// What can be done now, in the page's words, and more ways to say it. The way back from words to a key is Hold Fast's (../hold/words.ts `read`).
// On the page one drags a key onto somebody. Two boys may stand there, so here everybody has a letter behind his name: with his id, "the widow w3", three players in a row read what she weighs.

import { endsWith } from "../../../shell/src/session/lines.ts";
import { big, list } from "../hold/say.ts";
import { read } from "../hold/words.ts";
import type { Offer as Said } from "../hold/words.ts";
import { fightOf } from "./game.ts";
import type { Body, Does, End, Fight, Pid, Seen } from "./game.ts";
import type { EndName } from "./page.ts";
import { UNDO, begins, stateOf, undoOn } from "./store.ts";
import type { Way } from "./store.ts";

export const endName = (e: End): EndName => (e === 0 ? "his end" : "her end");
const low = (x: string): string => x.charAt(0).toLowerCase() + x.slice(1);
/** "the man with his lunch", and as he is called where his whole name stands already: "the man". */
export const fullName = (p: Pid, id: string): string => low(p.foes.KINDS[id]!.name).replace(/^a /, "the ");
const shortName = (p: Pid, id: string): string => fullName(p, id).replace(/ (with|who|off) .*$/, "");
/** His letter, by the number of his id: w1 is A, w27 AA. */
const letterOf = (uid: string): string => { let n = Number(uid.slice(1)), at = ""; for (; n > 0; n = Math.floor((n - 1) / 26)) at = String.fromCharCode(65 + ((n - 1) % 26)) + at; return at; };
export const nameOf = (p: Pid, w: Pick<Body, "uid" | "id">): string => `${shortName(p, w.id)} ${letterOf(w.uid)}`;
/** A stop of the map by its floor and which of its doors it is: 3b. */
export const stopName = (p: Pid, o: Seen, id: string): string => ((x) => `${p.says.floorOf(o.act, x.row)}${"abcdefgh"[x.col]}`)(o.chart.stops.find((x) => x.id === id)!);

/**
 * `id`: how the page's data gives it out (page.ts `Act.id`). It is the run's own key wherever that one always means the same: always with a
 * ":" in it and never with a space or a ";", which no words of an act are. `several`: a key played at more than one of them.
 */
export type Offer = Said & { readonly id: string; readonly several?: true };
/** The turn's end where it loses the run is another button, on the page too, which asks twice there: so whoever thought of another end does not send it. */
const LOSES = "f:end:stays";
export const idOf = (key: string): string => (key.includes(":") ? key : `${key}:`);

/** Keys of the hand, or of the deck, that are the same in all: whichever goes, the same goes. The first of them is called by its name alone, and one that only looks the same by its number too. */
type Named = { readonly name: string; readonly others: readonly string[]; /** Which of them comes first. */ readonly first: string };
export function alike<T extends { readonly uid: string }>(all: readonly T[], name: (c: T) => string, same: (c: T) => string): (uid: string) => Named {
  return (uid) => {
    const c = all.find((x) => x.uid === uid)!, first = all.find((x) => same(x) === same(c))!.uid, twice = all.some((x) => name(x) === name(c) && same(x) !== same(c)), its = name(c);
    return { name: first === uid && !twice ? its : `${its} ${uid}`, others: [`${its} ${uid}`, uid, ...(first === uid && its.endsWith("+") ? [its.slice(0, -1)] : [])], first };
  };
}
export const handNames = (p: Pid, f: Fight): ((uid: string) => Named) => {
  const cards = f.hand.map((uid) => p.door.cardOf(f, uid)), name = (c: (typeof cards)[number]): string => p.client.cardName(c.id, c.level);
  return alike(cards, name, (c) => `${name(c)} ${String(p.door.costNow(f, c.uid))}`);
};
export const deckNames = (p: Pid, deck: Seen["deck"]): ((uid: string) => Named) => alike(deck, (c) => p.client.cardName(c.id, c.level), (c) => `${c.id} ${c.level}`);

function fightOffers(p: Pid, keys: readonly string[], f: Fight): Offer[] {
  const card = handNames(p, f), all = (w: Body): string[] => [shortName(p, w.id), fullName(p, w.id), ...[letterOf(w.uid), w.uid].flatMap((n) => [n, `${shortName(p, w.id)} ${n}`, `${fullName(p, w.id)} ${n}`]), ...(w.place < 0 ? [] : [`seat ${w.place + 1}`])];
  return keys.map((key): Offer => {
    const does = p.door.readKey(key.slice(2)), id = idOf(key);
    if (does === null) return p.client.losesRun(f) ? { key, id: LOSES, words: "End the turn, it stays here", also: [], listed: true } : { key, id, words: "End the turn", also: ["end", "end turn", "end your turn"], listed: true };
    if ("end" in does) {
      const e = endName(does.end), to = does.to, way = to < f.h[does.end] ? "down" : "up";
      return { key, id, words: `${big(e)} ${way} to ${to === 0 ? "the floor" : `rung ${to}`}`, also: [`${e} to rung ${to}`, `pull ${e} to rung ${to}`, `pull ${e} down to rung ${to}`, `${e} to ${to}`, `pull ${e} to ${to}`, `pull ${e} down to ${to}`, `${e} down to ${to}`, `${e} up to ${to}`, `${e} ${to}`], listed: true };
    }
    const { name, others, first } = card(does.uid), says = [name, ...others], aim = does.aim;
    const make = (words: string, to: readonly string[], listed: boolean): Offer => ({ key, id, words, also: says.flatMap((c) => [c, `play ${c}`, ...to.flatMap((t) => [`${c} at ${t}`, `${c} ${t}`, `${c} on ${t}`, `${c} to ${t}`, `play ${c} at ${t}`, `play ${c} on ${t}`])]), listed: listed && first === does.uid });
    if (aim === null) return make(name, [], true);
    if (aim === "e0" || aim === "e1") { const e = endName(aim === "e0" ? 0 : 1); return make(`${name} at ${e}`, [e], true); }
    const whom = aim.split("+").map((uid) => f.who.find((w) => w.uid === uid)!), names = whom.map((w) => nameOf(p, w));
    // With a key for as many as one likes every choice of them is one: the list has each alone, and the screen says that they can be named together.
    return whom.length === 1 ? make(`${name} at ${names[0]}`, all(whom[0]!), true) : { ...make(`${name} at ${list(names)}`, [names.join(" "), ...[letterOf, (uid: string) => uid].flatMap((of) => [" and ", " "].map((and) => whom.map((w) => of(w.uid)).join(and))), aim], false), several: true };
  });
}

function pageOffer(p: Pid, o: Seen): (a: Does) => Offer {
  const one = (a: Does, words: string, ...also: string[]): Offer => ({ key: a.key, id: idOf(a.key), words, also: [a.key, ...also], listed: true }), its = (a: Does): string => p.client.engine.name(o, a.key);
  const deck = deckNames(p, o.deck), open = o.chart.stops.filter((x) => x.open);
  return (a) => {
    switch (a.do) {
      // By the name that the map has for it.
      case "go": { const at = stopName(p, o, a.stop), kind = its(a); return { ...one(a, `Go up to ${at}`, at, `go to ${at}`, `go ${at}`, ...(open.filter((x) => p.words.stopIn(x.kind, o.act).name === kind).length === 1 ? [kind] : [])), id: `go:${at}` }; }
      case "take": case "hold": case "buy": { const name = its(a).replace(/^(Take|Buy) /, ""); return one(a, its(a), name, `take ${name}`); }
      case "pass": case "decline": return one(a, "Take none", "none", "nothing", "take nothing");
      case "pick": {
        const { name, others, first } = deck(a.uid), why = "ask" in o.page && o.page.ask === "pick" ? o.page.why : "remove";
        const says = (n: string): string => (why === "remove" ? `Take ${n} out` : why === "upgrade" ? `Tune ${n}` : `Copy ${n}`);
        // What is asked stands in the id: one that was meant for tuning a key takes none out of the deck.
        return { key: a.key, id: `${why === "remove" ? "out" : why === "upgrade" ? "tune" : "copy"}:${a.uid}`, words: says(name), also: [name, ...others.flatMap((n) => [n, says(n)])], listed: first === a.uid };
      }
      case "leave": return "at" in o.page && o.page.at === "event" ? one(a, p.says.KEYS.walk, "go on", "leave") : one(a, p.says.KEYS.on, "leave", "walk on");
      case "on": return one(a, p.says.KEYS.up, "go on", "up");
      default: return one(a, its(a));
    }
  };
}

/** All that can be done now, the listed ones in the order in which the screen numbers them: what is on the page, and UNDO where there is something to take back. */
export function offersOn(p: Pid, way: Way, o: Seen = p.client.engine.observe(stateOf(way))): readonly Offer[] {
  const f = fightOf(o), back = undoOn(p, way);
  return [...(f === null ? o.legal.map(pageOffer(p, o)) : fightOffers(p, o.legal.map((a) => a.key), f)), ...(back === null ? [] : [{ key: UNDO, id: idOf(UNDO), words: "Undo", also: ["take it back", "take back"], listed: true }])];
}

const IS_ID = /^[a-z]+:[^\s;]*$/;
export type Read = { readonly ok: true; readonly offer: Offer } | { readonly ok: false; readonly why: string };
/** The one thing that these words ask for, or this id, which is that act and no other or nothing at all. `byNumber`: a number is one of the screen's list. */
export function readOf(offers: readonly Offer[], typed: string, byNumber: boolean): Read {
  const text = typed.trim(), of = (id: string): Offer | undefined => offers.find((x) => x.id === id);
  if (IS_ID.test(text)) { const offer = of(text); return offer === undefined ? { ok: false, why: "that can't be done now" } : { ok: true, offer }; }
  // By its id there, so that nothing is taken for a key of the run that only sounds like one.
  const r = read(offers.map((x) => ({ ...x, key: x.id })), text, byNumber);
  return r.ok ? { ok: true, offer: of(r.offer.key)! } : r;
}

/** What `readOf` can't know of a command that it refused: why that key can't be played, and that the turn's end is asked for twice where it loses the run. */
export function whyNot(p: Pid, way: Way, typed: string, why: string): string {
  const said = typed.toLowerCase().replace(/^play /, "").trim(), o = p.client.engine.observe(stateOf(way)), f = fightOf(o), says = (n: string): boolean => said === n.toLowerCase() || said.startsWith(`${n.toLowerCase()} `);
  if (/^undo\b/.test(said)) return low(way.steps.length === 0 ? p.says.UNDO.none : way.difficulty === "regular" ? endsWith(begins(way), "regular") : p.says.UNDO.kept).replace(/\.$/, "");
  if (p.run.ended(stateOf(way)) !== null) return "the run is over";
  if (f === null) return why;
  if (/^(f:)?end\b/.test(said) && said !== LOSES && p.client.losesRun(f)) return `ended as it stands, this turn breaks the last rung and the run is lost. If that is what you want, the words are "End the turn, it stays here"${IS_ID.test(said) ? `, and the id is ${LOSES}` : ""}`;
  const [, played, aim = ""] = /^f:play:(\w+)(?:@(\S+))?$/.exec(said) ?? [], names = handNames(p, f), meant = f.hand.filter((uid) => (played === undefined ? [names(uid).name, ...names(uid).others].some(says) : uid === played));
  const away = meant.length > 0 ? undefined : o.deck.map((c) => [c.uid, p.client.cardName(c.id, c.level)] as const).find(([uid, n]) => (played === undefined ? says(n) || says(n.replace(/\+$/, "")) : uid === played))?.[1];
  if (away !== undefined) return `${away} is not in your hand`;
  const shut = meant.map((uid) => p.door.whyNot(f, uid));
  if (shut.length > 0 && shut[0] != null && shut.every((x) => x !== null)) return `${names(meant[0]!).name} can't be played now: ${low(shut[0]).replace(/\.$/, "")}`;
  const gone = aim.split("+").filter((uid) => /^w\d+$/.test(uid) && f.who.every((w) => w.uid !== uid));
  return gone.length > 0 ? `there is no ${list(gone)} here now` : why;
}
