// The signs over a row of foes, in every room and as the fight goes on: over their own foe, on no other's and on no face. Two
// men's signs lay over one another in the tank, and wherever such men stand their second row lay on their faces (2026-12-23).

import { describe, expect, it } from "vitest";
import type { Rect } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { miniatureOn } from "../book/Leaf.tsx";
import client from "../index.tsx";
import type { Over } from "../overhead.ts";
import { boxOf, overHeads } from "../overhead.ts";
import { PICTURES } from "../stage/pictures.ts";
import type { Placed } from "../table.tsx";
import { encounterOf, enemyId, intentOf, landing, layoutOf, meansAt } from "../table.tsx";
import { fights } from "./fights.ts";

/** Where the face is in a foe's picture, from brow to chin: shares of its width from the left and of its height from the top. */
const FACES: Readonly<Record<string, readonly [left: number, right: number, brow: number, chin: number]>> = {
  "victuallers-man": [0.1, 0.75, 0.04, 0.14], "chucker-out": [0.3, 0.55, 0.04, 0.17], dubber: [0.28, 0.5, 0.05, 0.25], squire: [0.23, 0.45, 0.04, 0.19],
  "queue-1": [0.42, 0.65, 0.03, 0.12], "queue-2": [0.05, 0.45, 0.04, 0.14], "queue-3": [0.05, 0.35, 0.05, 0.17], "queue-4": [0, 0.3, 0.05, 0.17],
  spitter: [0.33, 0.45, 0.15, 0.42], "long-legs": [0.4, 0.5, 0.5, 0.65], "corpse-carrier": [0.25, 0.45, 0.55, 0.75], earwig: [0.05, 0.3, 0.45, 0.75], "earwig-young": [0.18, 0.3, 0.1, 0.6],
  "dowager-1": [0.27, 0.5, 0.075, 0.17], blackbeetle: [0.32, 0.48, 0.4, 0.65], bombardier: [0.27, 0.5, 0.35, 0.6], "sabre-wasp": [0.18, 0.35, 0.4, 0.65], watchman: [0, 0.2, 0.5, 0.8], sexton: [0, 0.3, 0.3, 0.8], "sexton-hen": [0.2, 0.45, 0.5, 0.8],
  trapjaw: [0, 0.35, 0.1, 0.4], "snail-hunter": [0.08, 0.5, 0.3, 0.6], pismire: [0.18, 0.38, 0.02, 0.4], ked: [0.1, 0.25, 0.25, 0.55], chinch: [0.05, 0.25, 0.4, 0.8],
};
/** Of one that has no picture yet, where a man's would be. */
function faceOf(enemy: string, f: Placed): Rect {
  const id = enemy.replaceAll("_", "-"), pic = PICTURES[`foe/${id}/rest`], face = FACES[id];
  if (pic === undefined || face === undefined) return { x: f.feet.x - f.height * 0.08, y: f.feet.y - f.height * 0.96, w: f.height * 0.16, h: f.height * 0.13 };
  const high = pic.tall * f.height, wide = (high * pic.w) / pic.h;
  return { x: f.feet.x + (face[0] - pic.foot[0]) * wide, y: f.feet.y + (face[2] - pic.foot[1]) * high, w: (face[1] - face[0]) * wide, h: (face[3] - face[2]) * high };
}
const meet = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe.each([["desk", 1366, 768], ["desk", 1440, 810], ["desk", 1728, 934], ["phone", 844, 390]] as const)("on a %s of %i px", (form, w, h) => {
  const at = boxFor({ w, h }, form, client.fillsWindow), phone = form === "phone";
  if (!at.ok) throw new Error("no box");
  it.each(fights(1).map((f) => [f.id, f] as const))("%s", (_, { seen }) => {
    for (const o of seen) {
      const enc = encounterOf(o)!, l = layoutOf(at.box, enc, enc.enemies), hero = l.figures[0]!, pic = miniatureOn(l.stage, l.floor - l.stage.y), rim = phone ? 0 : 28;
      const foes = enc.enemies.map((e) => ({ e, f: l.figures.find((x) => x.id === enemyId(e.uid))! })).filter(({ f }) => f.face === undefined);
      const row = foes.flatMap(({ e, f }): Over[] => {
        const other = enc.enemies.length === 1 && o.otherwise?.foes.includes(e.uid) === true ? o.otherwise.enc.enemies.find((x) => x.uid === e.uid)! : null, intent = landing(intentOf(e.intent, false, e.traits), e, enc);
        return intent === null || (e.enemy as string) === "king_at_nineteen" ? [] : [{ id: f.id, x: f.intent.x, foot: f.intent.y, intent, other: other === null ? null : landing(intentOf(other.intent, false), other, o.otherwise!.enc), bare: enc.block === 0 }];
      });
      const stand = overHeads(row, { from: hero.feet.x + hero.height * 0.16, to: pic.x + pic.w - rim, top: pic.y + rim }, phone), boxes = row.map((r) => ({ r, at: stand.get(r.id)!, box: boxOf(r, stand.get(r.id)!, phone) }));
      const says = (r: Over): string => `turn ${enc.turn}, ${r.id}: ${JSON.stringify(boxes.map((b) => [b.r.id, b.at, b.box]))}`;
      for (const { r, at: s, box } of boxes) {
        expect(box.y, `in the picture, ${says(r)}`).toBeGreaterThanOrEqual(pic.y + rim - 1);
        expect(box.x + box.w, `in the picture, ${says(r)}`).toBeLessThanOrEqual(pic.x + pic.w - rim + 1);
        expect(s.x - r.x, `over its foe, ${says(r)}`).toBeLessThan(box.w / 2);
        expect(s.scale, `large, ${says(r)}`).toBeGreaterThan(phone && row.length > 4 ? 0.79 : 0.99);
        for (const b of boxes) if (b.r !== r) expect(meet(box, b.box), `on ${b.r.id}, ${says(r)}`).toBe(false);
        // The King's leg has none.
        for (const { e, f } of foes) if ((e.enemy as string) !== "kings_leg") expect(meet(box, faceOf(e.enemy as string, f)), `on the face of ${f.id} ${e.enemy}, ${says(r)}`).toBe(false);
      }
      // What the words of a card mean is told at the foot of the picture on a desk: it hid the first of three beasts whole (2026-12-23).
      if (!phone) for (const mid of [0.05, 0.5, 0.95]) {
        const means = meansAt(l, l.hand.x + l.hand.w * mid, boxes.map((b) => b.box));
        expect(means.w, "room to read it in").toBeGreaterThan(230);
        expect(means.x, "in the picture").toBeGreaterThan(pic.x + rim);
        for (const { e, f } of foes) expect(means.x + means.w, `clear of ${f.id} ${e.enemy}`).toBeLessThan(f.feet.x - f.before);
        for (const b of boxes) expect(means.x + means.w, `clear of the sign of ${b.r.id}`).toBeLessThan(b.box.x);
      }
    }
  });
});
