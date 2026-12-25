import { describe, expect, it } from "vitest";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { BOSSES_LATER } from "../acts.ts";
import { look, stage } from "../art.tsx";
import { phoneFightLayout } from "../phone/fight.tsx";
import { PHONE_NARROW, PHONE_SHORT, PHONE_SIZES } from "../phone/rect.tsx";
import { thingFigure } from "../shape.tsx";
import { layoutFrom, sizeOf, type LayoutInput } from "../table.tsx";

describe("inside SCP-3125's room", () => {
  it("stands in one drawn room in both its fights, and not at the gate", () => {
    const [inside, again] = BOSSES_LATER.cases.last.map((c) => look.backdrop(c)) as [string, string];
    expect(again).toBe(inside);
    expect(look.backdrop(BOSSES_LATER.cases.gate)).not.toBe(inside);
    const room = stage.backdrop(inside);
    if (!("drawn" in room)) throw new Error("missing drawn room");
    expect(room.drawn({ w: 844, h: 228 })).toContain('width="844" height="228"');
  });

  const ROOMS = [{ w: 1728, h: 934 }, { w: 1440, h: 900 }, { w: 1280, h: 720 }, { w: 1024, h: 768 }, ...PHONE_SIZES, PHONE_NARROW, PHONE_SHORT] as const;
  /** Where everybody stands in the script: those shut in before it, Ruth's desk, the star while it is open, and the spiders that came, some of them in the cage or in cells of their own. */
  function script(size: { readonly w: number; readonly h: number }, o: { readonly star: boolean; readonly came: number; readonly caged?: readonly number[]; readonly cells?: readonly number[] }) {
    const phone = size.w < 1024, result = boxFor(size, phone ? "phone" : "desk");
    if (!result.ok) throw new Error("no fight box");
    const before = [1, 2, 8], { caged = [], cells = [] } = o;
    const spiders = Array.from({ length: o.came }, (_, k) => 11 + k), roster = [...before, 9, ...(o.star ? [10] : []), ...spiders];
    const input: LayoutInput = {
      box: result.box, framed: null, roster, sizes: new Map(roster.map((u) => [u, sizeOf(`beast_a3_${u === 1 ? "gate_one" : u === 2 ? "gate_two" : u === 8 ? "scp_3125" : u === 9 ? "terminal" : u === 10 ? "portal" : "spider"}`)])),
      stands: new Map([...[...before, ...cells].map((u) => [u, "shut"] as const), ...caged.map((u) => [u, "cage"] as const)]), cells: [...before, ...cells].map((u) => [u]), fallen: [],
    };
    const l = phone ? phoneFightLayout(input) : layoutFrom(input);
    return { l, spiders, of: (uid: number) => ({ ...l.stands.get(thingFigure(uid))!, box: l.things.find((t) => t.uid === uid)!.box, plate: l.lines.get(uid)! }) };
  }
});
