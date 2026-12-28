// The words of the plan page, and the sentences it makes of a plan's offers. A game's own words (its things, its stops,
// its lines) come from the plan.

import { COUNTED } from "./met.ts";
import type { Draw, Foe, Foes, Kind, Luck, Offer, RunPlan, Stop } from "./plan.ts";

export const PLAN_WORDS = {
  title: "Plan a run",
  lede: { told: "What a run gives you and how often, from the game's own numbers. A surprise stays shut until you press it.", bare: "What a run gives you and how often, from the game's own numbers. No advice, and a surprise stays shut until you press it." },
  aims: "Decks",
  way: "The map",
  gives: "What each stop gives",
  shut: "Surprises",
  ...COUNTED,
  sale: "For sale only",
  any: "At least one of them",
  sources: "How often one of them has it",
  /** On a thing's own page: over its chance by the end of each act, and under it, by whether it is only ever sold. */
  own: { often: "How often you meet it", comes: "How it comes to you", free: "Yours to take by the end of the act, going the usual way.", sale: "Seen for sale by the end of the act, going the usual way.", yours: "to see it along your own.", none: "No stop offers it.", story: "The story brings it." },
  taken: "Every chance is for a run that takes something wherever it may, takes this one as soon as it is offered, and buys nothing.",
  hard: "The numbers are those of Regular.",
  /** On the "?" that opens those two. */
  counts: "What the chances count",
  who: { names: "Who may stand there", foes: (health: string) => `Who may stand there, and their ${health}` },
  /** Before the chances of all he has picked, and on the press that picks a thing in its row. */
  end: "By the end",
  pick: "Pick",
  by: (act: string) => `By the end of ${act}`,
  how: { choose: "You choose", given: "At random", buy: "For sale", trade: "For a card of yours" },
  /** Over what a stop gives beside the one it is like: nothing of that one's again. */
  like: (stop: string, more: boolean) => `What any ${stop} gives${more ? ", and this:" : "."}`,
} as const;

/** What the page says of itself; it gives no advice where the game's hints tell of no deck to go for. */
export const ledeOf = (plan: Pick<RunPlan, "aims">): string => ((plan.aims ?? []).length === 0 ? PLAN_WORDS.lede.bare : PLAN_WORDS.lede.told);

export const percent = (p: number): string => {
  const n = 100 * p;
  return n > 0 && n < 0.05 ? "under 0.1%" : n < 10 && n > 0 ? `${n.toFixed(1).replace(/\.0$/, "")}%` : n > 99.9 && n < 100 ? "over 99.9%" : `${Math.round(n)}%`;
};
export const cap = (s: string): string => s.slice(0, 1).toUpperCase() + s.slice(1);
/** An act by the first part of its name, "Act 1" of "Act 1: The Low Country": beside others, where the whole name takes three lines. */
export const actWord = (plan: RunPlan, i: number): string => (plan.acts[i]?.name ?? `Act ${i + 1}`).split(":")[0]!;
/** Several acts by number, from 1: "Act 2", "Acts 1, 2 and 3"; acts of other names, each by its own. */
export const actsWord = (plan: RunPlan, acts: readonly number[]): string => {
  const names = acts.map((a) => actWord(plan, a - 1));
  return names.length > 1 && names.every((n, i) => n === `Act ${acts[i]!}`) ? `Acts ${list(acts.map(String))}` : list(names);
};
export const count = (n: number, k: Pick<Kind, "one" | "many">): string => `${n} ${n === 1 ? k.one : k.many}`;
const list = (all: readonly string[], or = "and"): string => (all.length < 2 ? (all[0] ?? "") : `${all.slice(0, -1).join(", ")} ${or} ${all.at(-1)}`);
/** 2 to 4, or 3 where it is always 3. */
export const span = (least: number, most: number): string => (least === most ? String(least) : `${least} to ${most}`);

