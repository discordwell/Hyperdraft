// What can be done now, named as somebody would say it ("Crate of Cans", "Job Offer on the Lawyer", "move the Team Lead behind the Lawyer", "press the Assistants"), and more ways to say it.
// The way back from words to a key is Hold Fast's (../hold/words.ts `read`).

import { endsWith } from "../../../shell/src/session/lines.ts";
import { big, list } from "../hold/say.ts";
import { read } from "../hold/words.ts";
import type { Offer as Said } from "../hold/words.ts";
import { fightOf } from "./game.ts";
import type { Does, Fight, Man, Mtw, RunState, Seen } from "./game.ts";
import { alike, amidOf, calledOf, cardName, handNames, stopName } from "./names.ts";
import { UNDO, begins, stateOf, undoOn } from "./store.ts";
import type { Way } from "./store.ts";

/** What kind of thing it is, for the screen to put it where it belongs. */
export type Kind = "end" | "overtime" | "card" | "answer" | "press" | "sit" | "horn" | "move" | "home" | "undo" | "page";
/** `id`: how the page's data gives it out: the run's own key, always with a ":" in it, so that no words of an act are one. `uid`: the card that it plays. */
export type Offer = Said & { readonly id: string; readonly kind: Kind; readonly uid?: string };
export const idOf = (key: string): string => (key.includes(":") ? key : `${key}:`);
/** A card for two has a way for each pair of a row: more of them than this are not listed one by one, as the ways to relocate somebody are not. */
const PAIRS = 30;
const low = (x: string): string => x.charAt(0).toLowerCase() + x.slice(1);

function fightOffers(g: Mtw, f: Fight): Offer[] {
  const card = handNames(g, f), who = (id: number): Man => [...f.crew, ...f.room].find((m) => m.id === id)!, amid = (id: number): string => amidOf(g, f, who(id)), called = (id: number): readonly string[] => calledOf(g, f, who(id));
  const make = (key: string, kind: Kind, words: string, also: readonly string[], listed = true, other = false): Offer => ({ key: `f:${key}`, id: idOf(`f:${key}`), kind, words, also, listed, ...(other ? { other } : {}) });
  const legal = g.rules.legal(f), plays = (uid: string): readonly string[] => legal.flatMap((a) => (a.kind === "play" && a.uid === uid ? [a.key] : []));
  return legal.map((a): Offer => {
    switch (a.kind) {
      case "end": return make(a.key, "end", "End turn", ["end", "end the turn", "end your turn"]);
      case "overtime": return make(a.key, "overtime", "Overtime", ["ot", "night"]);
      case "sit": return make(a.key, "sit", `${g.who.HERO} ${f.sits ? "gets up" : "sits down"}`, [`press ${g.who.HERO}`, f.sits ? "get up" : "sit down", "sit"]);
      case "horn": return make(a.key, "horn", "Lean on the horn", ["horn", `${g.who.PARTNER} leans on the horn`]);
      case "answer": {
        const x = f.asks!.find((q) => q.by === a.at)!, words = g.survey.askedNow(f, x, g.people.amid).words, n = f.asks!.length > 1 ? ` ${amid(a.at)}` : "";
        return make(a.key, "answer", `Answer${n}: ${words[a.a]}`, [words[a.a], `answer${n} ${a.a + 1}`, `answer${n} ${a.a === 0 ? "first" : "second"}`, `the ${a.a === 0 ? "first" : "second"} answer`]);
      }
      case "aim": return make(a.key, "press", `Press ${amid(a.at)}`, called(a.at).flatMap((n) => [`press ${n}`, `${n} first`, `${n} goes first`]));
      case "seat": {
        const its = called(a.at);
        if (a.to === g.rules.HOME) return make(a.key, "home", `Send ${amid(a.at)} home`, its.flatMap((n) => [`send ${n} home`, `send home ${n}`, `${n} goes home`, `${n} home`]));
        const row = f.crew.some((m) => m.id === a.at) ? f.crew : f.room, rest = row.filter((m) => m.id !== a.at), to = Number(a.to), before = rest[to - 1], after = rest[to];
        const where = [...(before === undefined ? ["to the front", "to the left end"] : calledOf(g, f, before).flatMap((n) => [`behind ${n}`, `after ${n}`])), ...(after === undefined ? ["to the end", "to the right end"] : calledOf(g, f, after).flatMap((n) => [`in front of ${n}`, `before ${n}`])), `to place ${to + 1}`];
        return make(a.key, "move", `Move ${amid(a.at)} ${before === undefined ? "to the front" : `behind ${amidOf(g, f, before)}`}`, its.flatMap((n) => where.flatMap((w) => [`move ${n} ${w}`, `relocate ${n} ${w}`, `${n} ${w}`])), false, true);
      }
      case "play": {
        const { name, also, first } = card(a.uid), says = [name, ...also], mine = first === a.uid;
        const play = (words: string, to: readonly string[], few = true): Offer => ({ ...make(a.key, "card", words, says.flatMap((c) => (to.length === 0 ? [c, `play ${c}`] : to.flatMap((t) => [`${c} ${t}`, `play ${c} ${t}`]))), few && mine, !few && mine), uid: a.uid });
        if (g.joins.whoOf(g.rules.cardOf(f, a.uid).id) !== null) {
          if (a.b !== null) return play(`Set down ${name} in place of ${amid(a.b)}`, called(a.b).flatMap((n) => [`in place of ${n}`, `on ${n}`, `for ${n}`]));
          const before = f.crew[a.a! - 1], after = f.crew[a.a!];
          const where = [...(before === undefined ? ["in front", "at the front", "to the front", "first"] : calledOf(g, f, before).flatMap((n) => [`behind ${n}`, `after ${n}`])), ...(after === undefined ? ["at the end", "to the end", "last"] : calledOf(g, f, after).flatMap((n) => [`in front of ${n}`, `before ${n}`])), `on place ${a.a! + 1}`, `place ${a.a! + 1}`];
          const o = play(`Set down ${name} ${before === undefined ? "at the front" : `behind ${amidOf(g, f, before)}`}`, where);
          return { ...o, also: [...o.also, ...says.flatMap((c) => where.map((w) => `set down ${c} ${w}`)), ...(after === undefined ? says.flatMap((c) => [c, `play ${c}`, `set down ${c}`]) : [])] };
        }
        if (a.a === null) return play(name, []);
        // Named alone it goes where it would if it were let go on nobody.
        if (a.b === null) { const o = play(`${name} on ${amid(a.a)}`, called(a.a).flatMap((n) => [`on ${n}`, `at ${n}`, n])); return g.held.aimsAt(f, a.uid, plays(a.uid)) === a.key ? { ...o, also: [...o.also, ...says.flatMap((c) => [c, `play ${c}`])] } : o; }
        const few = plays(a.uid).length <= PAIRS, both = called(a.a).flatMap((x) => called(a.b!).map((y) => [x, y] as const));
        return g.held.swaps(f, a.uid) ? play(`${name}: ${amid(a.a)} and ${amid(a.b)}`, both.flatMap(([x, y]) => [`${x} and ${y}`, `on ${x} and ${y}`, `on ${x} with ${y}`, `${x} trades places with ${y}`]), few) : play(`${name}: ${amid(a.a)} outdoes ${amid(a.b)}`, both.flatMap(([x, y]) => [`${x} outdoes ${y}`, `on ${x} over ${y}`]), few);
      }
    }
  });
}

