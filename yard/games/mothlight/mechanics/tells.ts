// What the page says at a sign, in words: of a fight, read out of the view of the lantern alone, and of the chart. The page has
// them where the sign is pointed at (client/fight.tsx, lantern.tsx, boat.tsx, road/), and whoever reads the game as text is told
// the same ones, for text has nothing to point at (the owner, BRIEF 5.174, 2026-12-25: balance is judged by players who are told
// what the page tells).

import { buttons } from "../content/economy.ts";
import type { Sum } from "./road.ts";
import type { WickView } from "./wick.ts";
import { darkBrief, darkShort, flameOf } from "./wick.ts";

// ---- in a fight --------------------------------------------------------------------------------------------------

const times = (n: number): string => (n === 1 ? "once" : n === 2 ? "twice" : `${n} times`);

/** One thing the plays have left waiting: its words, and its signs. `whom`: to whom it comes if the turn ends as it stands, one after another, which the page draws at the foe. */
export type Waits = { readonly line: string; readonly sums: readonly Sum[]; readonly whom?: string };

/** What the plays of this turn have left standing, beside what waits for the next. */
export function standing(w: WickView | null): readonly Waits[] {
  if (w === null) return [];
  const sign = (of: Sum[0], n: number): Sum => (n > 1 ? [of, `\u00d7${n}`] : [of]);
  const { twice, third, wave, lured, misses, missing, raft, called, cork, wall, takes } = w, missed = Object.entries(missing);
  const all: readonly (Waits | false)[] = [
    twice > 0 && { line: twice === 1 ? "Your next card happens twice" : `Your next ${twice} cards happen twice`, sums: [["hand", `${twice}`], ["twice", "\u00d72"]] },
    third > 0 && { line: `${third === 1 ? "The next card" : third === 2 ? "The second card from now" : "The third card from now"} happens twice`, sums: [["hand", ["1st", "2nd", "3rd"][third - 1]!], ["twice", "\u00d72"]] },
    wave > 0 && { line: `Foes take ${wave === 1 ? "" : wave === 2 ? "twice " : `${wave} times `}what your Block stops`, sums: [["guard"], sign("foe", wave)] },
    lured !== null && { line: "Foes hit whoever has the most Flame, you or one of them", sums: [["hit"], ["flame"]], whom: `that is ${lured.map((x) => (x === "you" ? x : called[x]!)).join(", then ")}` },
    misses > 0 && { line: misses === 1 ? "The next hit on you misses" : `The next ${misses} hits on you miss`, sums: [["hit"], ["dark", `\u00d7${misses}`]], ...(missed.length === 0 ? {} : { whom: missed.map(([uid, n]) => `${called[Number(uid)]!} misses ${times(n)}`).join(" and ") }) },
    cork !== null && { line: `${cork} goes on top of your draw pile as your turn ends${takes === null ? "" : `, and ${takes.who} takes it as the next one starts`}`, sums: [["card", cork]] },
    wall !== null && { line: `The Block you lose as your next turn starts hits ${called[wall.foe]!} for ${wall.n}${wall.stopped === 0 ? "" : `, and its Block stops ${wall.stopped}`}`, sums: [["later"], ["guard"], ["hit", `${wall.n}`]] },
    raft > 0 && { line: raft === 1 ? "Your Block stays next turn" : `Your Block stays for ${raft} turns`, sums: [sign("later", raft), ["guard"]] },
  ];
  return all.filter((x) => x !== false);
}

/** What the words of a relic say after them while it is pointed at: what it has in hand now. `bag`: the cards an Oilskin Bag holds, between fights. */
export function relicNow(relic: string, w: WickView | null, bag: readonly string[]): string {
  const now = relic === "moth_cork" ? w?.cork : relic === "moth_harbour" && w?.wall ? `${w.called[w.wall.foe]!}, for ${w.wall.n}` : relic === "moth_bag" && w === null && bag.length > 0 ? bag.join(", ") : null;
  return now == null ? "" : ` Now: ${now}.`;
}

/**
 * The cards that come next, where it is known. `takes`: who takes some of them first, as your next turn starts. Regression (a
 * reader of the text, 2026-12-25): at The Whale "You draw Afterglow next" was said of a card it took before the hand was drawn.
 */
export const drawsNext = (top: readonly string[], takes: WickView["takes"]): string =>
  takes === null ? `You draw ${top.map((name, i) => (i === 0 ? `${name} next` : name)).join(", then ")}.` : `Next on your draw pile: ${top.join(", then ")}. ${takes.who} takes the top ${takes.n} cards as your next turn starts.`;

