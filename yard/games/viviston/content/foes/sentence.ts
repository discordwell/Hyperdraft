// Sentence, a ship with a prisoner in act 3: it falls on her twice in the whole fight, each time as hard as it is whole (asked for so, 2026-12-24). It was one of the last
// ships until the owner found it "a decent puzzle encounter but disappointing for a final boss" (2026-12-26): since then it is smaller, falls sooner and pays.

import { type Act, type C, foe, type Foe, type SeenFoe } from "../../fight/types.ts";
import { CARRIES } from "../parts/found.ts";

const BAYS = [0, 1, 2, 3, 4] as const, SHARE = 5;
/** What falls on each bay: a fifth of the hull it has, shared out, and what is over in the middle. */
const onBay = (f: SeenFoe, rib: number): number => { const all = Math.ceil(f.hull / SHARE); return Math.max(0, Math.floor(all / BAYS.length) + ([2, 1, 3, 0, 4].indexOf(rib) < all % BAYS.length ? 1 : 0) - f.weak); };

/** Its blow is a part of its hull, whatever takes that: also as the turn ends in which it falls. While it falls nothing changes it. */
const shares = (c: C, f: Foe): void => { if (f.memo["falls"] !== 1 && f.acts.some((a) => a.t === "shot" && a.n !== onBay(f, a.rib ?? 0))) c.setActs(f, f.acts.map((a) => (a.t === "shot" ? { ...a, n: onBay(f, a.rib ?? 0) } : a))); };

/**
 * How far do you get in the turns nobody disturbs, and how many hands do you keep back to guard? Its hull makes its blow, so whatever takes hull off it makes
 * the blow smaller at once, and both can be read from the first turn on. The first fall is there so that nobody waits seven turns for one blow: with all that
 * is left of it, once, on the eighth, it cost most decks nothing and ended the rest (counted 2026-12-24). The blocks it is built of come loose as it goes
 * down, drift for two turns as every wreck does, and want a hand that would else be squeezing. Nobody has to break it: with the second fall it breaks on her.
 */
export const sentence = foe({
  act: 3, tells: true, blunt: true, hull: 300, pull: 99, wreck: 14, parts: CARRIES.sentence, frees: "warden", n: { falls: 2, once: 3, after: 3, share: SHARE, blocks: 12, block: 16 },
  text: "It falls on you {falls:times}: on the {once:nth} turn, and {after:word} turns after that, each time with a {share:nth} of the hull it has left. The second time it breaks. As its hull goes down, blocks come loose that you can throw back.",
  // Who knows the game broke it before it had fallen once, and never met what it asks (counted 2026-12-24; asked for so).
  // Two blocks to a piece, and as much stone in all as on Regular.
  hard: {
    hull: 384, pieces: 4, n: { blocks: 12, block: 20 },
    // These words (asked for so, 2026-12-24).
    text: "It falls on you on the {once:nth} turn, and again {after:word} turns later, each time with a {share:nth} of the hull it has left. The second fall breaks it. Until then a turn breaks at most one of the {pieces:word} pieces of its hull. Blocks come loose that you can throw back.",
  },
  plan: (f, turn, _roll, n): readonly Act[] => {
    // The second counts from the first: put off, that one came two turns before it, and that ended whoever had put it off (counted 2026-12-24).
    const fell = Number(f.memo["fell"] ?? 0), second = fell > 0, wait = Math.max(0, (second ? fell + n.after : n.once) - turn), due = wait > 0 ? { in: wait } : {};
    return [{ t: "falls", ...due }, ...BAYS.map((rib): Act => ({ t: "shot", rib, n: onBay(f, rib), counts: true, ...due })), { t: second ? "ends" : "rises", ...due }];
  },
  does: {
    // Said before the five blows, which are one: the page lets it fall with this.
    falls: { text: "", run: (c, f) => { c.memo(f, "falls", 1); c.memo(f, "bled", c.bleeding()); } },
    // It draws itself up again. Hands that are on it stay there.
    rises: { text: "", run: (c, f) => { c.memo(f, "falls", 0); c.memo(f, "fell", c.s.turn); } },
    // The fight ends with it, and every wound with the fight: what this fall has opened under a Soft Hull bleeds once all the same, or its last blow would cost nothing (2026-12-24).
    ends: { text: "", run: (c, f) => { c.lose(c.bleeding() - Number(f.memo["bled"] ?? 0)); c.breakFoe(f, f.id); } },
  },
  on: {
    // Nothing holds that.
    caught: () => false,
    look: shares,
    hurt: (c, f, n) => {
      if (f.hull <= 0) return;
      shares(c, f);
      const was = Number(f.memo["loose"] ?? 0), loose = Math.floor(((f.max - f.hull) * n.blocks) / f.max);
      if (loose <= was) return;
      c.memo(f, "loose", loose);
      // A piece of the last ship is nothing she brings home.
      for (let i = was; i < loose; i++) c.pays(c.wreck(f.kind, n.block), 0);
    },
  },
});
