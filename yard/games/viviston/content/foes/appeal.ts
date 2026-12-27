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

/**
 * Its ships strike harder by the grip that is still missing on it, so each hand there takes something off every blow at once. All of it was off when Appeal was caught, and nothing before that: on Hard that
 * takes more grip than most have in a turn, and five decks of five that were lost to it had never laid a hand there (seen 2026-12-27; the first of it asked for so, 2026-12-25).
 */
function eases(c: C, f: SeenFoe): void {
  const lacks = c.caught(f) ? 0 : Math.max(0, c.pullOf(f) - c.gripOn(f.id)), off = (a: Act): number => (a.adds === undefined ? 0 : Math.max(0, a.adds - lacks)), stale = (a: Act): boolean => off(a) !== (a.eased ?? 0);
  for (const g of out(c)) if (g.acts.some(stale)) c.setActs(g, g.acts.map((a): Act => {
    if (!stale(a)) return a;
    const { eased, ...own } = a, whole = (a.n ?? 0) + (eased ?? 0), less = Math.min(off(a), whole);
    return less === 0 ? { ...own, n: whole } : { ...own, n: whole - less, eased: less };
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
  act: 3, hull: 3, tally: true, counted: true, lets: true, pull: 16, wreck: 20, parts: [], n: { ships: 3, turns: 3, armour: 120, more: 9, weighs: 20 }, meek: true,
  text: "The {ships:word} ships that hurt you most in this run come back, the worst one last, each with {armour} more hull. The next comes when one breaks, or after {turns:word} turns. While Appeal is loose, nothing catches them, and they hit harder by the grip it still takes. Each one you break gives back half the blood it took, and Appeal takes {more} more grip.",
  // Each of them has three pieces, and one a turn breaks: with 2 turns between them nobody ever had one at a time (2026-12-27).
  // At 45 for the first of them, all eight hands of a deck and the city's Swarmers came to 37: nobody who had not built for it could answer at all, and four of seven were lost with the first ship still there. What it asks
  // later is as much as before and more (watched and counted, 2026-12-27).
  hard: { pull: 30, n: { armour: 220, more: 40 } },
  plan: (): readonly Act[] => [{ t: "none" }],
  on: {
    enter: (c, f, n) => { for (const [i, x] of (c.s.comes ?? []).entries()) c.comesIn(x.slot, i * n.turns, { harder: f.pull, armour: n.armour }); },
    // It mended them at first, and a new one came every third turn: each was caught as it came and broken alone, and three fights of four cost nothing (measured 2026-12-24).
    guards: (c, f, _n, other) => again(other) && !c.caught(f),
    // As many as there are of them, whatever a hand on it adds to a hurt: under a Flaying Edge it broke with the first of them, nobody let the others out, and the fight had no end (found in played runs, 2026-12-24).
    hurts: (c, f, _n, _x, by) => (by === "appeal" ? f.hull - left(c) : 0),
    weight: (_c, _f, n) => n.weighs,
    look: eases,
    // Half of what one of them took is hers again, the next one is called at once if nobody else stands there, and with the last of them it breaks.
    anyBroke: (c, f, n, what) => {
      if (what.kind !== "foe" || what.id === f.id) return;
      const blood = Number(f.memo[what.id] ?? 0), coming = c.s.comes ?? [], [next] = coming;
      if (blood > 0) c.heal(repays(blood));
      if (next !== undefined && next.in > 1 && out(c).length === 0) for (const x of coming) c.comesIn(x.slot, x.in - next.in + 1);
      if (left(c) < f.hull) c.hurt(f, f.hull - left(c), "appeal");
      // What it asks for grows from case to case: a first ship that struck for 70 ended runs before anybody knew what to do about it (2026-12-27).
      c.pull(f, n.more);
      for (const g of out(c)) c.memo(g, "harder", f.pull);
      for (const x of c.s.comes ?? []) c.comesIn(x.slot, x.in, { harder: f.pull, armour: n.armour });
    },
    // Held, or kept still, it let nobody out: with a hand on it that never tires and the ships before the next one broken, the fight stood still for good (asked for so, 2026-12-24).
    night: (c) => { for (const x of c.s.comes ?? []) c.comesIn(x.slot, x.in - 1); },
    turn: (c, f) => { for (const g of out(c)) if (f.memo[g.id] === undefined) c.memo(f, g.id, Number(g.memo["blood"])); },
  } satisfies FoeHooks<{ ships: number; turns: number; armour: number; more: number; weighs: number }>,
});
