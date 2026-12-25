import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { BOSSES_LATER } from "../acts.ts";
import { look, stage } from "../art.tsx";
import { widthOf } from "../letters.ts";
import { phoneFightLayout } from "../phone/fight.tsx";
import { numbersSet } from "../phone/play.tsx";
import { PHONE_NARROW, PHONE_SHORT, PHONE_SIZES, TAP, meets } from "../phone/rect.tsx";
import { thingFigure } from "../shape.tsx";
import { figureOf } from "../skin/cast.ts";
import { stanced } from "../skin/foe-acts.ts";
import { fieldOf } from "../skin/field.tsx";
import { cast } from "../skin/theatre.tsx";
import { layoutFrom, sizeOf, type LayoutInput } from "../table.tsx";

/** The room as `count` spiders stand in it, with everybody before them in a cell. */
function lastRow(size: { readonly w: number; readonly h: number }, count: number) {
  const phone = size.w < 1024;
  const result = boxFor(size, phone ? "phone" : "desk");
  if (!result.ok) throw new Error("no fight box");
  const old = [1, 2, 3, 4, 5, 6, 8], terminal = 9, portal = 10;
  const spiders = Array.from({ length: count }, (_, k) => k + 11);
  const roster = [...old, terminal, ...(count < 5 ? [portal] : []), ...spiders];
  const id = (u: number) => u === terminal ? "terminal" : u === portal ? "portal" : u === 8 ? "scp_3125" : "spider";
  const input: LayoutInput = {
    box: result.box, framed: null, roster, sizes: new Map(roster.map(u => [u, sizeOf(`beast_a3_${id(u)}`)])),
    stands: new Map(old.map(u => [u, "shut"])), cells: [[1, 3], [2], [4, 5], [6], [8]], fallen: [],
  };
  const onPhone = phone ? phoneFightLayout(input) : null;
  return { l: onPhone ?? layoutFrom(input), onPhone, phone, roster, spiders, terminal, portal, id };
}

