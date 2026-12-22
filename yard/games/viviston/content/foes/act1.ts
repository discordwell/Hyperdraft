// The Lanes: pickets, privateers and people who sell things. Who they are is in story/ships.ts.

import { type Act, type C, foe, type Hand, type SeenFoe, type SeenThing } from "../../fight/types.ts";
import { CARRIES } from "../parts/found.ts";

/** What it takes if there is something to take, and otherwise the shot it had planned. Told again after every act of hers. */
function takesOrFires(c: C, f: SeenFoe, prey: SeenThing | undefined): void {
  const a = f.acts[0];
  if (a?.t !== "shot" && a?.t !== "seize") return;
  if (prey && a.id !== prey.id) {
    if (a.t === "shot") {
      c.memo(f, "rib", a.rib ?? 0);
      c.memo(f, "n", a.n ?? 0);
    }
    c.setActs(f, [{ t: "seize", id: prey.id }]);
  } else if (!prey && a.t === "seize") c.setActs(f, [{ t: "shot", rib: Number(f.memo["rib"]), n: Number(f.memo["n"]) }]);
}

/** Is a hand free on the turn it matters? */
export const picket = foe({
  act: 1, hull: 32, pull: 7, wreck: 6, parts: CARRIES.picket, n: { hit: 16, every: 2 },
  text: "Fires {hit} every other turn.",
  plan: (f, turn, roll, n) => {
    const wait = turn === 1 ? n.every - (f.slot % n.every) : (turn + f.slot) % n.every;
    return [wait === 0 ? { t: "shot", rib: roll(5), n: n.hit } : { t: "load", n: n.hit, in: wait }];
  },
});

/** What can't be held? */
export const greaser = foe({
  act: 1, hull: 24, pull: 99, wreck: 5, parts: CARRIES.greaser, n: { first: 5, hit: 7, share: 2 },
  text: "Slides out of every hand. Squeezing does half. Hit it.",
  plan: (_f, turn, roll, n) => [{ t: "shot", rib: roll(5), n: turn === 1 ? n.first : n.hit }],
  on: {
    caught: () => false,
    squeezed: (_c, _f, n, x) => Math.ceil(x / n.share),
    after: (c, f) => c.loose(f),
  },
});

/** What takes a thing out of your hand? */
export const bailiff = foe({
  act: 1, hull: 30, pull: 7, wreck: 5, parts: CARRIES.bailiff, n: { hit: 9 },
  text: "Takes the thing we've held longest, and leaves with it a turn later.",
  plan: (f, _turn, roll, n) => [f.has.length > 0 ? { t: "leave" } : { t: "shot", rib: roll(5), n: n.hit }],
  on: {
    look: (c, f) => {
      let prey: SeenThing | undefined;
      for (const a of c.s.arms) for (const id of c.held(a)) {
        const x = c.thing(id);
        if (x && (!prey || x.held > prey.held)) prey = x;
      }
      takesOrFires(c, f, prey);
    },
  },
});

const hidden = (c: C, f: SeenFoe): boolean => {
  let big: SeenFoe | undefined;
  for (const g of c.s.foes) if (g.kind !== "tagalong" && g.hull > (big?.hull ?? 0)) big = g;
  return big !== undefined && !c.caught(big) && f.kind === "tagalong";
};

/** What hides behind another? */
export const tagalong = foe({
  act: 1, hull: 20, pull: 5, wreck: 4, parts: CARRIES.tagalong, n: { first: 4, hit: 7 },
  text: "Out of reach behind the biggest ship until that one is caught.",
  plan: (_f, turn, roll, n) => [{ t: "shot", rib: roll(5), n: turn === 1 ? n.first : n.hit }],
  on: {
    canGrab: (c, f, _n, g) => (g.id === f.id && hidden(c, f) ? false : undefined),
    canHit: (c, f, _n, g) => (g.id === f.id && hidden(c, f) ? false : undefined),
  },
});

/** What isn't worth killing? */
export const bumboat = foe({
  act: 1, hull: 16, pull: 3, wreck: 4, parts: CARRIES.bumboat, n: {}, meek: true,
  text: "Keeps whatever we throw at anybody else, until it's caught.",
  plan: (): readonly Act[] => [{ t: "none" }],
  on: { thrownAt: (c, f, _n, t) => (t.to !== f.id && c.thing(t.id) && !c.caught(f) ? "keeps" : undefined) },
});

/** Which wreck do you want enough to hold now? */
export const wrecker = foe({
  act: 1, hull: 36, pull: 8, wreck: 7, parts: CARRIES.wrecker, n: { first: 6, hit: 8, more: 4 },
  text: "Takes a loose wreck instead of firing. Each one makes its shot {more} larger.",
  plan: (f, turn, roll, n) => [{ t: "shot", rib: roll(5), n: (turn === 1 ? n.first : n.hit) + n.more * f.has.length }],
  on: {
    look: (c, f) => {
      let prey: SeenThing | undefined;
      for (const x of c.adrift()) if (x.kind === "wreck" && x.n > (prey?.n ?? 0)) prey = x;
      takesOrFires(c, f, prey);
    },
  },
});

/** Is one hand worth another? */
export const limpet = foe({
  act: 1, hull: 16, pull: 5, wreck: 4, parts: CARRIES.limpet, n: {},
  text: "Sticks to our strongest hand until other hands catch it.",
  plan: (f, _turn, _roll, _n, c) => [c.s.arms.some((a) => a.stuck === f.id) ? { t: "none" } : { t: "stick" }],
  on: {
    look: (c, f) => {
      if (c.caught(f)) for (const a of c.s.arms) if (a.stuck === f.id) c.stick(a, null);
      const act = f.acts[0];
      if (act?.t !== "stick" || c.s.arms.some((a) => a.id === act.id && a.stuck === null)) return;
      const meant = (id: string): boolean => c.s.foes.some((g) => g.id !== f.id && g.acts[0]?.t === "stick" && g.acts[0].id === id);
      let best: Hand | undefined;
      for (const a of c.s.arms) if (a.stuck === null && !meant(a.id) && a.grip > (best?.grip ?? 0)) best = a;
      if (best) c.setActs(f, [{ t: "stick", id: best.id }]);
    },
    // It has the hand, and what was in it falls.
    night: (c, f) => { for (const a of [...c.s.arms]) if (a.stuck === f.id && a.on !== null) c.letGo(a); },
  },
});

/** How long do you hold a thing that hurts to hold? */
export const fireship = foe({
  act: 1, hull: 24, pull: 5, wreck: 6, parts: CARRIES.fireship, n: { fuse: 3, first: 14, more: 8, tires: 2 }, light: true,
  text: "Goes off after {fuse:word} turns, {more} harder each turn. Tires hands by {tires}. Can be thrown at once.",
  plan: (_f, _turn, roll, n) => [{ t: "blast", rib: roll(5), n: n.first, in: n.fuse - 1, always: true }],
  on: {
    weight: (_c, f, _n, w) => f.acts[0]?.n ?? w,
    tire: (_c, _f, n) => n.tires,
    threw: (c, f, _n, t) => { if (t.id === f.id) c.hurt(f, f.hull, f.id); },
    night: (c, f, n) => { const a = f.acts[0]; if (a?.t === "blast") c.setActs(f, [{ ...a, n: (a.n ?? 0) + n.more }]); },
  },
});