function pageOffer(g: Mtw, s: RunState, o: Seen): (a: Does) => Offer {
  const { page } = o, deck = deckNames(g, o), open = o.chart.stops.filter((x) => x.open), sign = g.says.signsOf(o), its = (a: Does): string => g.engine.name(o, a.key as Parameters<typeof g.engine.name>[1]);
  const one = (a: Does, words: string, ...also: string[]): Offer => ({ key: a.key, id: idOf(a.key), kind: "page", words, also: [a.key, ...also], listed: true });
  return (a) => {
    switch (a.do) {
      case "go": { const at = stopName(s, a.stop), { what } = sign(a.stop); return one(a, `Go to ${at}, ${what}`, at, `go ${at}`, `go to ${at}`, ...(open.filter((x) => sign(x.id).what === what).length === 1 ? [what, `go to ${what}`] : [])); }
      case "take": case "buy": case "hold": case "wear": {
        // A card has the mark of its level, as in what is told of it.
        const bare = its(a).replace(/^(Take|Buy|Put on:) /, ""), id = "card" in a ? a.card : "id" in a ? a.id : "", c = "cards" in page && page.cards !== null ? [...page.cards].find((x) => typeof x !== "string" && x.id === id) : undefined, name = c === undefined || typeof c === "string" ? bare : cardName(g, c), says = its(a).replace(bare, () => name);
        return one(a, says, ...(name === bare ? [] : [bare, `take ${bare}`, its(a)]), name, `take ${name}`, `put on ${name}`, `wear ${name}`); }
      case "join": { const { name } = g.people.PEOPLE[a.who]!; return one(a, its(a), name, `take ${name}`); }
      case "pass": return one(a, "None of them", "none", "nothing", "take none", "pass");
      case "decline": return one(a, "Leave it", "none", "nothing", "take none");
      case "done": return "ask" in page && page.ask === "joins" ? one(a, "Nobody", "none", "none of them") : one(a, "Go on", "done", "back");
      case "pick": {
        const { name, also, first } = deck(a.uid), why = "ask" in page && page.ask === "pick" ? (page.another === true ? "change" : page.why) : "remove", verb = { remove: "Cross off", upgrade: "Underline", copy: "Write again", change: "Give away" }[why];
        return { ...one(a, `${verb} ${name}`, ...also.flatMap((n) => [n, `${verb} ${n}`]), name), listed: first === a.uid };
      }
      case "rest": { const name = g.says.restName(a.id, g.says.lastNight(o)); return one(a, name, a.id); }
      case "leave": { const word = "at" in page && page.at === "encounter" ? page.leave : "GO ON"; return one(a, big(word.toLowerCase()), "go on", "leave"); }
      case "remove": return one(a, its(a), "cross a line off");
      default: return one(a, its(a));
    }
  };
}
/** The lines of his list by their names. */
export const deckNames = (g: Mtw, o: Pick<Seen, "deck" | "own">) => { const lines = g.says.linesOf(o.deck, [], o.own.started); return alike(o.deck, (c) => cardName(g, c), (c) => String(lines.findIndex((l) => l.uids.includes(c.uid)))); };

