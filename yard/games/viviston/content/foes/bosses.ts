// One at the end of each act (story/ships.ts, BOSSES), and whoever they send.

import { type Act, type C, foe, type SeenFoe } from "../../fight/types.ts";
import { CARRIES } from "../parts/found.ts";
import { graze, GRAZES } from "./common.ts";

const asked = (c: C): number => c.s.did.filter((d) => d.verb === "grab" || d.verb === "pass" || d.verb === "throw").length;

/** What do you ask for first, when the first thing comes late? */
export const usualChannels = foe({
  act: 1, hull: 50, pull: 11, wreck: 16, parts: CARRIES.usualChannels, frees: "bernadette", calls: "The next in the queue steps up.", n: { opens: 3, first: 6, big: 9, small: 2, clerks: 2, one: 1, both: 2, half: 2 },
  text: "Can't be caught before the {opens:nth} turn. Until it is, the first thing we take, pass or throw each turn happens next turn; once it's half gone, the first {both:word}. Caught or not, a Clerk comes every second turn, up to {clerks:word}.",
  plan: (_f, turn, roll, n) => {
    const shot = (x: number): Act => ({ t: "shot", rib: roll(5), n: x });
    if (turn === 1) return [shot(n.first)];
    // Somebody comes every second turn, so that it can't all be held still for two together.
    if (turn % 2 === 0) return [{ t: "call", of: "clerk", most: n.clerks, always: true }, shot(n.small)];
    return turn % 4 === 3 ? [shot(n.big)] : [shot(n.small), shot(n.small)];
  },
  on: {
    // It shows what it does before a good hand can end it.
    pull: (c, _f, n, p) => (c.s.turn < n.opens ? 99 : p),
    caught: (c, _f, n, yes) => yes && c.s.turn >= n.opens,
    // What was put off last turn has been done by now, and is not this turn's.
    turn: (c, f) => c.memo(f, "late", asked(c)),
    putsOff: (c, f, n) => !c.caught(f) && asked(c) - Number(f.memo["late"] ?? 0) < (f.hull * n.half <= f.max ? n.both : n.one),
  },
});

/** Somebody else who was in the queue. */
export const clerk = foe({
  act: 0, hull: 7, pull: 3, wreck: 4, parts: ["letterbox", "frontDoor"], n: { hit: 3 },
  text: "Comes to see what's keeping us.",
  plan: (_f, _turn, roll, n) => [{ t: "shot", rib: roll(5), n: n.hit }],
});

/** How many hands do you put on the rope, with holes in you? */
export const properDistance = foe({
  act: 2, hull: 78, pull: 16, wreck: 18, parts: CARRIES.properDistance, frees: "obuya", calls: "A Porter is on its way.", n: { first: 8, big: 18, small: 8, half: 2, porters: 2 },
  text: "Out of reach until its cable is hauled in. Once it's half gone it backs off, and there's another cable. Caught or not, a Porter comes every second turn, up to {porters:word}.",
  plan: (_f, turn, roll, n) => {
    const shot = (x: number): Act => ({ t: "shot", rib: roll(5), n: x });
    if (turn === 1) return [shot(n.first)];
    if (turn % 2 === 0) return [{ t: "call", of: "porter", most: n.porters, always: true }, shot(n.small)];
    return turn % 4 === 3 ? [shot(n.big)] : [shot(n.small), shot(n.small)];
  },
  on: {
    canGrab: (c, f, _n, g) => (g.id === f.id && c.s.foes.some((x) => x.kind === "cable") ? false : undefined),
    canHit: (c, f, _n, g) => (g.id === f.id && c.s.foes.some((x) => x.kind === "cable") ? false : undefined),
    hurt: (c, f, n) => {
      if (f.hull <= 0 || f.memo["cut"] === 1 || f.hull * n.half > f.max) return;
      c.memo(f, "cut", 1);
      c.loose(f);
      c.enter("cable");
    },
    owes: (_c, f) => (f.memo["cut"] === 1 ? [] : ["cable"]),
  },
});
/** Each hand on it hauls in one length: its hull is how many are left. */
export const cable = foe({
  act: 0, hull: 6, pull: 99, wreck: 4, parts: CARRIES.properDistance, n: { haul: 1 }, meek: true, bars: 1,
  text: "Each hand on it hauls in {haul} length a turn.",
  plan: (): readonly Act[] => [{ t: "none" }],
  on: { caught: () => false, squeezed: (_c, _f, n) => n.haul, hurts: (_c, _f, _n, x, by) => (by === "hands" ? x : 0) },
});
/** Somebody to ask us to stand back. */
export const porter = foe({
  act: 0, hull: 12, pull: 4, wreck: 5, parts: ["dogLead", "coldHands"], n: { hit: 4 },
  text: "Would like us to stand back.",
  plan: (_f, _turn, roll, n) => [{ t: "shot", rib: roll(5), n: n.hit }],
});

const windows = (c: C): readonly SeenFoe[] => c.s.foes.filter((x) => x.kind === "station").sort((p, q) => p.slot - q.slot);
/** Where the light goes from here: the next along with no hand on it, `k` of them, round to the first. */
function along(c: C, from: number, k: number): readonly SeenFoe[] {
  const all = windows(c);
  return [...all.filter((x) => x.slot > from), ...all.filter((x) => x.slot <= from)].filter((x) => c.holders(x.id).length === 0).slice(0, k);
}
/** Which gun do you hold? The light is where the next shot comes from; a window with a hand on it is gone past. */
export const everythingInItsPlace = foe({
  act: 3, hull: 230, pull: 99, wreck: 20, parts: [], calls: "Another window is opened.", n: { half: 2, lit: 1, both: 2, most: 5, graze: 2 },
  text: "The lit window fires, and the light moves along, past any with a hand on it. Once it's half gone, {both:word} are lit. Scrapes us for {graze} a turn.",
  plan: (_f, turn, _roll, n) => [...(turn % 2 === 0 ? [{ t: "call", of: "station", most: n.most, always: true }] : []), graze(n.graze)],
  does: GRAZES,
  on: {
    // It's as long as she is.
    caught: () => false,
    turn: (c, f, n) => {
      const k = f.hull * n.half <= f.max ? n.both : n.lit;
      const lit = along(c, Number(f.memo["at"] ?? -1), k);
      c.memo(f, "lit", lit.map((x) => x.id).join());
      const last = lit.at(-1);
      if (last) c.memo(f, "at", last.slot);
      for (const x of windows(c)) if (!lit.includes(x)) c.setActs(x, [{ t: "none" }]);
    },
    // Where it goes next is shown, and changes as hands come and go.
    look: (c, f, n) => {
      const lit = String(f.memo["lit"] ?? "").split(",");
      const next = along(c, Number(f.memo["at"] ?? -1), f.hull * n.half <= f.max ? n.both : n.lit);
      for (const x of windows(c)) {
        if (lit.includes(x.id)) continue;
        const t = next.includes(x) ? "load" : "none";
        if (x.acts[0]?.t !== t) c.setActs(x, [t === "load" ? { t, in: 1 } : { t }]);
      }
    },
  },
});
/** One of ninety. */
export const station = foe({
  act: 0, hull: 24, pull: 9, wreck: 6, parts: [], n: { hit: 11 }, meek: true,
  text: "Fires when it's lit.",
  plan: (_f, _turn, roll, n) => [{ t: "shot", rib: roll(5), n: n.hit }],
});
