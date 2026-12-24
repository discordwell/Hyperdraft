// As a fight begins its ships are seen far off, her doors shut, and then the ships are there; each people in its own way (asked for so, 2026-12-24).
import { afterEach, describe, expect, it, vi } from "vitest";
import { Arrival } from "../client/fight/arrival.ts";
import { peopleOf } from "../client/peoples.ts";
import { lasts } from "../look/doors.ts";
import { withCorvettes } from "../look/index.ts";

const PAGE = { w: 1728, h: 934, bar: 40, z: 1 }, LOCKS = lasts(true), BEGIN = 0.9;
/** Three ships of a kind, and where they are in every hundredth of a second from the first picture on; her doors begin to fall at `BEGIN`. */
function comes(kind: string) {
  const ids = ["a", "b", "c"], it = new Arrival(ids.map((id) => ({ id, kind })), 1, false), to = ids.map((_, n) => ({ x: 700 + 260 * n, y: 300 }));
  return Array.from({ length: 400 }, (_, i) => {
    const now = 50 + i / 100, falls = Math.max(0, i / 100 - BEGIN);
    it.tells(now, falls >= LOCKS ? Infinity : falls, LOCKS);
    return { t: i / 100, here: it.here(now), stops: it.stops(now).map((q) => q.id), ships: ids.map((id, n) => ({ ...it.seen(id, to[n]!, now, PAGE), to: to[n]! })) };
  });
}
const KINDS = { melk: "picket", bitaxi: "cutter", court: "bosun" } as const;

afterEach(() => vi.unstubAllGlobals());

describe("the ships of a fight that begins", () => {
  it.each(Object.entries(KINDS))("%s: seen far off at once, there when the doors are locked, and then where they belong", (people, kind) => {
    expect(peopleOf(kind)).toBe(people);
    const all = comes(kind), locked = BEGIN + LOCKS, first = all.find((q) => q.here.one)!, last = all.find((q) => q.ships.every((s) => s.over))!;
    expect(all[0]!.ships.every((s) => s.size > 0.05 && s.size < 0.3)).toBe(true);
    // They never stand still while they are far.
    expect(all.filter((q) => q.t < BEGIN).every((q, i, a) => i === 0 || q.ships.every((s, n) => s.size > a[i - 1]!.ships[n]!.size))).toBe(true);
    expect(first.t).toBeGreaterThan(locked); expect(first.t).toBeLessThan(locked + 0.1);
    expect(all.flatMap((q) => q.stops).sort()).toEqual(["a", "b", "c"]);
    expect(last.t).toBeLessThan(locked + 1);
    for (const s of last.ships) expect([Math.abs(s.at.x - s.to.x) < 6, Math.abs(s.at.y - s.to.y) < 6, Math.abs(s.size - 1) < 0.02, Math.abs(s.lean) < 0.03]).toEqual([true, true, true, true]);
  });
  it("where her doors are shut already they still come from far", () => {
    const it_ = new Arrival([{ id: "a", kind: KINDS.melk }], 1, false), at = (now: number): number => { it_.tells(now, Infinity, LOCKS); return it_.seen("a", { x: 700, y: 300 }, now, PAGE).size; };
    expect(at(50)).toBeLessThan(0.3); expect(at(50.2)).toBeLessThan(0.7); expect(it_.here(50.2).one).toBe(false); expect(at(50.6)).toBeGreaterThan(0.9); expect(it_.here(50.6).one).toBe(true);
  });
  it("the Court stops as one, level and not a hair past its place; of a gang no two come alike", () => {
    const stops = (kind: string): number => comes(kind).filter((q) => q.stops.length > 0).length;
    expect([stops(KINDS.court), stops(KINDS.melk), stops(KINDS.bitaxi)]).toEqual([1, 3, 3]);
    expect(comes(KINDS.court).every((q) => q.ships.every((s) => s.lean === 0 && s.size <= 1))).toBe(true);
    const near = comes(KINDS.melk).find((q) => q.ships[0]!.size > 0.6)!;
    expect(new Set(near.ships.map((s) => s.size.toFixed(2))).size).toBe(3);
  });
  // A mark for something else had the same name, and the fight came out of the dark without them (found 2026-12-24).
  it("their sheet does not say that they are there before they are: a fight stays in the dark until then", () => {
    const sheet = { dataset: {} as Record<string, string>, style: {}, remove: () => undefined };
    vi.stubGlobal("document", { createElement: () => sheet });
    withCorvettes({ append: () => undefined } as unknown as HTMLElement, {} as Parameters<typeof withCorvettes>[1]);
    expect(sheet.dataset["ships"]).toBeUndefined();
  });
});