/** How a page writes what `foesSaid` says. */
export type FoesWritten = {
  /** What the game calls a foe's health: "health", "nerve". */
  readonly health: string;
  /** A foe's name, linked or not. */
  readonly named: (f: Foe) => string;
  /** Every other word of the line; absent, as it stands. */
  readonly say?: (s: string) => string;
};

/**
 * The foes of a fight in a line: "Starving Wolf ×2 (16 each). Once the room is clear: Crawler (33, on Hard 65)." A fight
 * that bears the name of its one foe says its health alone: "123 health, on Hard 136."
 */
export function foesSaid(fight: string, all: readonly Foes[], { health, named, say = (s) => s }: FoesWritten): string {
  const [first] = all[0]?.foes ?? [];
  const ifs = (f: Foe): string[] => [...(f.hard === undefined ? [] : [`on Hard ${f.hard}`]), ...(f.only === undefined ? [] : [f.only])];
  if (all.length === 1 && all[0]!.foes.length === 1 && first!.name === fight && first!.n === undefined) return say(`${[`${first!.health} ${health}`, ...ifs(first!)].join(", ")}.`);
  const one = (f: Foe): string => `${named(f)} ${say(`${f.n === undefined ? "" : `×${f.n} `}(${[`${f.health}${f.n === undefined ? "" : " each"}`, ...ifs(f)].join(", ")})`)}`;
  return all.map(({ when, foes }) => `${when === undefined ? "" : say(`${when}: `)}${foes.map(one).join(", ")}.`).join(" ");
}

/** The kinds of thing a draw may bring, as one kind: "card", or "card or keepsake". */
function kindOf(plan: RunPlan, d: Draw): Pick<Kind, "one" | "many"> {
  const by = new Map(plan.things.map((t) => [t.id, t.kind]));
  const ids = new Set(plan.pools[d.pool]!.holds.map((h) => by.get(h.id)));
  const kinds = plan.kinds.filter((k) => ids.has(k.id));
  return { one: list(kinds.map((k) => k.one), "or"), many: list(kinds.map((k) => k.many), "or") };
}

/** One part of an offer: how many of what, and how often each rarity. */
export type Part = { readonly n: number; readonly what: Pick<Kind, "one" | "many">; readonly of: number; readonly odds: readonly { readonly rarity: string; readonly p: number }[]; readonly luck?: Luck };

/** How often a draw brings each rarity where its pool's weights alone say so, the likeliest thing's first; none where all in it weigh the same or are of one rarity. */
function byWeight(plan: RunPlan, d: Draw): Part["odds"] {
  const rarity = new Map(plan.things.map((t) => [t.id, t.rarity ?? ""]));
  const holds = plan.pools[d.pool]!.holds.map((h) => ({ rarity: rarity.get(h.id) ?? "", weight: h.weight ?? 1 })).sort((a, b) => b.weight - a.weight);
  const by = new Map<string, number>();
  for (const h of holds) by.set(h.rarity, (by.get(h.rarity) ?? 0) + h.weight);
  const all = [...by.values()].reduce((a, b) => a + b, 0);
  return by.size < 2 || holds[0]!.weight === holds.at(-1)!.weight ? [] : [...by].filter(([, n]) => n > 0).map(([r, n]) => ({ rarity: r, p: n / all }));
}

/** An offer's draws, those the page says alike together: of one kind of thing at one rarity's odds, whatever pool they come from. */
export function partsOf(plan: RunPlan, o: Offer): readonly Part[] {
  const parts = new Map<string, Part>();
  for (const d of o.draws) {
    const what = kindOf(plan, d);
    const key = JSON.stringify([d.odds === undefined ? d.pool : what.many, d.odds, d.luck]);
    const had = parts.get(key);
    const all = Object.values(d.odds ?? {}).reduce((a, b) => a + b, 0);
    const luck = d.luck === undefined ? undefined : plan.luck?.[d.luck];
    parts.set(key, {
      n: (had?.n ?? 0) + (d.times ?? 1),
      what,
      of: plan.pools[d.pool]!.holds.length,
      odds: d.odds === undefined ? byWeight(plan, d) : Object.entries(d.odds).filter(([, n]) => n > 0).map(([rarity, n]) => ({ rarity, p: n / all })),
      ...(luck === undefined || d.odds === undefined || (luck.from !== undefined && d.odds[luck.from] === undefined) ? {} : { luck }),
    });
  }
  return [...parts.values()];
}

