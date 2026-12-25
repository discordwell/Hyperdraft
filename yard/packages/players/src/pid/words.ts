// What can be done now, in the page's words, and more ways to say it. The way back from words to a key is Hold Fast's (../hold/words.ts `read`).
// On the page one drags a key onto somebody. Two boys may stand there, so here everybody has a letter behind his name: with his id, "the widow w3", three players in a row read what she weighs.

import type { Offer } from "../hold/words.ts";
import { fightOf } from "./game.ts";
import type { Body, Does, End, Fight, Pid, Seen } from "./game.ts";
import { UNDO, stateOf, undoOn } from "./store.ts";
import type { Way } from "./store.ts";

export const endName = (e: End): string => (e === 0 ? "his end" : "her end");
export const big = (x: string): string => x.charAt(0).toUpperCase() + x.slice(1);
const low = (x: string): string => x.charAt(0).toLowerCase() + x.slice(1);
export const list = (of: readonly string[], and = "and"): string => (of.length < 2 ? of.join("") : `${of.slice(0, -1).join(", ")} ${and} ${of.at(-1)}`);
/** "the man with his lunch", and as he is called where his whole name stands already: "the man". */
export const fullName = (p: Pid, id: string): string => low(p.foes.KINDS[id]!.name).replace(/^a /, "the ");
const shortName = (p: Pid, id: string): string => fullName(p, id).replace(/ (with|who|off) .*$/, "");
/** His letter, by the number of his id: w1 is A, w27 AA. */
export const letterOf = (uid: string): string => { let n = Number(uid.slice(1)), at = ""; for (; n > 0; n = Math.floor((n - 1) / 26)) at = String.fromCharCode(65 + ((n - 1) % 26)) + at; return at; };
export const nameOf = (p: Pid, w: Pick<Body, "uid" | "id">): string => `${shortName(p, w.id)} ${letterOf(w.uid)}`;
/** A stop of the map by its floor and which of its doors it is: 3b. */
export const stopName = (p: Pid, o: Seen, id: string): string => ((x) => `${p.says.floorOf(o.act, x.row)}${"abcdefgh"[x.col]}`)(o.chart.stops.find((x) => x.id === id)!);

/** Keys of the hand, or of the deck, that are the same in all: whichever goes, the same goes. The first of them is called by its name alone, and one that only looks the same by its number too. */
type Named = { readonly name: string; readonly others: readonly string[]; readonly first: boolean; /** So many are the same. */ readonly many: number };
function alike<T extends { readonly uid: string }>(all: readonly T[], name: (c: T) => string, same: (c: T) => string): (uid: string) => Named {
  return (uid) => {
    const c = all.find((x) => x.uid === uid)!, like = all.filter((x) => same(x) === same(c)), first = like[0] === c, twice = all.some((x) => name(x) === name(c) && same(x) !== same(c)), its = name(c);
    return { name: first && !twice ? its : `${its} ${uid}`, others: [`${its} ${uid}`, uid, ...(first && its.endsWith("+") ? [its.slice(0, -1)] : [])], first, many: like.length };
  };
}
export const handNames = (p: Pid, f: Fight): ((uid: string) => Named) => {
  const cards = f.hand.map((uid) => p.door.cardOf(f, uid)), name = (c: (typeof cards)[number]): string => p.client.cardName(c.id, c.level);
  return alike(cards, name, (c) => `${name(c)} ${String(p.door.costNow(f, c.uid))}`);
};

function fightOffers(p: Pid, keys: readonly string[], f: Fight): Offer[] {
  const card = handNames(p, f), all = (w: Body): string[] => [shortName(p, w.id), fullName(p, w.id), ...[letterOf(w.uid), w.uid].flatMap((n) => [n, `${shortName(p, w.id)} ${n}`, `${fullName(p, w.id)} ${n}`]), ...(w.place < 0 ? [] : [`seat ${w.place + 1}`])];
  return keys.map((key): Offer => {
    const does = p.door.readKey(key.slice(2));
    if (does === null) return p.client.losesRun(f) ? { key, words: "End the turn, it stays here", also: [], listed: true } : { key, words: "End the turn", also: ["end turn", "end your turn"], listed: true };
    if ("end" in does) {
      const e = endName(does.end), to = does.to, way = to < f.h[does.end] ? "down" : "up";
      return { key, words: `${big(e)} ${way} to ${to === 0 ? "the floor" : `rung ${to}`}`, also: [`${e} to rung ${to}`, `pull ${e} to rung ${to}`, `pull ${e} down to rung ${to}`, `${e} to ${to}`, `pull ${e} to ${to}`, `pull ${e} down to ${to}`, `${e} down to ${to}`, `${e} up to ${to}`, `${e} ${to}`], listed: true };
    }
    const { name, others, first } = card(does.uid), says = [name, ...others], aim = does.aim;
    const make = (words: string, to: readonly string[], listed: boolean): Offer => ({ key, words, also: says.flatMap((c) => [c, `play ${c}`, ...to.flatMap((t) => [`${c} at ${t}`, `${c} ${t}`, `${c} on ${t}`, `${c} to ${t}`, `play ${c} at ${t}`, `play ${c} on ${t}`])]), listed: listed && first });
    if (aim === null) return make(name, [], true);
    if (aim === "e0" || aim === "e1") { const e = endName(aim === "e0" ? 0 : 1); return make(`${name} at ${e}`, [e], true); }
    const whom = aim.split("+").map((uid) => f.who.find((w) => w.uid === uid)!), names = whom.map((w) => nameOf(p, w));
    // With a key for as many as one likes every choice of them is one: the list has each alone, and the screen says that they can be named together.
    return whom.length === 1 ? make(`${name} at ${names[0]}`, all(whom[0]!), true) : make(`${name} at ${list(names)}`, [names.join(" "), ...[letterOf, (uid: string) => uid].flatMap((of) => [" and ", " "].map((and) => whom.map((w) => of(w.uid)).join(and))), aim], false);
  });
}

