// The fight (rules.ts) behind the run's door (packages/run/src/fight-door.ts). In come the building, the deck, his patience, what he
// wears as numbers, and who comes along; out go his patience and who signed.

import { type FightAct, type FightDoor, loose, some } from "../../../packages/run/src/index.ts";
import { words } from "../content/words.ts";
import { whoOf } from "./joins.ts";
import { inAnyOrder } from "./cards.ts";
import { msOf } from "./pace.ts";
import { askedNow } from "./survey.ts";
import { ME, PEOPLE, amid, isOwner, readWho } from "./people.ts";
import { HOME, type Do, type Ev, type Fight, apply, buildingOf, cardOf, clone, freeOf, legal, manyOf, mostFirst, start, step, theLast } from "./rules.ts";

export type { Fight } from "./rules.ts";
export { cardOf } from "./rules.ts";

/** What a step showed, for the page to play: the fight before it, what happened in order, the fight after it, and how long that takes. */
export type Shown = { readonly was: Fight | null; readonly ev: readonly Ev[]; readonly fight: Fight; readonly ms: number };
/** What the run keeps for the fight: who comes along, in their order, whether they cost him patience, and whether his people are cards instead (joins.ts). */
export type Along = { readonly along: readonly string[]; readonly bears?: boolean; readonly people?: "cards" };
/** What the run hears of a won fight: everybody who signed in it, in order, and the most hours that were handed over in one turn. */
export type Signed = { readonly signed: readonly string[]; readonly biggest: number; /** Who started it, by their cards, whoever did the most hours first. */ readonly started?: readonly string[]; /** By how much the long thread has grown in it. */ readonly thread?: number };

/** What a player may see of it: all but the order of his pile. The page plays the turn ahead on this, and what it shows is what happens. */
const see = (f: Fight): Fight => ({ ...f, draw: [...f.draw].sort() });

const whoIs = (f: Fight, id: number): string => ((m) => (m === undefined ? "" : PEOPLE[m.who]!.name))([...f.crew, ...f.room, ...f.lift].find((m) => m.id === id));
function said(f: Fight, a: Do): string {
  switch (a.kind) {
    case "end": return "End your turn";
    case "overtime": return "Overtime";
    case "sit": return f.sits ? `${PEOPLE[ME]!.name} gets up` : `${PEOPLE[ME]!.name} sits down`;
    case "horn": return "Lean on the horn";
    case "answer": return ((x) => (x === undefined ? "" : askedNow(f, x, amid).words[a.a]))((f.asks ?? []).find((x) => x.by === a.at));
    case "aim": return `${whoIs(f, a.at)} first`;
    case "seat": return `Relocate ${whoIs(f, a.at)} ${a.to === HOME ? "home" : `to place ${a.to + 1}`}`;
    case "play": if (whoOf(cardOf(f, a.uid).id) !== null) return `${words.name(cardOf(f, a.uid).id)} sits down ${a.b === null ? `on place ${a.a! + 1}` : `in place of ${amid(f.crew.find((m) => m.id === a.b)?.who ?? "")}`}`;
      return `${words.name(cardOf(f, a.uid).id)}${a.a === null ? "" : `: ${whoIs(f, a.a)}`}${a.b === null ? "" : ` ${inAnyOrder(cardOf(f, a.uid).id) ? "and" : "outdoes"} ${whoIs(f, a.b)}`}`;
  }
}
const acts = (f: Fight): readonly FightAct[] => legal(f).map((a) => ({ key: a.key, kind: a.kind, moves: a.kind === "aim" || a.kind === "seat", text: said(f, a) }));

/** Who has signed so far, whoever sits at the top included once the fight is won. Those who came along were there before, and an owner who sits in his row without a card is another King of the Car Washes. */
export function signedOf(f: Fight): readonly string[] {
  const [top] = readWho(buildingOf(f).top[0]);
  return [...f.crew.filter((m) => m.id > f.along + 1 && m.card === undefined && !isOwner(m.who)).map((m) => m.who), ...(f.noDesk ?? []), ...(f.door ?? []).flatMap((d) => (d.side === 0 && d.card === undefined ? [d.who] : [])), ...(f.over === "won" ? [top] : [])];
}
export { canCome } from "./people.ts";

const free = (f: Fight): number => [...f.room, ...f.lift].reduce((n, m) => n + freeOf(m), 0);

export const door: FightDoor<Fight> = {
  start({ seed, group, deck, health, healthMax, rules, begins, own }) {
    const { along = [], bears = false, people, started = [], thread = 0 } = (own ?? {}) as Partial<Along> & { readonly started?: readonly string[]; readonly thread?: number };
    return start({ seed, group, deck, rules: thread > 0 ? { ...rules, thread } : rules, patience: health, most: healthMax, along, bears, people: people === "cards", started, horn: begins?.includes("bus") === true });
  },
  legal: acts,
  read: (f, key) => acts(f).find((a) => a.key === key) ?? null,
  step(was, act) {
    const { state, events } = step(was, act.key);
    const shown: Shown = { was: see(was), ev: events, fight: see(state), ms: msOf(events, state.over, theLast(state)) };
    return { state, events: [shown], reveals: act.kind === "end" || act.kind === "overtime" || events.some((e) => e.t === "draw") };
  },
  forecast: (f) => apply(clone(f), "end"),
  over: (f) => f.over,
  health: (f) => ({ you: f.patience, youMax: f.most, foes: free(f), foesMax: [...f.room, ...f.lift].reduce((n, m) => n + m.week * (manyOf(m) + m.more), 0) }),
  value: (f) => 1.5 * f.patience - free(f) / 2,
  guess: (f, seed) => ({ ...clone(f), rng: seed | 0, draw: some(loose(seed), f.draw, Infinity) }),
  see,
  result: (f) => ({ health: f.patience, turns: f.day, own: { signed: signedOf(f), biggest: f.biggest ?? 0, ...(f.started === undefined ? {} : { started: mostFirst(f) }), ...(f.thread === undefined ? {} : { thread: f.thread }) } satisfies Signed }),
};
