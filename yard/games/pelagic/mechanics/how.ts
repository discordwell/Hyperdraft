// The module's own texts for what a play and an act name (types.ts `How`, `FallAct`): one grammar, read and written here
// and nowhere else. A play's `how` is core's opaque text (actions.ts `play.how`); an act's is a `mech` payload.
//
//   play.how   [WAY;][in=f3;]THING.THING…     WAY: `young`, or `on=f3`; `in`: whose place it takes on a full floor, `in=least` in a play kept from before she was asked; "" for a plain play
//   act        act:f4[>e2][:THING.THING…]
//   ink        ink:c12.c15h…[;in=f3.f4]  a card of no colour is followed by the colour she picks: g, d or h; `in`: whose places the ghosts take that find none free, or `in=least`
//                                    one that counts as every card still missing: a letter for all of them, or one for each (c12gdh)
//   stones     stones:glow.heat
//   THING      f<follower id>, c<card uid>, s<a laid source's card uid>, p<a place of the floor, 1 to 6>

import type { Colour, FallAct, How, Thing } from "./types.ts";
import { COLOURS } from "./types.ts";

export type Refused = { readonly refused: string };
export const isRefused = (x: object): x is Refused => "refused" in x;

const LETTER: Readonly<Record<Colour, string>> = { glow: "g", drift: "d", heat: "h" };

/** For whose place it takes: whoever makes room for one that comes by itself. */
const LEAST = "in=least";

const thingText = (x: Thing): string => `${x.t}${x.id}`;
const things = (s: string): readonly Thing[] | Refused => {
  const out: Thing[] = [];
  for (const part of s.split(".").filter((x) => x !== "")) {
    const m = /^([fcsp])([1-9]\d*)$/.exec(part);
    if (m === null) return { refused: `"${part}" names nothing: f and a follower's number, c and a card's, s and a source's, p and a place's` };
    if (out.some((x) => x.t === m[1] && x.id === Number(m[2]))) return { refused: `"${part}" is named twice` };
    out.push({ t: m[1] as Thing["t"], id: Number(m[2]) });
  }
  return out;
};

/** A plain play with nothing named: the empty text, which core leaves out of the action. */
export const PLAIN: How = { way: { way: "whole" }, things: [] };

export function howText(h: How): string {
  const way = h.way.way === "whole" ? "" : h.way.way === "young" ? "young" : `on=f${h.way.host}`;
  return [way, h.least === true ? LEAST : h.place === undefined ? "" : `in=f${h.place}`, h.things.map(thingText).join(".")].filter((x) => x !== "").join(";");
}

export function parseHow(s: string): How | Refused {
  const m = /^(?:(young|on=f[1-9]\d*)(?:;|$))?(?:in=(least|f[1-9]\d*)(?:;|$))?(.*)$/.exec(s)!;
  const named = things(m[3] ?? "");
  if (isRefused(named)) return named;
  const way = m[1] === undefined ? ({ way: "whole" } as const) : m[1] === "young" ? ({ way: "young" } as const) : ({ way: "guest", host: Number(m[1].slice(4)) } as const);
  return { way, things: named, ...(m[2] === undefined ? {} : m[2] === "least" ? { least: true } : { place: Number(m[2].slice(1)) }) };
}

type InkCards = Extract<FallAct, { act: "ink" }>["cards"];
/** The cards of an ink, each once, with the colours she picked for it: one that counts as several has one for all of them, or one for each. */
export function inkOnce(cards: InkCards): readonly { readonly card: number; readonly colours: readonly Colour[] }[] {
  return [...new Set(cards.map((c) => c.card))].map((card) => {
    const colours = cards.flatMap((c) => (c.card === card && c.colour !== undefined ? [c.colour] : []));
    return { card, colours: new Set(colours).size === 1 ? colours.slice(0, 1) : colours };
  });
}

export function actText(a: FallAct): string {
  if (a.act === "stones") return `stones:${a.colours.join(".")}`;
  if (a.act === "ink") return `ink:${inkOnce(a.cards).map(({ card, colours }) => `c${card}${colours.map((c) => LETTER[c]).join("")}`).join(".")}${a.least === true ? `;${LEAST}` : a.places === undefined || a.places.length === 0 ? "" : `;in=${a.places.map((id) => `f${id}`).join(".")}`}`;
  if (a.act === "rise") return `rise:f${a.follower}`;
  const named = a.things.map(thingText).join(".");
  return `act:f${a.follower}${a.target === null ? "" : `>e${a.target}`}${named === "" ? "" : `:${named}`}`;
}

export function parseAct(s: string): FallAct | Refused {
  const colon = s.indexOf(":");
  const [head, rest] = colon < 0 ? [s, ""] : [s.slice(0, colon), s.slice(colon + 1)];
  if (head === "stones") {
    const colours = rest.split(".").filter((x) => x !== "");
    const wrong = colours.find((c) => !(COLOURS as readonly string[]).includes(c));
    return wrong === undefined ? { act: "stones", colours: colours as Colour[] } : { refused: `"${wrong}" is no colour` };
  }
  if (head === "ink") {
    const cards: { card: number; colour?: Colour }[] = [];
    const [given = "", ins, ...more] = rest.split(";");
    const at = ins === undefined || ins === LEAST ? [] : things(ins.replace(/^in=/, ""));
    if (more.length > 0 || (ins !== undefined && !ins.startsWith("in=")) || isRefused(at) || at.some((x) => x.t !== "f")) return { refused: `"${s}" does not say whose places its ghosts take` };
    for (const part of given.split(".").filter((x) => x !== "")) {
      const m = /^c([1-9]\d*)([gdh]*)$/.exec(part);
      if (m === null) return { refused: `"${part}" is not a card to ink` };
      if (cards.some((c) => c.card === Number(m[1]))) return { refused: `"${part}" is given twice` };
      const card = Number(m[1]);
      const colours = [...m[2]!].map((x) => COLOURS.find((c) => LETTER[c] === x)!);
      cards.push(...(colours.length === 0 ? [{ card }] : colours.map((colour) => ({ card, colour }))));
    }
    return cards.length === 0 ? { refused: "an ink gives at least one card" } : { act: "ink", cards, ...(ins === LEAST ? { least: true } : at.length === 0 ? {} : { places: at.map((x) => x.id) }) };
  }
  if (head === "rise") {
    const m = /^f([1-9]\d*)$/.exec(rest);
    return m === null ? { refused: `"${s}" names no follower to rise` } : { act: "rise", follower: Number(m[1]) };
  }
  if (head === "act") {
    const m = /^f([1-9]\d*)(?:>e([1-9]\d*))?(?::(.*))?$/.exec(rest);
    if (m === null) return { refused: `"${s}" names no follower's Act` };
    const named = things(m[3] ?? "");
    return isRefused(named) ? named : { act: "act", follower: Number(m[1]), target: m[2] === undefined ? null : Number(m[2]), things: named };
  }
  return { refused: `"${s}" is no act: act, ink or stones` };
}