describe("inside SCP-3125's room", () => {
  it("cuts to the same drawn room for the part and the script only after going in", () => {
    const gate = "beast_a3_gate";
    const outside = look.backdrop(gate);
    for (const step of ["one", "two", "door", "left"] as const) expect(look.backdrop(gate, step)).toBe(outside);
    const inside = look.backdrop(gate, "part");
    expect(inside).not.toBe(outside);
    for (const step of ["script", "done"] as const) expect(look.backdrop(gate, step)).toBe(inside);
    const room = stage.backdrop(inside);
    if (!("drawn" in room)) throw new Error("missing drawn room");
    expect(room.drawn({ w: 844, h: 228 })).toContain('width="844" height="228"');
  });

  it("uses the hand for the boss key and keeps the whole cast within the figure budget", () => {
    expect(figureOf(look.figureArt("beast_a3_scp_3125"))).toBe("scp_3125");
    for (const name of ["scp_3125", "portal", "spider", "door", "terminal"]) {
      const { root } = cast(look.figureArt(`beast_a3_${name}`));
      let vertices = 0, groups = 0;
      root.traverse(o => {
        if (o instanceof THREE.Group) groups++;
        if (o instanceof THREE.Mesh) {
          vertices += o.geometry.getAttribute("position").count;
          expect(o.geometry.index, name).not.toBeNull();
          expect(o.material.color, name).toBeInstanceOf(THREE.Color);
          if (o.material.transparent) expect(o.material.depthWrite, name).toBe(false);
        }
      });
      expect(vertices, name).toBeLessThanOrEqual(30_000);
      expect(groups, name).toBeLessThanOrEqual(40);
    }
  });

  it("lays its field over the room while its part stands there, and none over the spiders'", () => {
    const { scp3125, spider } = BOSSES_LATER.enemies;
    const stands = (enemy: string, kind: "fighter" | "down") => fieldOf({ figures: [{ id: "e1", art: stanced(look.figureArt(enemy), "thins"), faces: "left", feet: { x: 500, y: 400 }, height: 300, weight: "medium", kind, dark: false }] });
    expect(stands(scp3125, "fighter")).toMatchObject({ x: 500, h: 300 });
    expect(stands(scp3125, "down")).toBeNull();
    expect(stands(spider, "fighter")).toBeNull();
  });

  // Regression (the figure pass, 2026-12-21): his first form's cell stood at that form's whole width, its door's too, so it
  // was taller than anyone on the stage and hid the gate behind it.
  it("gives the Doorman's second form the stage, with the cell of his first small at the side", () => {
    for (const size of [{ w: 1728, h: 934 }, { w: 1024, h: 768 }, ...PHONE_SIZES, PHONE_NARROW, PHONE_SHORT]) {
      const phone = size.w < 1024;
      const result = boxFor(size, phone ? "phone" : "desk");
      if (!result.ok) throw new Error("no fight box");
      const roster = [1, 2];
      const input: LayoutInput = {
        box: result.box, framed: null, roster, sizes: new Map([[1, sizeOf("beast_a3_gate_one")], [2, sizeOf("beast_a3_gate_two")]]),
        stands: new Map([[1, "shut"]]), cells: [[1]], fallen: [],
      };
      const l = phone ? phoneFightLayout(input) : layoutFrom(input);
      const first = l.stands.get(thingFigure(1))!, second = l.stands.get(thingFigure(2))!;
      expect(first.height, `${size.w} by ${size.h}`).toBeLessThan(second.height / 2);
      expect(meets(l.things.find((t) => t.uid === 1)!.box, l.things.find((t) => t.uid === 2)!.box)).toBe(false);
    }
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

  // 2026-12-24, as asked: "they should all attack at once". Regression: they stood in a line behind the first, each smaller than
  // the one before it, as if waiting to be let through.
  it("stands the spiders in two ranks, the first, third and fifth large in front and the others a step behind in the gaps, each over its own plate", () => {
    for (const size of ROOMS) for (const star of [true, false]) {
      const { spiders, of } = script(size, { star, came: star ? 4 : 5 }), where = `${size.w} by ${size.h}, ${star ? "the star open" : "the star shut"}`;
      const front = spiders.filter((_, k) => k % 2 === 0).map(of), back = spiders.filter((_, k) => k % 2 === 1).map(of);
      for (const s of front) expect([s.height, s.feet.y], `${where}: one size, one floor`).toEqual([front[0]!.height, front[0]!.feet.y]);
      for (const [k, s] of back.entries()) {
        expect(s.height, `${where}: smaller`).toBeLessThan(front[0]!.height);
        expect(s.height, `${where}: not small`).toBeGreaterThan(front[0]!.height * 0.75);
        expect(s.feet.y, `${where}: further back`).toBeLessThan(front[0]!.feet.y);
        // What shows of it between the two before it: from one's feet to the other's it is at least half there.
        const [l, r] = [front[k]!, front[k + 1]];
        expect(s.feet.x, `${where}: right of the one before it`).toBeGreaterThan(l.feet.x);
        if (r !== undefined) expect(s.feet.x, `${where}: left of the one after it`).toBeLessThan(r.feet.x);
      }
      for (const [k, uid] of spiders.entries()) if (k > 0) {
        expect(of(uid).plate.x, `${where}: ${uid}'s plate`).toBeGreaterThanOrEqual(of(uid - 1).plate.x + of(uid - 1).plate.w - 0.5);
        expect(of(uid).feet.x, `${where}: ${uid} to the right, as the cards say`).toBeGreaterThan(of(uid - 1).feet.x);
      }
    }
  });

  it("keeps each of them where it came to stand, whoever else goes into the cage or a cell, and however many come", () => {
    for (const size of ROOMS) for (const star of [true, false]) {
      const came = star ? 4 : 5, all = script(size, { star, came }), where = `${size.w} by ${size.h}`;
      const same = (then: ReturnType<typeof script>, who: readonly number[], how: string): void => {
        for (const uid of who) expect([then.of(uid).feet, then.of(uid).height], `${where}: ${uid} ${how}`).toEqual([all.of(uid).feet, all.of(uid).height]);
      };
      for (const who of all.spiders) same(script(size, { star, came, caged: [who] }), all.spiders.filter((u) => u !== who), `with ${who} in the cage`);
      for (let k = 1; k < came; k++) same(script(size, { star, came, cells: all.spiders.slice(0, k) }), all.spiders.slice(k), `with ${k} in cells`);
      // As they come: the first alone stands where it stands with all the others round it.
      if (star) for (let n = 1; n < came; n++) same(script(size, { star, came: n }), all.spiders.slice(0, n), `of ${n}`);
    }
  });

  it("draws the back rank clear behind the front one, and both before the star", () => {
    // The 3D stage draws by depth: in one plane the legs of two neighbours go through one another.
    const depth = (art: string, tall: number) => {
      const { root, animate } = cast(art);
      animate(0, 0, 0);
      root.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(root, true);
      return { near: box.max.z * tall, far: box.min.z * tall };
    };
    const front = depth("enemy/beast_a3_spider", 1), back = depth(stanced("enemy/beast_a3_spider", "back_rank"), 0.84);
    expect(back.near).toBeLessThan(front.far);
    expect(depth("enemy/beast_a3_portal", 1.15).near, "the star, as small as it stands on a phone").toBeLessThan(back.far);
  });

  it("keeps the tear behind the row, the laptop clear at the front and every spider over its own plate", () => {
    const sizes = [{ w: 1728, h: 934 }, { w: 1440, h: 900 }, { w: 1024, h: 768 }, ...PHONE_SIZES, PHONE_NARROW, PHONE_SHORT];
    for (const size of sizes) for (const count of [1, 2, 3, 4, 5]) {
      const { l, onPhone, phone, roster, spiders, terminal, portal, id } = lastRow(size, count);
      const box = (uid: number) => l.things.find(t => t.uid === uid)!.box;
      const stand = (uid: number) => l.stands.get(thingFigure(uid))!;
      expect(l.cells).toHaveLength(5);
      for (const uid of roster) {
        const b = box(uid);
        expect(b.x).toBeGreaterThanOrEqual(l.stage.x - 1);
        expect(b.y).toBeGreaterThanOrEqual(l.stage.y - 1);
        expect(b.x + b.w).toBeLessThanOrEqual(l.stage.x + l.stage.w + 1);
        expect(b.y + b.h).toBeLessThanOrEqual(l.stage.y + l.stage.h + 1);
        if (uid !== terminal) expect(meets(b, box(terminal))).toBe(false);
      }
      expect(stand(terminal).feet.y).toBe(l.ground);
      if (count < 5) {
        expect(stand(portal).feet.y).toBeLessThan(stand(spiders[0]!).feet.y);
        expect(stand(portal).height).toBeGreaterThan(stand(terminal).height);
      }
      for (const uid of spiders) {
        const plate = l.lines.get(uid)!;
        // Over its own plate, the outer two a little inward of its middle.
        expect(stand(uid).feet.x > plate.x && stand(uid).feet.x < plate.x + plate.w, `${size.w}: ${uid} of ${count} over its plate`).toBe(true);
        expect(plate.y).toBeGreaterThanOrEqual(stand(uid).feet.y);
        expect(plate.w).toBeGreaterThanOrEqual(phone ? 44 : 86);
        if (phone && count >= 3 && plate.w < 96) expect(plate.y - stand(uid).feet.y).toBeGreaterThanOrEqual(24);
      }
      if (onPhone !== null) for (const uid of count < 5 ? [terminal, portal] : [terminal]) {
        const tap = onPhone.phone.columns.find(c => c.id === thingFigure(uid))!.r;
        const b = box(uid);
        expect(Math.abs(tap.x + tap.w / 2 - (b.x + b.w / 2))).toBeLessThan(1);
        expect(Math.abs(tap.y + tap.h / 2 - (b.y + b.h / 2))).toBeLessThan(1);
        expect(Math.min(tap.w, tap.h), `${size.w}, ${count} spiders, ${id(uid)}`).toBeGreaterThanOrEqual(TAP);
        for (const u of spiders) expect(meets(tap, onPhone.phone.columns.find(c => c.id === thingFigure(u))!.r)).toBe(false);
      }
    }
  });

  // Regression (seen in the room, 2026-12-24): five lines on a phone are 45 to 48 px wide each, and "145/145" was cut to "145/1".
  it("writes every spider's numbers inside its own line on a phone, and what a card held would make of them", () => {
    const wide = (words: string, px: number) => widthOf(words, px, "loud", 0);
    for (const size of [{ w: 844, h: 390 }, { w: 667, h: 331 }, { w: 712, h: 300 }]) {
      const { l, spiders } = lastRow(size, 5);
      for (const uid of spiders) for (const fright of [1, 99, 145, 250]) for (const nerve of [fright, 250]) for (const ghost of [null, fright + 5]) for (const more of [false, true]) {
        const { w } = l.lines.get(uid)!, x = { fright, nerve, push: 55 }, set = numbersSet(w, x, ghost, more);
        const has = w - 2 * 1.5 - set.side, what = `${size.w}: ${fright}/${nerve} to ${ghost} in ${w}`;
        expect(set.bare, what).toBe(ghost !== null);
        // A ghost has a dashed line and a pixel at each side; "or more" stands after it.
        if (set.bare) expect(wide(`→${ghost}`, set.ghost) + 5 + (more ? wide("+", 11) : 0), what).toBeLessThanOrEqual(has);
        else expect(wide(`${fright}`, set.fright) + wide(`/${nerve}`, set.nerve), what).toBeLessThanOrEqual(has);
        expect(Math.min(set.fright, set.ghost), what).toBeGreaterThanOrEqual(11);
      }
    }
  });
});
