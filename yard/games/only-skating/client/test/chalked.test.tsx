// The numbers a place has written on it (chalked.ts), and those on a boss's own things: they are how the rule is read, so
// nothing of the page lies on one, on any form: no sign of a foe, none at the page's corner, not the rule in words nor who
// is next, nor the kerb; and each is on the page whole. The Giant's hammers have hammers.test.tsx.
// Regression (2026-12-24, the Bell Tower by thumb, somebody new): the third bell's number hung behind the map's sign.
import { describe, expect, it } from "vitest";
import type { DesignBox, Rect } from "../../../../packages/shell/src/game.ts";
import { boxFor, boxOf } from "../../../../packages/shell/src/layout/screens.ts";
import { game } from "../../content/index.ts";
import { STARTER, fight } from "../../content/keys.ts";
import { fightOf } from "../../test/helpers/fight.ts";
import { spotFight } from "../../test/helpers/spots.ts";
import { spotKeys } from "../../mechanics/line/spots.ts";
import { chalkedRects } from "../chalked.ts";
import { endsOn, overHead } from "../fight.tsx";
import client from "../index.tsx";
import { cornerSizes } from "../margins.ts";
import { nextFrom } from "../next-in.tsx";
import { overRows } from "../phone/fight.tsx";
import type { FightLayout, Shape, SkateObs } from "../shape.tsx";
import { BLOW_H, DRAWN_SHARE, FEET_DROP, FORMS_LAID, mechOf } from "../shape.tsx";
import { saidOn } from "../spot-sign.tsx";
import { encounterOf, inPlayRect, layoutFor } from "../table.tsx";
import { unitOf } from "../unit.ts";

const PHONES = [[844, 390], [750, 340], [932, 430]] as const, DESKS = [[1728, 934], [1440, 900], [1280, 720]] as const;
const phoneAt = (w: number, h: number): DesignBox => { const b = boxOf({ w, h }, FORMS_LAID); if (!b.ok) throw new Error(`${w}x${h} draws no box`); return b.box; };
const deskAt = (w: number, h: number): DesignBox => { const b = boxFor({ w, h }, "desk", true); if (!b.ok) throw new Error(`${w}x${h} draws no box`); return b.box; };
const GODS = ["spin", "flip", "hands", "grind"] as const;
const meet = (a: Rect, b: Rect): boolean => a.x < b.x + b.w - 0.5 && b.x < a.x + a.w - 0.5 && a.y < b.y + b.h - 0.5 && b.y < a.y + a.h - 0.5;

/** What stands over each of them who stands, as wide as it is drawn. */
function signsOver(l: FightLayout, o: SkateObs, W: number): readonly Rect[] {
  const enc = encounterOf(o)!, { costs, moves, lost, stops } = endsOn(o, enc, null, { theirs: false, line: null, ride: false, thing: false, foe: null });
  const { does } = overRows(l, enc.enemies.map((e) => ({ uid: e.uid as number, intent: overHead(e, enc, { costs, lost, moves }), over: costs.blows.get(e.uid as number), stops: stops.has(e.uid as number) })), W);
  return [...does.values()].filter((d) => d.wide > 0).map((d) => ({ x: d.x - d.wide / 2, y: d.foot - d.high, w: d.wide, h: d.high }));
}

