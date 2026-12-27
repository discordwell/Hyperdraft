// Events: a short story with choices, each with a price and a gain, both seen before it is chosen. An unknown stop may
// be one; what else it can be stands in the Book.

import type { Book, PlacePage } from "../book.ts";
import { die, pick, weigh } from "../dice.ts";
import { lookOf } from "../reckon.ts";
import type { Act, Happening, RunState, StopKind } from "../types.ts";
import type { Work } from "../work.ts";

/** An event this run has not shown, one all of whose gains it can have before one with a gain it can not (a thing it has already); where none is left for this act, null, or one that was shown if an unknown stop can be nothing else. Once an act has made a promise, none that could make another comes in it. */
function nextEvent({ s, book }: Work): string | null {
  const promised = s.promises.some((p) => p.act === s.act);
  const all = Object.keys(book.events ?? {}).filter((id) => {
    const e = book.events?.[id] as Happening;
    return e.after === undefined && (e.acts ?? [s.act]).includes(s.act) && !(promised && e.choices.some((c) => c.gain.some((u) => u.v === "promise")));
  });
  const fresh = all.filter((id) => !s.shown.events.includes(id));
  const open = fresh.filter((id) => (book.events?.[id] as Happening).choices.every((c) => book.tongue.can(c.gain, lookOf(book, s))));
  const pool = open.length > 0 ? open : fresh.length > 0 || !onlyEvents(book) ? fresh : all;
  return pool.length > 0 ? pick(die(s.dice, "events"), pool) : null;
}

/** An unknown stop can be nothing but an event. */
export const onlyEvents = ({ unknown }: Pick<Book, "unknown">): boolean => Object.entries(unknown ?? {}).every(([kind, weight]) => kind === "event" || weight === 0);

/** What an unknown stop turns out to be. An event that was promised in an act before comes first. */
export function turnOut(w: Work): StopKind | "event" {
  const { s, book } = w;
  const d = die(s.dice, "events");
  const due = s.promises.find((p) => p.act < s.act)?.id;
  const event = due ?? nextEvent(w);
  const other = weigh(d, { ...(book.unknown as Readonly<Record<StopKind | "event", number>>), ...(event === null ? { event: 0 } : {}) });
  const met = due === undefined ? other : "event";
  s.tally.met[met as keyof typeof s.tally.met]++;
  if (met === "event" && event !== null) {
    s.shown.events.push(event);
    s.promises = s.promises.filter((p) => p.id !== event);
    s.place = { at: "event", id: event };
  }
  return met;
}

const choicesOf = (book: Book, id: string) => book.events?.[id]?.choices ?? [];
/** What a choice gives as things stand: 1 rung where 1 is broken. In full where its price changes that first. */
const givesNow = (book: Book, s: RunState, c: ReturnType<typeof choicesOf>[number]) => (c.price.some((u) => ["hurt", "healthMax", "fight"].includes(u.v)) ? c.gain : book.tongue.comes(c.gain, lookOf(book, s)));

export const event: PlacePage<"event"> = {
  legal: (book, s, { id }) => [...choicesOf(book, id).filter((c) => book.tongue.can([...c.price, ...c.gain], lookOf(book, s))).map((c): Act => ({ key: `choose:${c.id}`, do: "choose", id: c.id })), { key: "leave", do: "leave" }],
  act(w, a, { id }) {
    const { s } = w;
    s.chosen.push({ event: id, choice: a.do === "choose" ? a.id : null });
    w.leave();
    if (a.do !== "choose") return;
    const { price = [], gain = [] } = choicesOf(w.book, id).find((c) => c.id === a.id) ?? {};
    w.say(price);
    // A fight is a price paid by winning it.
    if (s.place.at === "fight") s.place.then = gain;
    else w.say(gain);
  },
  see: (book, s, { id }, can) => ({
    at: "event", id,
    choices: choicesOf(book, id).map((c) => ({ c, gives: givesNow(book, s, c) })).map(({ c, gives }) => ({ id: c.id, price: book.tongue.words(c.price), gain: book.tongue.words(gives), pays: c.price, gives, open: can.has(`choose:${c.id}`), shut: book.tongue.shut([...c.price, ...c.gain], lookOf(book, s)) })),
  }),
};