/** All that can be done now, those the screen lists in the order in which it numbers them. */
export function offersOn(g: Mtw, way: Way, o: Seen = g.engine.observe(stateOf(way))): readonly Offer[] {
  const s = stateOf(way), f = fightOf(g, s), back = undoOn(g, way);
  return [...(f === null ? o.legal.map(pageOffer(g, s, o)) : f.over === null ? fightOffers(g, f) : []), ...(back === null ? [] : [{ key: UNDO, id: idOf(UNDO), kind: "undo" as const, words: "Undo", also: ["take it back", "take back"], listed: true }])];
}

const IS_ID = /^[a-z]+:[^\s;]*$/;
export type Read = { readonly ok: true; readonly offer: Offer } | { readonly ok: false; readonly why: string };
/** The one thing that these words ask for, or this id, which is that act and no other or nothing at all. `byNumber`: a number is one of the screen's list. */
export function readOf(offers: readonly Offer[], typed: string, byNumber: boolean): Read {
  const text = typed.trim(), of = (id: string): Offer | undefined => offers.find((x) => x.id === id);
  if (IS_ID.test(text)) { const offer = of(text); return offer === undefined ? { ok: false, why: "that can't be done now" } : { ok: true, offer }; }
  const r = read(offers.map((x) => ({ ...x, key: x.id })), text, byNumber);
  return r.ok ? { ok: true, offer: of(r.offer.key)! } : r;
}

/** What `readOf` can't know of a command that it refused: why that card can't be played, or why there is nothing to take back. */
export function whyNot(g: Mtw, way: Way, typed: string, why: string): string {
  const s = stateOf(way), f = fightOf(g, s), said = typed.toLowerCase().replace(/^(play|set down|put) /, "").trim(), says = (n: string): boolean => said === n.toLowerCase() || said.startsWith(`${n.toLowerCase()} `);
  if (/^undo\b/.test(said)) return low(endsWith(begins(way), way.difficulty)).replace(/\.$/, "");
  if (s.place.at === "end") return "the run is over";
  // Somebody in the hand and one of the same name in the row: both are named, and nothing else is wrong with it.
  if (f === null || why.startsWith("that could be ")) return why;
  const pressed = /^press /.test(said) ? f.room.find((m) => calledOf(g, f, m).some((n) => said === `press ${n.toLowerCase()}`)) : undefined, gate = g.rules.gateOf(f);
  if (pressed !== undefined) return gate !== null && gate !== pressed ? `nobody gets past ${amidOf(g, f, gate)}` : pressed.full ? `${amidOf(g, f, pressed)}: the week is full` : `${amidOf(g, f, pressed)} goes first already`;
  const names = handNames(g, f), meant = f.hand.filter((uid) => [names(uid).name, ...names(uid).also].some(says)), can = g.rules.legal(f);
  const shut = meant.find((uid) => !can.some((a) => a.kind === "play" && a.uid === uid));
  if (shut !== undefined) return `${names(shut).name} can't be played now: ${low(g.held.whyNow(f, shut)).replace(/\.$/, "")}`;
  if (meant.length === 0) {
    const away = f.cards.find((c) => says(cardName(g, c)) || says(g.words.words.name(c.id)));
    if (away !== undefined) return g.rules.offToday(f).includes(away.uid) ? `${cardName(g, away)}: ${low(g.held.dayOffSays(f))}` : `${cardName(g, away)} is not in your hand`;
  } else {
    const at = f.room.concat(f.crew).filter((m) => calledOf(g, f, m).some((n) => said.endsWith(` ${n.toLowerCase()}`)));
    if (at.length > 0) return `${names(meant[0]!).name} can't be let go on ${list(at.map((m) => amidOf(g, f, m)))} now`;
  }
  if (/^(move|relocate)\b/.test(said) && f.energy < g.rules.fee(f)) return `it costs ${g.rules.fee(f)} energy, and you have ${f.energy === 0 ? "none" : f.energy} left`;
  return why;
}
