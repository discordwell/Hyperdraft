// The Infernal Course, one of the three last ships: Shipkhan Talok, who has watched her all the way here (asked for so, 2026-12-26). Everybody else has a trick of their own; he
// waits for hers. Whatever has carried this run so far is what he is ready for, so she shows him one thing and then does another. Vokh is with him in a Maul and Chy'ss in a
// Looter, each by their own rules, and a Raider comes when he calls. He has never seen Swarmers: they count as nothing that she does, and what they do gets through.

import { type Act, type C, foe, type FoeHooks, type SeenFoe } from "../../fight/types.ts";
import { habitOf, mostOf, NO_HABIT } from "../../fight/habit.ts";
import { MARKS, type Marks, strikes } from "./common.ts";

const readyFor = (f: SeenFoe): string => String(f.memo["ready"] ?? "");
/** What she has done most this turn, if it is not what he is ready for. */
const elsewhere = (c: C, f: SeenFoe): boolean => { const { what } = mostOf(habitOf(c.s.did)); return what !== "" && what !== readyFor(f); };
/** What stands over his ship and is nothing he does. */
const SIGNS: ReadonlySet<string> = new Set(["threw", "held", "kept", "past"]);
const sign = (t: string): Act => ({ t, always: true, sign: true });
const none = (): void => {};
const STORMED = strikes("his ship", "its", "it");

/** How do you surprise somebody who has seen everything you do? */
export const talok = foe({
  act: 3, hull: 1100, storms: "itself", pull: 20, wreck: 20, parts: [], calls: "As the turn ends, a Raider comes.", n: { hit: 15, blows: 2, every: 3, calls: 3, first: 2, twice: 2, most: 3, ...MARKS },
  text: "Talok is ready for what you did most last turn: throwing, holding ships, or guarding yourself. If you do something else most, his ship is hurt {twice:times} as much. Caught or not, he strikes {blows:word} bays, and after every {every:word} turns one more. Every {calls:nth} turn he calls a Raider, up to {most:word}. " + STORMED,
  // These, and those of the other two on Hard: one last ship and no longer two, and the expert wins about 55 to 60 of 100 (asked for so, counted 2026-12-26).
  // Held in front of a bay with a Lure Magnet on it, his ship took all of his own blows, and the strongest lost no blood to him from the first turn to the last: 27 of 30 won. More hull and more pieces only made that
  // longer. Past his own ship altogether he beat most who go by looks, for they cover one of his blows with it (29 of 100 won, before 60): so it still covers its bay, and nothing draws the others there (counted, 2026-12-27).
  hard: { even: 0.455,
    hull: 2300, aims: true, n: { hit: 33, every: 1, calls: 2 },
    text: "Talok is ready for what you did most last turn: throwing, holding ships, or guarding yourself. If you do something else most, his ship is hurt {twice:times} as much. Caught or not, he strikes {blows:word} bays, and each turn one more. Nothing draws his blows to another bay. Every {calls:nth} turn he calls a Raider, up to {most:word}. " + STORMED,
  },
  plan: (_f, turn, roll, n) => {
    // Held by Swarmers alone he never struck at all, and what he is ready for asked nothing (counted 2026-12-26): so his blows land, caught or not.
    // Whoever came late and strong had both his blows and their Swarmers on her from the first turn, and was dead by the fourth: so more of them come with the turns (counted 2026-12-26).
    const from = roll(5), blows = Array.from({ length: Math.min(5, n.blows + Math.floor((turn - 1) / n.every)) }, (_, i): Act => ({ t: "shot", rib: (from + 2 * i) % 5, n: n.hit, always: true }));
    return turn % n.calls === n.first % n.calls ? [{ t: "call", of: "picket", most: n.most, always: true }, ...blows] : blows;
  },
  // What he is ready for stands over his ship before she does anything, and beside it whether she has got past it.
  does: {
    threw: { text: "Ready for throwing: the first thing you throw at any of his ships is caught, and comes back next turn as a missile.", run: none },
    held: { text: "Ready for holding: your hands can catch his ships, but their squeeze does nothing. Swarmers still hurt.", run: none },
    kept: { text: "Ready for guarding: his blows go to bays where nothing stands.", run: none },
    past: { text: "You're doing something else: his ship is hurt {twice:times} as much.", run: none },
  },
  on: {
    enter: (c, f) => c.memo(f, "ready", mostOf(c.s.habit ?? NO_HABIT).what || "held"),
    // What he caught flies back; it is his now, and gone from us.
    turn: (c, f) => {
      if (f.has.length === 0) return;
      const back = f.has.map((x): Act => ({ t: "lob", rib: c.roll(5), n: x.n, always: true })); const ids = f.has.map((x) => x.id);
      c.drops(f); for (const id of ids) { const x = c.thing(id); if (x !== undefined) c.remove(x); }
      c.setActs(f, [...f.acts, ...back]);
    },
    look: (c, f) => {
      const own = f.acts.filter((a) => !SIGNS.has(a.t)), shots = own.flatMap((a) => (a.t === "shot" ? [a.rib ?? 0] : []));
      if (f.memo["at"] !== c.s.turn) { c.memo(f, "at", c.s.turn); c.memo(f, "ribs", JSON.stringify(shots)); }
      const meant = JSON.parse(String(f.memo["ribs"])) as readonly number[], taken: number[] = [];
      const goes = readyFor(f) !== "kept" ? shots : meant.map((r) => { const at = [0, 1, 2, 3, 4].map((i) => (r + i) % 5).find((q) => c.front(q) === undefined && !taken.includes(q)) ?? r; taken.push(at); return at; });
      let nth = 0;
      const acts: Act[] = [sign(readyFor(f)), ...(elsewhere(c, f) ? [sign("past")] : []), ...own.map((a) => (a.t === "shot" ? { ...a, rib: goes[nth++] ?? a.rib ?? 0 } : a))];
      if (JSON.stringify(acts) !== JSON.stringify(f.acts)) c.setActs(f, acts);
    },
    thrownAt: (c, f, _n, t) => { if (readyFor(f) !== "threw" || f.memo["caught"] === c.s.turn || c.thing(t.id) === undefined) return undefined; c.memo(f, "caught", c.s.turn); return "keeps"; },
    unhurt: (_c, f) => readyFor(f) === "held",
    hurts: (c, f, n, x) => (elsewhere(c, f) ? x * n.twice : x),
    // At half his hull he says one thing, once.
    hurt: (c, f) => { if (f.memo["said"] === undefined && f.hull > 0 && f.hull * 2 <= f.max) c.memo(f, "said", c.s.turn); },
    night: (c, f) => { const { what } = mostOf(habitOf(c.s.did)); if (what !== "") c.memo(f, "ready", what); },
  } satisfies FoeHooks<{ hit: number; blows: number; every: number; calls: number; first: number; twice: number; most: number } & Marks>,
});
