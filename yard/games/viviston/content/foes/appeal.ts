// Appeal, one of the three last ships: every case is heard again (asked for so, 2026-12-23). The three ships that cost her the most blood in this run stand in it, the
// worst one last (rules/reckon.ts, `comesBack`). They came one a turn, whatever she did, and by the third turn all of them were a pile that no two hands told apart ("the
// implementation just feels off", the owner, 2026-12-26). Now a case is heard at a time: the next ship comes when one breaks, or when its turns are up. So each is a fight of its
// own again, and whoever is slow has two at once. Appeal strikes nobody and nothing of ours hurts it: its hull is how many of them there still are.

import { IN_PIECES } from "./common.ts";
import { type Act, type C, foe, type FoeHooks, type FoeKind, repays, type SeenFoe } from "../../fight/types.ts";

/** Whoever is only sent by another ship: the blood is that one's doing. */
const SENT_BY: Readonly<Record<string, string>> = { pigeon: "loft" };
/** Who never comes back: a ship that goes off, or leaves with what it took, before anybody has broken it; one that is only itself beside others; one that does what others did; and one whose blow doubles until it is caught, which this ship forbids. */
const NEVER: ReadonlySet<string> = new Set(["fireship", "bailiff", "boom", "knowYourStation", "relief", "kettle"]);
/** Who comes back for the blood this ship has cost: null for nobody. `great`: the ships at the end of an act do not, nor what belongs to them. */
export const backAs = (id: string, kind: Pick<FoeKind, "act">, great: boolean): string | null => SENT_BY[id] ?? (kind.act === 0 || NEVER.has(id) || great ? null : id);

/** Whether a ship is one that it let out. */
const again = (f: SeenFoe): boolean => f.memo["blood"] !== undefined;
const out = (c: C): readonly SeenFoe[] => c.s.foes.filter(again);
/** How many of them there still are, let out or not. */
const left = (c: C): number => (c.s.comes ?? []).length + out(c).length;

/** While Appeal is caught its ship strikes without what it adds to the blow, and with it again as soon as it is loose: whoever met it for the first time never took hold of it, and saw no reason to (asked for so, 2026-12-25; on Regular too since 2026-12-26). */
function eases(c: C, f: SeenFoe): void {
  const held = c.caught(f), stale = (a: Act): boolean => a.adds !== undefined && held !== (a.eased !== undefined);
  for (const g of out(c)) if (g.acts.some(stale)) c.setActs(g, g.acts.map((a): Act => {
    if (!stale(a)) return a;
    const { eased, ...own } = a, n = a.n ?? 0, off = Math.min(a.adds ?? 0, n);
    return held ? { ...own, n: n - off, eased: off } : { ...own, n: n + (eased ?? 0) };
  }));
}

/**
 * On Hard each of them comes in pieces. With all its hull as one number a Raider stood there with 337, which looked like a mistake; with less of it, who had built for thirty days broke it in the turn it
 * came (counted, asked for so by the lead, 2026-12-26).
 */
export const againIn = (k: FoeKind): FoeKind => ({ ...k, pieces: PIECES, n: { ...k.n, pieces: PIECES }, text: `${k.text} ${IN_PIECES}` });
const PIECES = 3;

/** What hurt you before, and can you hold one ship while you break another? */
export const appeal = foe({
  act: 3, hull: 3, tally: true, counted: true, lets: true, pull: 26, wreck: 20, parts: [], n: { ships: 3, turns: 3, harder: 28, armour: 120, weighs: 20 }, meek: true,
  text: "The {ships:word} ships that hurt you most in this run come back, the worst one last, each with {armour} more hull. The next comes when one breaks, or after {turns:word} turns. While Appeal is loose, they hit {harder} harder and nothing catches them. Each one you break gives back half the blood it took.",
  hard: { pull: 65, n: { turns: 2, harder: 50, armour: 150 } },
  plan: (): readonly Act[] => [{ t: "none" }],
  on: {
    enter: (c, _f, n) => { for (const [i, x] of (c.s.comes ?? []).entries()) c.comesIn(x.slot, i * n.turns, { harder: n.harder, armour: n.armour }); },
    // It mended them at first, and a new one came every third turn: each was caught as it came and broken alone, and three fights of four cost nothing (measured 2026-12-24).
    guards: (c, f, _n, other) => again(other) && !c.caught(f),
    // As many as there are of them, whatever a hand on it adds to a hurt: under a Flaying Edge it broke with the first of them, nobody let the others out, and the fight had no end (found in played runs, 2026-12-24).
    hurts: (c, f, _n, _x, by) => (by === "appeal" ? f.hull - left(c) : 0),
    weight: (_c, _f, n) => n.weighs,
    look: eases,
    // Half of what one of them took is hers again, the next one is called at once if nobody else stands there, and with the last of them it breaks.
    anyBroke: (c, f, _n, what) => {
      if (what.kind !== "foe" || what.id === f.id) return;
      const blood = Number(f.memo[what.id] ?? 0), coming = c.s.comes ?? [], [next] = coming;
      if (blood > 0) c.heal(repays(blood));
      if (next !== undefined && next.in > 1 && out(c).length === 0) for (const x of coming) c.comesIn(x.slot, x.in - next.in + 1);
      if (left(c) < f.hull) c.hurt(f, f.hull - left(c), "appeal");
    },
    // Held, or kept still, it let nobody out: with a hand on it that never tires and the ships before the next one broken, the fight stood still for good (asked for so, 2026-12-24).
    night: (c) => { for (const x of c.s.comes ?? []) c.comesIn(x.slot, x.in - 1); },
    turn: (c, f) => { for (const g of out(c)) if (f.memo[g.id] === undefined) c.memo(f, g.id, Number(g.memo["blood"])); },
  } satisfies FoeHooks<{ ships: number; turns: number; harder: number; armour: number; weighs: number }>,
});
