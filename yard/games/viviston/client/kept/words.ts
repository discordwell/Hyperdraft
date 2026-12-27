// What the page of a kept run says where one points, and the few words that stand on it.

import { amid, boxes, days, lights } from "../words.ts";

const blood = (n: number): string => (n > 0 ? `+${n} blood` : `${-n} blood lost`);
/** "a", "a and b", "a, b and c". */
const all = (of: readonly string[]): string => [of.slice(0, -1).join(", "), of.at(-1) ?? ""].filter((x) => x !== "").join(" and ");

export const KEPT = {
  /** The tab of a phone that says what became of her. */
  her: "You", list: "the stops", deck: "your parts", arms: "Arms",
  other: "Another build of the game wrote this run down, and this one can't read it.",
  /** What a thing is called for whoever has the page read out. */
  of: (name: string, took: boolean | undefined): string => (took === undefined ? name : took ? `${name}, taken` : `${name}, left`),
  was: (text: string): string => `Before: ${text}`,
  better: "Better", gone: "Gone", off: "Got off",
  fate: { eat: "Eaten", strip: "Stripped" }, kept: "Kept", lost: "Lost",
  done: { feed: "Ate a container", heal: "Lay still", seam: "Went on" },
  keeps: (who: string): string => `${who} kept it.`,
  surgery: "Make a part better",
  choice: (pays: string, gives: string): string => [pays, gives].filter((x) => x !== "").join(" "),
  gains: {
    blood, containers: (n: number): string => (n > 0 ? `${boxes(n)} taken on` : `${boxes(-n)} gone`), lights: (n: number): string => (n > 0 ? `${lights(n)} came on again` : `${lights(-n)} went out`), days: (n: number): string => `${days(n)} went by`,
    bloodMax: (n: number): string => `${n > 0 ? "+" : "\u2212"}${Math.abs(n)} most blood`, racks: (n: number): string => `${n > 0 ? "+" : "\u2212"}${Math.abs(n)} ${Math.abs(n) === 1 ? "cubicle" : "cubicles"}`,
  },
  onTheWay: (n: number): string => (n > 0 ? `${n} blood back on the way there` : `${-n} blood lost on the way there`),
  day: (n: number): string => `Day ${n}`,
  sailed: (n: number, lit: number): string => `${n === 0 ? "" : `The way there took ${days(n)}. `}${lights(lit)} ${lit === 1 ? "was" : "were"} still lit.`,
  // A fight.
  fight: (from: number, to: number, turns: number): string => `${from} blood before it, ${to} after it, in ${turns} ${turns === 1 ? "turn" : "turns"}`,
  thrown: (n: number): string => `${boxes(n)} used up in it`,
  took: (n: number): string => (n > 0 ? `It took ${n} blood.` : "It took no blood."),
  turns: (n: number): string => `${n} ${n === 1 ? "turn" : "turns"}`,
  turn: (n: number): string => `Turn ${n}`,
  did: (did: readonly string[]): string => (did.length === 0 ? "You did nothing." : `You ${did.join("; ")}.`),
  by: (ship: string, n: number): string => `${amid(ship)} ${n}`,
  /** `taken`: what the ships took in it, which is more than it cost where some came back. */
  cost: (n: number, by: readonly string[], taken: number, lost = false): string => {
    if (lost && taken > n) return `They struck for ${taken}: ${all(by)}. You had ${n} blood.`;
    const cost = n > 0 ? `It cost ${n} blood` : n < 0 ? `It gave ${-n} blood` : "";
    return by.length === 0 || taken === n ? [cost, all(by)].filter((x) => x !== "").join(": ") + (cost === "" ? "" : ".") : `They took ${taken} blood: ${all(by)}. ${cost === "" ? "It cost none" : cost}.`;
  },
  // What became of her.
  worst: "Took the most blood",
  blood: (n: number, most: number): string => `${n} of ${most} blood`,
  boxes: (n: number): string => `${boxes(n)} aboard`, lights: (n: number): string => `${lights(n)} still lit`,
} as const;
