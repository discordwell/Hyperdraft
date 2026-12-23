import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { BOSSES_LATER } from "../acts.ts";
import { look, stage } from "../art.tsx";
import { phoneFightLayout } from "../phone/fight.tsx";
import { PHONE_NARROW, PHONE_SHORT, PHONE_SIZES, TAP, meets } from "../phone/rect.tsx";
import { thingFigure } from "../shape.tsx";
import { figureOf } from "../skin/cast.ts";
import { inLine, stanced } from "../skin/foe-acts.ts";
import { fieldOf } from "../skin/field.tsx";
import { cast } from "../skin/theatre.tsx";
import { layoutFrom, sizeOf, type LayoutInput } from "../table.tsx";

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

  // Regression (2026-12-23): five spiders stood side by side at one size, so nothing showed that four of them wait behind the first.
  it("stands the spiders in one line, the first largest and nearest, and as it goes into the cage each of the others steps up a place", () => {
    for (const size of [{ w: 1728, h: 934 }, { w: 1280, h: 720 }, { w: 1024, h: 768 }, ...PHONE_SIZES, PHONE_NARROW, PHONE_SHORT]) for (const star of [true, false]) {
      const phone = size.w < 1024;
      const result = boxFor(size, phone ? "phone" : "desk");
      if (!result.ok) throw new Error("no fight box");
      const spiders = star ? [11, 12, 13, 14] : [11, 12, 13, 14, 15];
      const roster = [9, ...(star ? [10] : []), ...spiders];
      const at = (stands: LayoutInput["stands"], who = roster) => {
        const input: LayoutInput = { box: result.box, framed: null, roster: who, sizes: new Map(who.map((u) => [u, sizeOf(`beast_a3_${u === 9 ? "terminal" : u === 10 ? "portal" : "spider"}`)])), stands, cells: [], fallen: [] };
        const l = phone ? phoneFightLayout(input) : layoutFrom(input);
        return (uid: number) => ({ ...l.stands.get(thingFigure(uid))!, box: l.things.find((t) => t.uid === uid)!.box, plate: l.lines.get(uid)! });
      };
      const of = at(new Map());
      const where = `${size.w} by ${size.h}, ${star ? "the star open" : "the star shut"}`;
      for (const [k, uid] of spiders.entries()) {
        const s = of(uid);
        if (k === 0) continue;
        const before = of(spiders[k - 1]!);
        expect(s.height, `${where}: ${uid} smaller`).toBeLessThan(before.height);
        expect(s.feet.y, `${where}: ${uid} further back`).toBeLessThan(before.feet.y);
        expect(s.feet.x, `${where}: ${uid} to the right, as the cards say`).toBeGreaterThan(before.feet.x);
        expect(s.box.x + s.box.w - (before.box.x + before.box.w), `${where}: ${uid} seen past the one before`).toBeGreaterThan(s.box.w / 2);
        expect(meets(s.plate, before.plate), `${where}: ${uid}'s plate`).toBe(false);
      }
      const after = at(new Map([[11, "cage"]]));
      for (const [k, uid] of spiders.slice(1).entries()) expect(after(uid).feet, `${where}: ${uid} steps up`).toEqual(of(spiders[k]!).feet);
      // The first of them alone stands where it stands with all the others behind it.
      expect(at(new Map(), roster.filter((u) => u <= 11))(11).feet, `${where}: alone`).toEqual(of(11).feet);
    }
  });

  it("draws each spider of the line clear behind the one before it, and all of them before the star", () => {
    // The 3D stage draws by depth: in one plane the legs of a line of them go through one another.
    const depth = (art: string, tall: number) => {
      const { root, animate } = cast(art);
      animate(0, 0, 0);
      root.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(root, true);
      return { near: box.max.z * tall, far: box.min.z * tall };
    };
    const line = [1, 0.74, 0.59, 0.49, 0.42].map((tall, k) => depth(stanced("enemy/beast_a3_spider", ...inLine(k)), tall));
    for (let k = 1; k < line.length; k++) expect(line[k]!.near, `place ${k}`).toBeLessThan(line[k - 1]!.far);
    expect(depth("enemy/beast_a3_portal", 1.15).near, "the star, as small as it stands on a phone").toBeLessThan(line.at(-1)!.far);
  });

  it("keeps the tear behind the row, the laptop clear at the front and every spider over its own plate", () => {
    const sizes = [{ w: 1728, h: 934 }, { w: 1440, h: 900 }, { w: 1024, h: 768 }, ...PHONE_SIZES, PHONE_NARROW, PHONE_SHORT];
    for (const size of sizes) for (const count of [1, 2, 3, 4, 5]) {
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
      const l = onPhone ?? layoutFrom(input);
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
        // The first stands wider than its plate where that is narrow; every other over the middle of its own.
        if (uid === spiders[0]) expect(stand(uid).feet.x > plate.x && stand(uid).feet.x < plate.x + plate.w).toBe(true);
        else expect(Math.abs(plate.x + plate.w / 2 - stand(uid).feet.x)).toBeLessThan(1);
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
});
