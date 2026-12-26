// One at the end of each act (story/ships.ts, BOSSES), and whoever they send.

import { type Act, type C, foe, type FoeHooks, type SeenFoe } from "../../fight/types.ts";
import { CARRIES } from "../parts/found.ts";
import { names, row } from "./common.ts";

const asked = (c: C): number => c.s.did.filter((d) => d.verb === "grab" || d.verb === "pass" || d.verb === "throw").length;

/** What do you ask for first, when the first thing comes late? There was always one act that could wait, a hand on the ship itself: it is two of them now (asked for so by the lead, 2026-12-23). Held, it was a shield and broke without a word, so half gone it tears itself out of our hands, once, and comes down with all it has (a player's report, 2026-12-23). */
export const usualChannels = foe({
  act: 1, hull: 50, pull: 11, wreck: 16, parts: CARRIES.usualChannels, frees: "esperanza", calls: "As the turn ends, a Runner comes out.", n: { opens: 3, first: 7, big: 8.5, small: 2, clerks: 2, late: 2, half: 2, ram: 18 },
  text: "Can't be caught before the {opens:nth} turn. Until it is, your first {late:word} grabs or throws a turn happen next turn. Once it's half gone, it tears loose, and rams you the turn after. Caught or not, a Runner comes every other turn, up to {clerks:word}.",
  plan: (f, turn, roll, n) => {
    const shot = (x: number): Act => ({ t: "shot", rib: roll(5), n: x });
    if (turn === 1) return [shot(n.first)];
    // Its rake cuts; torn loose it comes with all its weight, and that is a hammer (asked for so, 2026-12-23).
    const rams = f.memo["torn"] === turn - 1, whole = (): Act => ({ ...shot(n.ram), blunt: true });
    // Somebody comes every other turn, so that it can't all be held still for two together.
    if (turn % 2 === 0) return [{ t: "call", of: "clerk", most: n.clerks, always: true }, rams ? whole() : shot(n.small)];
    if (rams) return [whole()];
    return turn % 4 === 3 ? [shot(n.big)] : [shot(n.small), shot(n.small)];
  },
  on: {
    // It shows what it does before a good hand can end it.
    pull: (c, _f, n, p) => (c.s.turn < n.opens ? 99 : p),
    caught: (c, _f, n, yes) => yes && c.s.turn >= n.opens,
    // What was put off last turn has been done by now, and is not this turn's.
    turn: (c, f) => c.memo(f, "late", asked(c)),
    hurt: (c, f, n) => {
      if (f.hull <= 0 || f.memo["torn"] !== undefined || f.hull * n.half > f.max) return;
      c.memo(f, "torn", c.s.turn);
      c.loose(f);
    },
    putsOff: (c, f, n) => !c.caught(f) && asked(c) - Number(f.memo["late"] ?? 0) < n.late,
  },
  hard: { n: { big: 11, ram: 24 } },
});

/** Whoever is sent out to whatever touched it. */
export const clerk = foe({
  act: 0, hull: 7, pull: 3, wreck: 4, parts: CARRIES.clerk, n: { hit: 3 },
  // What it does, and nothing else: asked for so, 2026-12-23. It never went for what had touched the Harrow.
  text: "Strikes every turn.",
  plan: (_f, _turn, roll, n) => [{ t: "shot", rib: roll(5), n: n.hit }],
});

type Lances = { readonly first: number; readonly big: number; readonly small: number; readonly bays: number; readonly porters: number };
/** What it does with nothing between them: a Lapwing every other turn, and its lances. */
function lances(turn: number, roll: (k: number) => number, n: Lances): Act[] {
  const shot = (x: number): Act => ({ t: "shot", rib: roll(5), n: x });
  if (turn === 1) return [shot(n.first)];
  if (turn % 2 === 0) return [sends(n), ...row(roll, 2, n.small)];
  return turn % 4 === 3 ? [shot(n.big)] : row(roll, n.bays, n.small);
}
const sends = (n: Lances): Act => ({ t: "call", of: "porter", most: n.porters, always: true });
/**
 * How many hands do you put on the rope, with holes in you? On Hard it strikes three bays as a rope comes out, and her whole side for as long as it stays out after that: the rope takes as many hands of everybody, and so
 * it asks who knows the game as much as who goes by looks. More tethers, or a hull that goes a piece a turn, only made the fight longer, and cost who goes by looks alone. What
 * it does once it is in is less there, for the same reason (counted, asked for so, 2026-12-24). Her whole side at once, before a hand was on the rope, was a question nobody
 * could answer in time (counted, asked for so, 2026-12-25).
 */