/**
 * What a stop gives beside the one it is like (`Stop.like`), whose own are said once, there. Null for a stop like no other,
 * and for one that lacks anything of the other's: all it gives is then its own to say.
 */
export function besideLike(plan: Pick<RunPlan, "stops">, s: Stop): { readonly like: Stop; readonly gives: readonly string[]; readonly offers: readonly Offer[] } | null {
  const like = plan.stops.find((o) => o.id === s.like);
  if (like === undefined) return null;
  const said = (all: readonly unknown[] | undefined): ReadonlySet<string> => new Set((all ?? []).map((x) => JSON.stringify(x)));
  const over = <T>(mine: readonly T[] | undefined, its: readonly T[] | undefined): readonly T[] | null => {
    const [has, had] = [said(mine), said(its)];
    return [...had].every((x) => has.has(x)) ? (mine ?? []).filter((x) => !had.has(JSON.stringify(x))) : null;
  };
  const [gives, offers] = [over(s.gives, like.gives), over(s.offers, like.offers)];
  return gives === null || offers === null ? null : { like, gives, offers };
}

/** How many of an offer he gets, out of how many: "1 of 3 cards", "2 cards". */
export function offerCount(plan: RunPlan, o: Offer): string {
  const parts = partsOf(plan, o);
  const said = parts.map((p) => count(p.n, p.what));
  const all = parts.reduce((a, p) => a + p.n, 0);
  if (o.how !== "choose") return list(joined(parts));
  const take = o.take ?? 1;
  if (o.span !== undefined) return `${take} of ${span(o.span.least, o.span.most)} ${parts[0]!.what.many}`;
  if (all === 1) return `${said[0]}, or none`;
  return `${take} of ${parts.every((p) => p.what.many === parts[0]!.what.many) ? count(all, parts[0]!.what) : list(said)}`;
}
/** Parts of one kind of thing counted together. */
function joined(parts: readonly Part[]): string[] {
  const by = new Map<string, { n: number; what: Pick<Kind, "one" | "many"> }>();
  for (const p of parts) by.set(p.what.many, { n: (by.get(p.what.many)?.n ?? 0) + p.n, what: p.what });
  return [...by.values()].map((p) => count(p.n, p.what));
}

/**
 * How a rare grows likelier, in a sentence. `whole`: what the draw's odds add up to; `base`: the rare's own share of them,
 * which the page has just said. Where one rarity alone moves it, the sentence says when that share is reached.
 */
export function luckSays(l: Luck, whole: number, base: number): string {
  const of = (n: number): string => String(+((100 * Math.abs(n)) / whole).toFixed(1));
  const points = (n: number): string => `${of(n)} ${of(n) === "1" ? "point" : "points"}`;
  const moves = Object.entries(l.adds).filter(([, n]) => n !== 0);
  const [only] = moves;
  const after = only === undefined ? Number.NaN : -l.start / only[1];
  const climbs = moves.map(([r, n]) => `${n > 0 ? "climbs" : "falls"} ${points(n)} with each ${r} you are shown`);
  if (moves.length === 1 && Number.isInteger(after) && after > 0) return `A ${l.raises}'s chance starts at ${percent(Math.max(0, base + l.start / whole))} and ${climbs[0]!}: it reaches ${percent(base)} after ${after}. When one comes, it starts over.`;
  return `A ${l.raises}'s chance ${list([...(l.start === 0 ? [] : [`starts ${points(l.start)} ${l.start < 0 ? "lower" : "higher"}`]), ...climbs, "starts over when one comes"])}.`;
}