type Won = NonNullable<WickView["won"]>;
/** Whether a win leaves the lantern lit. */
export const keeps = (won: Won): boolean => won.last === "lit" || won.last === "kept" || won.last === "given";
/** What a win does to the lantern. */
export function leaves(won: Won): string {
  if (won.last === "given") return `the beacon is lit, and you gain ${won.gave} max health`;
  if (keeps(won)) return `your lantern ${won.lit === 1 ? "is lit" : "stays lit"}`;
  // A new player ended a won turn on it and read of the card and the Flame a page later (2026-12-28).
  return `your lantern ${won.last === "out" ? `goes out${won.heals > 0 ? ` and heals you ${won.heals}` : ""}` : "stays dark"}${won.costs === true ? `. ${darkBrief.slice(0, -1)}` : ""}`;
}

/**
 * What the sign over End turn says of a win: what it does, the Flame it gives the next fight, and what keeping the lantern lit
 * costs. On which energy, and never "what you have now", for the card that wins is paid for first: at 1 energy that was said
 * to light the lantern, and the card that won left 0 (a reader of the text, 2026-12-25).
 */
function winsSaid({ wins }: WickView): readonly string[] {
  if (wins === null) return [];
  const all = (w: Won): string => [leaves(w), ...(keeps(w) && w.last !== "given" ? [`gives you ${flameOf(w.lit)} Flame as the next fight starts`] : []), ...(w.pays > 0 ? [`you pay ${buttons(w.pays)}`] : [])].join(", and ");
  const [none, one, more] = [all(wins.none), all(wins.one), all(wins.more)];
  if (none === one && one === more) return [`However you win, ${one}.`];
  const [lights, not] = one === more ? ["any energy", "none"] : ["exactly 1 energy", "any other"];
  return [`Win with ${lights} left once your card is done: ${one}. Win with ${not}: ${none}.`];
}

/** The cards of a spent light the hand had no room for: on the page the plate over the full hand says it (client/lantern.tsx). */
export const dueSaid = (due: number): string => `${due === 1 ? "One more card comes" : `${due} more cards come`} as you play.`;

/** The fight in lines, for whoever reads it as text. */
export const fightLines = (w: WickView): string[] => [
  ...(w.due > 0 ? [`Now: ${dueSaid(w.due)}`] : []),
  ...standing(w).map(({ line, whom }) => `Now: ${line}.${whom === undefined ? "" : ` As it stands, ${whom}.`}`),
  ...(w.top.length === 0 ? [] : [drawsNext(w.top, w.takes)]),
  ...winsSaid(w),
];

// ---- on the chart ------------------------------------------------------------------------------------------------

/** What the page has where a sign stands: its name, its words and its signs. */
export type Said = { readonly title: string; readonly line: string; readonly sums: readonly Sum[] };
/** What a stop of dark water that is not seen yet may hold. */
export const UNSEEN = "a choice, or an ambush";
/** Of a fight the lantern has not shown. */
export const WHO_WAITS = "A lit lantern shows who waits.";
export const NO_REST = "You cannot rest", UNHURT = "You are not hurt";
/** What a rest in a cove does. `rest`: null where a relic keeps you from it. */
export const restSaid = ({ rest, heals, hp, most }: { readonly rest: string | null; readonly heals: number; readonly hp: number; readonly most: number }): string =>
  heals === 0 ? UNHURT : rest === null ? NO_REST : `Heal ${heals}, to ${hp + heals} of ${most}`;

/** What the dark costs from Act 2 on. */
export const costs = (short: boolean): readonly Sum[] => [["foe"], ["flame"], ...(short ? [["draw", "\u22121"] as const] : [])];
/** What the lantern does for the way ahead: what it shows of the dark water, and what its own dark costs past Act 1. Nothing where neither is so. */
export function lightSaid({ lit, act, road: { reach, never, short }, dark, all }: { readonly lit: number; readonly act: number; readonly road: { readonly reach: number; readonly never: boolean; readonly short: boolean }; /** There is dark water ahead. */ readonly dark: boolean; /** The light reaches the beacon. */ readonly all: boolean }): Said | null {
  if (lit > 0) return !dark ? null : { title: "Your lantern", line: all ? "It shows all the water to the beacon." : `It shows the next ${reach} rows.`, sums: [["lantern"], all ? ["beacon"] : ["ahead", `${reach}`]] };
  if (never) return null;
  const lights = `Win with 1 energy left and it ${dark ? "shows what waits in the dark water" : "is lit"}.`;
  return act > 1 ? { title: "Your lantern is out", line: `${darkShort(short)}. ${lights}`, sums: [["dark"], ...costs(short)] } : dark ? { title: "Your lantern is out", line: lights, sums: [["dark"]] } : null;
}