export const properDistance = foe({
  act: 2, hull: 80, pull: 19, wreck: 18, parts: CARRIES.properDistance, frees: "obuya", calls: "A Lapwing is on its way.", n: { first: 9.5, big: 19, small: 4.5, bays: 3, cables: 1, porters: 2, taut: 3 },
  text: "Out of reach until its tether is hauled in. When half of its hull is gone it backs off once, and there's another tether. Caught or not, a Lapwing comes every other turn, up to {porters:word}.",
  plan: (_f, turn, roll, n) => lances(turn, roll, n),
  hard: {
    hull: 96, pull: 24, n: { first: 11, big: 11, small: 5.5, bays: 2, porters: 1 },
    text: "Out of reach until its tether is hauled in. Until then it strikes {taut:word} bays the first turn, and every bay after. When half of its hull is gone it backs off once, and there's another tether. Caught or not, a Lapwing comes every other turn, never more than {porters:word} at a time.",
    // As the fight begins the tether is not there yet: it comes in after the ship.
    plan: (f, turn, roll, n, c) => (turn > 1 && !c.s.foes.some((x) => x.kind === "cable") ? lances(turn, roll, n) : [...(turn % 2 === 0 ? [sends(n)] : []), ...row(roll, turn === 1 || turn === f.memo["rope"] ? n.taut : 5, n.small)]),
  },
  on: {
    canGrab: (c, f, _n, g) => (g.id === f.id && c.s.foes.some((x) => x.kind === "cable") ? false : undefined),
    canHit: (c, f, _n, g) => (g.id === f.id && c.s.foes.some((x) => x.kind === "cable") ? false : undefined),
    hurt: (c, f, n) => {
      const cut = Number(f.memo["cut"] ?? 0);
      if (f.hull <= 0 || cut >= n.cables || f.hull * (n.cables + 1) > f.max * (n.cables - cut)) return;
      c.memo(f, "cut", cut + 1);
      c.memo(f, "rope", c.s.turn + 1);
      c.loose(f);
      c.enter("cable");
    },
    owes: (_c, f, n) => Array.from({ length: n.cables - Number(f.memo["cut"] ?? 0) }, () => "cable"),
  },
});
/** Each hand on it hauls in one length: its hull is how many are left. */
export const cable = foe({
  act: 0, hull: 6, pull: 99, wreck: 4, parts: CARRIES.cable, n: { haul: 1 }, meek: true, counted: true, bars: 1,
  text: "Each hand on it hauls in {haul} length a turn.",
  // Five lengths there, and eight on Regular: five hands haul it in in one turn, and who covers her bays first is struck twice.
  hard: { hull: 4 },
  plan: (): readonly Act[] => [{ t: "none" }],
  // A blow or a throw would do nothing at all, and cost the hand (2026-12-22): it is not to be had.
  on: { canHit: (_c, f, _n, g) => (g.id === f.id ? false : undefined), caught: () => false, squeezed: (_c, _f, n) => n.haul, hurts: (_c, _f, _n, x, by) => (by === "hands" ? x : 0) },
});
/** Whoever is sent out to keep us off. */
export const porter = foe({
  act: 0, blunt: true, hull: 13, pull: 6, wreck: 5, parts: CARRIES.porter, n: { hit: 4.5 },
  text: "Strikes every turn.",
  plan: (_f, _turn, roll, n) => [{ t: "shot", rib: roll(5), n: n.hit }],
});