function pageOffer(p: Pid, o: Seen): (a: Does) => Offer {
  const one = (a: Does, words: string, ...also: string[]): Offer => ({ key: a.key, words, also, listed: true }), its = (a: Does): string => p.client.engine.name(o, a.key);
  const deck = alike(o.deck, (c) => p.client.cardName(c.id, c.level), (c) => `${c.id} ${c.level}`), open = o.chart.stops.filter((x) => x.open);
  return (a) => {
    switch (a.do) {
      case "go": { const at = stopName(p, o, a.stop), kind = its(a); return one(a, `Go up to ${at}`, at, `go to ${at}`, `go ${at}`, ...(open.filter((x) => p.words.STOPS[x.kind]!.name === kind).length === 1 ? [kind] : [])); }
      case "take": case "hold": case "buy": { const name = its(a).replace(/^(Take|Buy) /, ""); return one(a, its(a), name, `take ${name}`); }
      case "pass": case "decline": return one(a, "Take none", "none", "nothing", "take nothing");
      case "pick": {
        const { name, others, first } = deck(a.uid), why = "ask" in o.page && o.page.ask === "pick" ? o.page.why : "remove";
        const says = (n: string): string => (why === "remove" ? `Take ${n} out` : why === "upgrade" ? `Tune ${n}` : `Copy ${n}`);
        return { key: a.key, words: says(name), also: [name, ...others.flatMap((n) => [n, says(n)])], listed: first };
      }
      case "leave": return "at" in o.page && o.page.at === "event" ? one(a, p.says.KEYS.walk, "go on", "leave") : one(a, p.says.KEYS.on, "leave", "walk on");
      default: return one(a, its(a));
    }
  };
}

/** All that can be done now, the listed ones in the order in which the screen numbers them: what is on the page, and UNDO where there is something to take back. */
export function offersOn(p: Pid, way: Way, o: Seen = p.client.engine.observe(stateOf(way))): readonly Offer[] {
  const f = fightOf(o), back = undoOn(p, way);
  return [...(f === null ? o.legal.map(pageOffer(p, o)) : fightOffers(p, o.legal.map((a) => a.key), f)), ...(back === null ? [] : [{ key: UNDO, words: "Undo", also: ["take it back", "take back"], listed: true }])];
}

/** What `read` can't know of a command that it refused: why that key can't be played, and that the turn's end is asked for twice where it loses the run. */
export function whyNot(p: Pid, way: Way, typed: string, why: string): string {
  const said = typed.toLowerCase().replace(/^play /, "").trim(), o = p.client.engine.observe(stateOf(way)), f = fightOf(o), says = (n: string): boolean => said === n.toLowerCase() || said.startsWith(`${n.toLowerCase()} `);
  if (/^undo\b/.test(said)) return way.steps.length === 0 ? p.says.UNDO.none.replace(/\.$/, "") : low(p.says.UNDO.kept).replace(/\.$/, "");
  if (p.run.ended(stateOf(way)) !== null) return "the run is over";
  if (f === null) return why;
  if (/^(f:)?end\b/.test(said) && p.client.losesRun(f)) return 'ended as it stands, this turn breaks the last rung and the run is lost. If that is what you want, the words are "End the turn, it stays here"';
  const names = handNames(p, f), meant = f.hand.filter((uid) => [names(uid).name, ...names(uid).others].some(says));
  const away = meant.length > 0 ? undefined : o.deck.map((c) => p.client.cardName(c.id, c.level)).find((n) => says(n) || says(n.replace(/\+$/, "")));
  if (away !== undefined) return `${away} is not in your hand`;
  const shut = meant.map((uid) => p.door.whyNot(f, uid));
  return shut.length > 0 && shut[0] != null && shut.every((x) => x !== null) ? `${names(meant[0]!).name} can't be played now: ${low(shut[0]).replace(/\.$/, "")}` : why;
}