describe("the numbers a place has written on it", () => {
  it.each([...PHONES.map((s) => [...s, "phone"] as const), ...DESKS.map((s) => [...s, "desk"] as const)])("have nothing of the page on them at %d by %d", (w, h, form) => {
    const box = form === "phone" ? phoneAt(w, h) : deskAt(w, h), W = box.size.w, corner = cornerSizes(W, form === "phone"), wrong: string[] = [];
    let looked = 0;
    for (const key of spotKeys()) {
      const o = client.engine.observe(spotFight(key) as Shape["state"]) as SkateObs, l = layoutFor(box, encounterOf(o)!), trick = mechOf(o)!.line.spot.trick!, said = saidOn(trick, box, l);
      // The number of the bell is as high as its letters; the line of them is a little higher.
      const numbers = chalkedRects(key, l, form).map((r) => ({ ...r, y: r.y + 1, h: r.h - 1 }));
      looked += numbers.length;
      const over: readonly (readonly [string, Rect])[] = [
        ["the corner", { x: corner.x, y: 0, w: W - corner.x, h: corner.foot }],
        ["the rule", { x: 0, y: 0, w: said.end, h: said.foot }],
        ...(form === "phone" ? signsOver(l, o, W).map((r) => ["a foe's sign", r] as const) : [["who is next", { x: nextFrom(box), y: 0, w: W - nextFrom(box), h: 48 * unitOf(box) }] as const]),
        ["the Styles in play", inPlayRect(l, box, false, 0, chalkedRects(key, l, form))],
      ];
      for (const [i, n] of numbers.entries()) {
        if (n.x < 0 || n.y < 0 || n.x + n.w > W || n.y + n.h > l.kerb.y) wrong.push(`${key}: number ${i + 1} is not on the stage whole`);
        for (const [what, r] of over) if (r.w > 0 && meet(n, r)) wrong.push(`${key}: ${what} ${JSON.stringify(r)} lies on number ${i + 1} ${JSON.stringify(n)}`);
        for (const [j, m] of numbers.entries()) if (j > i && meet(n, m)) wrong.push(`${key}: number ${j + 1} lies on number ${i + 1}`);
      }
    }
    expect(wrong).toEqual([]);
    expect(looked).toBeGreaterThan(8);
  });

  // Regression (2026-12-24, the same place at a desk with one Bailiff, somebody new): the men had moved up for him and the numbers had not.
  it.each([0, 1, 4])("hang over the men their bells fall on, on every form, with %d debts come for", (owed) => {
    const s = fightOf(game, fight("a1-bells"), STARTER, { seed: 1, act: 1, difficulty: "hard", debt: (r) => ({ ...r, owed: GODS.slice(0, owed).map((god, i) => ({ id: i + 1, god, blessing: null, act: 1, from: "foe" as const })), nextId: 9 }) });
    const o = client.engine.observe(s) as SkateObs;
    for (const box of [...PHONES.map(([w, h]) => phoneAt(w, h)), ...DESKS.map(([w, h]) => deskAt(w, h))]) {
      const l = layoutFor(box, encounterOf(o)!), men = [1, 2, 3].map((uid) => l.foes.find((f) => f.uid === uid)!), numbers = chalkedRects("a1-bells", l, box.form);
      expect(numbers.map((r) => Math.round(r.x + r.w / 2))).toEqual(men.map((f) => Math.round(f.feet.x)));
      // Over what he will do, and not on it.
      if (box.form === "desk") for (const [i, r] of numbers.entries()) expect(r.y + r.h, `${box.size.w} wide, bell ${i + 1}`).toBeLessThanOrEqual(men[i]!.intent.y - BLOW_H * l.u + 1);
    }
  });
});

// skin/clock.ts `DIAL`: how far up the tower the middle of its face is and how far it reaches, in shares of its height.
describe("the Town Clock's face", () => {
  it.each(PHONES)("has the hour on it clear of the corner and of what it does, at %d by %d", (w, h) => {
    const box = phoneAt(w, h), o = client.engine.observe(spotFight("a1-clock") as Shape["state"]) as SkateObs, l = layoutFor(box, encounterOf(o)!), f = l.foes[0]!, drawn = f.height * DRAWN_SHARE, r = (264 / 1208) * drawn;
    const face = { x: f.feet.x + (47 / 1208) * drawn, y: f.feet.y - FEET_DROP * drawn - (844 / 1208) * drawn, r }, corner = cornerSizes(box.size.w, true);
    for (const s of [...signsOver(l, o, box.size.w), { x: corner.x, y: 0, w: box.size.w - corner.x, h: corner.foot }]) {
      const off = Math.hypot(Math.max(s.x - face.x, 0, face.x - s.x - s.w), Math.max(s.y - face.y, 0, face.y - s.y - s.h));
      expect(off, JSON.stringify([face, s])).toBeGreaterThan(face.r);
    }
  });
});