const windows = (c: C): readonly SeenFoe[] => c.s.foes.filter((x) => x.kind === "station").sort((p, q) => p.slot - q.slot);
/** Whether somebody of hers is on it and keeps it shut: a hand, or as many Swarmers as hold it (asked for so, 2026-12-26). */
const kept = (c: C, x: { readonly id: string }): boolean => { const f = c.foe(x.id); return c.holders(x.id).length > 0 || (f !== undefined && c.swarmOn(x.id) > 0 && c.caught(f)); };
/** Where he goes from here: the next along with nobody on it, `k` of them, round to the first. */
function along<W extends { readonly id: string; readonly slot: number }>(c: C, all: readonly W[], from: number, k: number): readonly W[] {
  return [...all.filter((x) => x.slot > from), ...all.filter((x) => x.slot <= from)].filter((x) => !kept(c, x)).slice(0, k);
}
/** The shutters as the next turn finds them, with those that are brought round as this turn ends. One of them may open in place of another that was to (found 2026-12-22). */
function soon(c: C, f: SeenFoe, most: number): readonly { readonly id: string; readonly slot: number }[] {
  const all = windows(c), comes = f.still > 0 ? 0 : Math.min(most - all.length, f.acts.filter((a) => a.t === "call").length);
  if (comes <= 0) return all;
  const free = Array.from({ length: c.s.foes.length + comes }, (_, slot) => slot).filter((slot) => !c.s.foes.some((x) => x.slot === slot));
  return [...all, ...free.slice(0, comes).map((slot, i) => ({ id: `opens${i}`, slot }))].sort((p, q) => p.slot - q.slot);
}
const round = (n: { readonly most: number }): Act => ({ t: "call", of: "station", most: n.most, always: true });
/** A broken shutter is not a solved one: as many as are missing come round as the turn ends, and that is shown as soon as one is broken (counted, asked for so, 2026-12-25; on Regular too since 2026-12-26). */
function fills(c: C, f: SeenFoe, n: { readonly most: number }): void {
  const missing = Math.max(0, n.most - windows(c).length);
  if (f.acts.filter((a) => a.t === "call").length !== missing) c.setActs(f, [...Array.from({ length: missing }, () => round(n)), ...f.acts.filter((a) => a.t !== "call")]);
}
type Wall = { readonly lit: number; readonly per: number; readonly every: number; readonly most: number; readonly shuts: number; readonly turns: number };
/** So many shutters are open in a turn: the more of the city is lit, and the longer it takes. He was at two of them from the first turn to the last, and after the third nothing new happened (2026-12-26). Counted: who comes with 25 lights and few parts wins as often as who comes with 12, and who comes with none and a strong ship hardly less. */
const opens = (n: Wall, turn: number, lights: number): number => Math.min(n.most, n.lit + Math.floor((turn - 1) / n.every) + Math.floor(Math.max(0, lights) / n.per));
/**
 * Which shutter do you hold? Where one is open the next blow comes from, and every open one puts out the city's lights; he goes past one that is held, and opens another for one that is
 * broken. There are more of them the more of the city is lit and the longer it takes, so one sees the end coming: the wall is down by then, or the city is lit, or he is at all of them.
 */
