// What the words before a hand say is what letting go does: on every board that is played, for a free hand, one at work and a thing, all over the window (a player let go with "Holds the wreck" before him and had the container, 2026-12-27).
import { expect, it, vi } from "vitest";
import { FIGHTS } from "./boards.ts";
import { rules } from "../client/fight/rules.ts";
import { browser, draw, page, spot } from "./page.ts";

vi.mock("../client/art.ts", () => ({ painted: () => null }));
vi.mock("../client/her-layer.tsx", () => ({ under: () => ({ hold: { append: () => undefined } }) }));
vi.mock("../look/art.ts", async (original) => (await import("./page.ts")).pictures(await original<object>()));
browser();

it.each(FIGHTS.map((f, n) => [`${f.group}${f.phone ? ", phone" : ""}`, f, n] as const))("%s: what is shown is what is done", async (_, { s, phone }, n) => {
  const { stage, done, shows } = await page(s, { phone }), [w, h, top] = phone ? [844, 390, 36] : [1728, 934, 56], wrong: string[] = [], up = [s.arms.find((a) => a.on === null), s.arms.find((a) => a.on !== null), s.things.find((q) => q.home === null), s.foes[0]].flatMap((q) => (q !== undefined && stage.legalFor(q.id).length > 0 ? [q.id] : []));
  // Of all places 20 px apart these boards have a part each, another every time.
  const all = Array.from({ length: Math.floor(w / 20) * Math.floor((h - top) / 20) }, (_, i) => ({ x: 10 + 20 * (i % Math.floor(w / 20)), y: top + 10 + 20 * Math.floor(i / Math.floor(w / 20)) })).filter((_, i) => i % (phone ? 13 : 61) === n % (phone ? 13 : 61));
  for (const id of up) for (const at of all) {
    const from = spot(stage.p(id)); stage.down(from); if (stage.grab === null) { stage.cancel(); break; } stage.move({ x: (from.x + at.x) / 2, y: (from.y + at.y) / 2 }); stage.move(at); draw(1); const shown = stage.aimed;
    // The finger lifts a little beside it.
    stage.up({ x: at.x + 4, y: at.y - 5 }); const did = done.splice(0).join() || null; if (did !== shown) wrong.push(`${id} at ${at.x},${at.y}: shows ${shown}, does ${did}`); stage.cancel(); shows(s);
  }
  stage.dispose(); expect(wrong).toEqual([]);
});

// Seven of eight newcomers wanted to catch a missile over a bay, and none did at the first try: the sky behind it was meant (2026-12-27).
it.each(FIGHTS.map((f) => [`${f.group}${f.phone ? ", phone" : ""}`, f] as const))("%s: every thing that a free hand may take is taken at its middle, at its number and just beside it", async (_, { s, phone }) => {
  const { stage, done, shows, written } = await page(s, { phone }), a = s.arms.find((q) => q.on === null && stage.legalFor(q.id).length > 0), wrong: string[] = []; if (a === undefined) return void stage.dispose(); draw(10);
  const may = new Set(stage.legalFor(a.id).flatMap((m) => (["grab", "move"].includes(m.verb) && s.things.some((q) => q.id === m.to && q.home === null) ? [m.to!] : [])));
  for (const id of may) {
    const p = spot(stage.p(id)), n = String(s.things.find((q) => q.id === id)!.n), number = written().filter((q) => q.s === n).map((q) => ({ x: q.x + q.w / 2, y: q.y + q.h / 2 })).toSorted((u, v) => Math.hypot(u.x - p.x, u.y - p.y) - Math.hypot(v.x - p.x, v.y - p.y))[0], k = phone ? 0.59 : 1;
    // Beside it another may be the nearer one.
    const alone = [...s.things.filter((q) => q.id !== id && q.home === null).map((q) => stage.p(q.id)), ...stage.legalFor(a.id).flatMap((m) => (m.to?.[0] === "x" ? [stage.spot(m) ?? p] : []))].every((q) => Math.hypot(q.x - p.x, q.y - p.y) > 130 * k);
    for (const at of [p, /* and its number, but where another lies nearer: on the Orchard a wreck and a fruit had one middle */ ...(number === undefined || Math.hypot(number.x - p.x, number.y - p.y) > 45 * k || [...may].some((q) => q !== id && Math.hypot(stage.p(q).x - number.x, stage.p(q).y - number.y) < Math.hypot(p.x - number.x, p.y - number.y)) ? [] : [number]), ...(alone ? [{ x: p.x - 34 * k, y: p.y }, { x: p.x + 34 * k, y: p.y }, { x: p.x, y: p.y + 30 * k }, { x: p.x, y: p.y - 30 * k }] : [])]) {
      // Nearer the palm of a hand that takes its orders it is that hand.
      const by = s.arms.find((q) => q.on === id), palm = by === undefined ? undefined : stage.drawn.get(by.id)?.palm; if (by !== undefined && palm !== undefined && rules.orders(s as never, a as never, by as never) && Math.hypot(palm.x - at.x, palm.y - at.y) < Math.hypot(p.x - at.x, p.y - at.y)) continue;
      stage.down(spot(stage.p(a.id))); stage.move({ x: at.x, y: at.y - 40 }); stage.move(at); draw(1); const shown = stage.aimed; stage.up(at); const did = done.splice(0).join(); if (did !== shown || !new RegExp(`^(grab|pass):${a.id}:${id}(:|$)`).test(did)) wrong.push(`${id} ${s.things.find((q) => q.id === id)!.kind} at ${Math.round(at.x - p.x)},${Math.round(at.y - p.y)}: shows ${shown}, does ${did || "nothing"}`); stage.cancel(); shows(s); draw(1);
    }
  }
  stage.dispose(); expect(wrong).toEqual([]);
});
