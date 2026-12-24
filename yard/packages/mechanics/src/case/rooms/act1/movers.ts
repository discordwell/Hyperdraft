// Mrs. Toth's Furniture (fights.md 12): six things stand in a flat, and the movers carry them out in order, one a man a
// turn. What is still inside when the case closes is what it pays. With nothing left to carry they go home.

import type { EncSim, EnemyId } from "@yard/core";
import { clamp, defeatEnemy, emitMech } from "@yard/core";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** One thing in the flat: its name, what it is to you, in a few words, and what that is worth to a test player, in health. */
type Thing = { readonly name: string; readonly says: string; readonly worth: number };
/** The things in the order they go, and who carries. */
type Data = { readonly things: readonly Thing[]; readonly movers: EnemyId };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

const ONE_MORE = 1;

type Flat = { readonly left: number };
const leftOf = (es: EncSim, s: Flat | null): number => s?.left ?? dataOf(es).things.length;

/** What the count of them is called where an amount reads it. */
export const THINGS_INSIDE = "things still inside";

function carry(es: EncSim, s: Flat | null, n: number): void {
  const { things, movers } = dataOf(es), was = leftOf(es, s), left = clamp(was - n, 0, things.length);
  if (left === was) return;
  keep(es, { left });
  const moved = things.slice(things.length - Math.max(was, left), things.length - Math.min(was, left)).map((t) => t.name.toLowerCase()).join(" and ");
  emitMech(es, "case", "carry", left, () => (left < was ? `Out goes the ${moved}.` : `Back comes the ${moved}.`));
  if (left === 0) for (const e of es.enc.enemies.filter((x) => x.enemy === movers)) defeatEnemy(es, e.uid, "fled");
}

export const moversRule: RoomRule<Flat | null> = {
  id: "the_movers",
  hooks: {
    turnStart: (es, s) => {
      if (s === null) keep(es, { left: dataOf(es).things.length });
      // The case's optional step carries something back in, again and again, asking one more each time.
      const back = es.enc.progress.optional;
      if (back?.filled === true) es.enc.progress.optional = { def: { ...back.def, goal: { ...back.def.goal, count: back.def.goal.count + ONE_MORE } }, placed: 0, filled: false };
    },
  },
  counter: (es, s) => leftOf(es, s),
  hears: {
    carry: { apply: (es, s, n) => carry(es, s, n), text: (n) => (n === 1 ? "carry out the next thing" : `carry out the next ${n} things`) },
    back: { apply: (es, s, n) => carry(es, s, -n), text: (n) => (n === 1 ? "the last thing out comes back in" : `the last ${n} things out come back in`) },
  },
  observe: (es, s) => {
    const { things } = dataOf(es), left = leftOf(es, s), out = things.length - left;
    return {
      // The step comes back once filled, asking this much more (the sign of it on the step: client band.ts).
      regrows: ONE_MORE,
      things: things.map((t, i) => ({ name: t.name, says: t.says, inside: i >= out })),
      ...(left === 0 ? { short: "The flat is empty", sign: { off: true } } : { short: `Next out: ${things[out]!.name.toLowerCase()}`, left: { n: left, of: things.length, says: `${left} ${left === 1 ? "thing" : "things"} still inside` } }),
    };
  },
  narrate: (now) => {
    const { things } = now as { readonly things: readonly { readonly name: string; readonly says: string; readonly inside: boolean }[] };
    const inside = things.filter((t) => t.inside);
    return [inside.length === 0 ? "The flat is empty." : `Still inside, in the order they go: ${inside.map((t) => `${t.name.toLowerCase()} (${t.says})`).join(", ")}.`];
  },
  carries: true,
  value: (es, s) => dataOf(es).things.slice(dataOf(es).things.length - leftOf(es, s)).reduce((n, t) => n + t.worth, 0),
};