export const everythingInItsPlace = foe({
  act: 3, hull: 155, pieces: 4, pull: 99, wreck: 20, /* It is its open shutters that fire on the city. */ shades: 0, parts: [], calls: "As the turn ends, another shutter comes round.", n: { lit: 1, per: 10, every: 3, most: 5, shuts: 1, turns: 1, pieces: 4 },
  // Nothing shoves it: content/people.ts, norm. The mirrors hurt it every turn, and every hand on it squeezed again for that (asked for so by the lead, 2026-12-23).
  text: "The open shutters strike: {lit:word}, one more for every {per:word} lights of the city, and one more every {every:nth} turn. Then the next ones open, but never one that is held shut. For each one you break, another comes as the turn ends. Its hull is {pieces:word} pieces, and a turn breaks one at most. As the turn ends, it shuts in the strongest hand on it: for a turn it stays there and does nothing. Nothing shoves it.",
  hard: {
    n: { shuts: 2, turns: 2 },
    // These words (asked for so, 2026-12-24); what it shuts in, that a broken one strikes and that there are always so many, 2026-12-25.
    text: "The open shutters strike, even if you break them: {lit:word}, one more for every {per:word} lights of the city, and one more every {every:nth} turn. Then the next ones open, but never one that is held shut. For each one you break, another comes as the turn ends. Its hull is {pieces:word} pieces, and a turn breaks one at most. As the turn ends, it shuts in the {shuts:word} strongest hands on it: for {turns:word} turns they stay there and do nothing. Nothing shoves it.",
  },
  // Which of your best hands do you leave on it? Its wall loses one block a turn, whatever is on it (asked for so, 2026-12-25).
  plan: (_f, _turn, _roll, n): readonly Act[] => Array.from({ length: n.shuts }, (): Act => ({ t: "shutsIn", always: true })),
  does: { shutsIn: { text: "Shuts in the strongest hands on it.", run: (c, f, n, act) => { const a = c.hand(act.id ?? null); if (a?.on === f.id && a.stuck === null) { c.stick(a, f); c.out(a, n.turns + 1); } } } },
  on: {
    // Forty kilometres of it: nothing holds that.
    caught: () => false,
    turn: (c, f, n) => {
      const lit = along(c, windows(c), Number(f.memo["at"] ?? -1), Number(f.memo["next"] ?? opens(n, c.s.turn, c.s.lights))), last = lit.at(-1);
      // It is settled a turn before, so that what is shown to open next does.
      c.memo(f, "next", opens(n, c.s.turn + 1, c.s.lights));
      c.memo(f, "lit", lit.map((x) => x.id).join());
      if (last) c.memo(f, "at", last.slot);
      for (const x of windows(c)) if (!lit.includes(x)) c.setActs(x, [{ t: "none" }]);
    },
    look: (c, f, n) => {
      fills(c, f, n);
      // Where he goes next is shown, and changes as hands come and go.
      const lit = String(f.memo["lit"] ?? "").split(","), next = along(c, soon(c, f, n.most), Number(f.memo["at"] ?? -1), Number(f.memo["next"] ?? n.lit)).map((x) => x.id);
      c.memo(f, "soon", next.join());
      for (const x of windows(c)) {
        if (lit.includes(x.id)) continue;
        const t = next.includes(x.id) ? "load" : "none";
        if (x.acts[0]?.t !== t) c.setActs(x, [t === "load" ? { t, in: 1 } : { t }]);
      }
      // One that was made to let go is no longer in it; and what is marked is what is shut in.
      for (const a of c.s.arms) if (a.stuck === f.id && a.on !== f.id) c.stick(a, null);
      names(c, f, "shutsIn", c.holders(f.id).filter((a) => a.stuck === null && a.out <= 0).sort((a, b) => b.grip - a.grip), true);
    },
    // Whoever is free again next turn holds it still.
    night: (c, f) => { for (const a of c.s.arms) if (a.stuck === f.id && a.out <= 1) c.stick(a, null); },
  },
});
const HELD = {
  // Counted before the hands tire, as the Capstan's chain does it.
  after: (c, f) => c.memo(f, "held", kept(c, f) ? Number(f.memo["held"] ?? 0) + 1 : 0),
  pull: (_c, f, n, p) => p * n.times ** Number(f.memo["held"] ?? 0),
} satisfies FoeHooks<{ hit: number; times: number }>;
/** One of ninety. */
export const station = foe({
  act: 0, blunt: true, hull: 28, pull: 12, wreck: 6, shades: (f) => (f.acts.some((a) => a.t === "shot") ? 1 : 0), parts: [], n: { hit: 9, times: 1 }, meek: true,
  // A player asked on the last day whether the shutters have to go too (2026-12-22).
  text: "Strikes when it's open. A hand or Swarmers on a shut one hold it shut. You don't have to break it.",
  // One held for good was a shutter less for the price of one hand: which of them does she let go of (asked for so, 2026-12-24)?
  hard: {
    n: { hit: 12, times: 2 },
    // These words (asked for so, 2026-12-24); that it strikes even if it is broken, 2026-12-25.
    text: "Strikes when it's open, even if you break it. A hand or Swarmers keep a shut one shut, but it pulls {times:times} as hard each turn. You don't have to break it.",
    plan: (_f, _turn, roll, n) => [{ t: "shot", rib: roll(5), n: n.hit, counts: true, sure: true }],
    // Whoever broke them all was never struck at all. The blow is the wall's from then on, and stays where it was shown (asked for so, 2026-12-25).
    on: { ...HELD, broke: (c, f) => {
      const wall = c.s.foes.find((x) => x.kind === "everythingInItsPlace"), blows = f.acts.filter((a) => a.sure === true);
      if (wall && blows.length > 0) c.setActs(wall, [...wall.acts, ...blows.map((a): Act => ({ ...a, blunt: true, always: true, counts: true }))]);
    } },
  },
  // Its number is the same however dark the city is: the more of it is lit, the more of them are open.
  plan: (_f, _turn, roll, n) => [{ t: "shot", rib: roll(5), n: n.hit, counts: true }],
  on: HELD,
});
