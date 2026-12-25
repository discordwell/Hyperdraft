// Appeal, the other ship at the end of the last act: every case is heard again (asked for so, 2026-12-23). The three ships that
// cost her the most blood in this run stand in it, the worst one last (rules/reckon.ts, `comesBack`), and it lets them out one after
// the other. It strikes nobody and nothing of ours hurts it: its hull is how many of them there still are. On Hard every ship with a name that she
// broke in this run is among them (asked for so, 2026-12-24): so from the first map on, which of them does she want to meet again?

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

/** On Hard, while Appeal is caught its ships strike without what it adds to their blows, and with it again as soon as it is loose: whoever met it for the first time never took hold of it, and saw no reason to (asked for so, 2026-12-25). */
function eases(c: C, f: SeenFoe): void {
  const held = c.caught(f), stale = (a: Act): boolean => a.adds !== undefined && held !== (a.eased !== undefined);
  for (const g of out(c)) if (g.acts.some(stale)) c.setActs(g, g.acts.map((a): Act => {
    if (!stale(a)) return a;
    const { eased, ...own } = a, n = a.n ?? 0, off = Math.min(a.adds ?? 0, n);
    return held ? { ...own, n: n - off, eased: off } : { ...own, n: n + (eased ?? 0) };
  }));
}

const HEARS = {
  enter: (c, _f, n) => { for (const [i, x] of (c.s.comes ?? []).entries()) c.comesIn(x.slot, i, n.harder); },
  // It mended them at first, and a new one came every third turn: each was caught as it came and broken alone, and three fights of four cost nothing (measured 2026-12-24).
  guards: (c, f, _n, other) => again(other) && !c.caught(f),
  // As many as there are of them, whatever a hand on it adds to a hurt: under a Flaying Edge it broke with the first of them, nobody let the others out, and the fight had no end (found in played runs, 2026-12-24).
  hurts: (c, f, _n, _x, by) => (by === "appeal" ? f.hull - left(c) : 0),
  weight: (_c, _f, n) => n.weighs,
  // Half of what one of them took is hers again, and with the last of them it breaks.
  anyBroke: (c, f, _n, what) => {
    if (what.kind !== "foe" || what.id === f.id) return;
    const blood = Number(f.memo[what.id] ?? 0);
    if (blood > 0) c.heal(repays(blood));
    if (left(c) < f.hull) c.hurt(f, f.hull - left(c), "appeal");
  },
  turn: (c, f) => { for (const g of out(c)) if (f.memo[g.id] === undefined) c.memo(f, g.id, Number(g.memo["blood"])); },
} satisfies FoeHooks<{ ships: number; harder: number; weighs: number }>;

/** What hurt you before, and can you hold one ship while you break another? */
export const appeal = foe({
  act: 3, hull: 3, tally: true, counted: true, lets: true, pull: 16, wreck: 20, parts: [], n: { ships: 3, harder: 8, weighs: 20 }, meek: true,
  text: "Caught or not, it lets out the {ships:word} ships that hurt you most in this run, a new one each turn. They hit {harder} harder. Each one you break gives back half the blood it took. Unless Appeal is caught, none of them can be.",
  hard: {
    // The words are asked for so (2026-12-24), but for two that the rule does not bear out: it is no more than the last few of them (`BACK_MOST`), and Appeal has to be caught at that moment, not once before. The last sentence, and that they hit harder only while it is loose: asked for so, 2026-12-25.
    text: "Caught or not, it lets out one ship a turn: ships with a name that you broke in this run, and when those are fewer than {ships:word}, the ones that hurt you most. They hit {harder} harder while Appeal is loose. Each one you break gives back half the blood it took. None of them can be caught unless Appeal is. A ship you break while Appeal is loose comes back once more.",
    // Broken one by one as they came, they asked for nothing but hurt (asked for so, 2026-12-25). It waits for those who have not been heard at all.
    on: { ...HEARS, look: eases, raises: (c, f, _n, other) => (again(other) && other.memo["heard"] !== 1 && !c.caught(f) ? (c.s.comes ?? []).length + 1 : 0) },
  },
  // Held, it let nobody out: with a hand on it that never tires and the ships before the next one broken, the fight stood still for good (asked for so, 2026-12-24).
  plan: (_f, _turn, _roll, _n, c): readonly Act[] => ((c.s.comes ?? []).length > 0 ? [{ t: "sends", always: true }] : []),
  does: { sends: { text: "Lets the next one out.", run: (c) => { for (const x of c.s.comes ?? []) c.comesIn(x.slot, x.in - 1); } } },
  on: HEARS,
});
