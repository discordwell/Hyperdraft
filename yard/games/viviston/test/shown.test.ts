// What the words before a hand say is what letting go does: on every board that is played, for a free hand, one at work and a thing, all over the window (a player let go with "Holds the wreck" before him and had the container, 2026-12-27).
import { expect, it, vi } from "vitest";
import { board } from "./board.ts";
import { FIGHTS, keysOf } from "./boards.ts";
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
      // Nearer the palm of a hand, that hand may be meant, and nearer the middle of a ship that is seen there, that ship: one that takes its orders, one of a chain, or one on whose palm the number of the thing lies.
      const near = s.arms.filter((q) => { const palm = stage.drawn.get(q.id)?.palm; return q.on !== null && palm !== undefined && Math.hypot(palm.x - at.x, palm.y - at.y) < Math.hypot(p.x - at.x, p.y - at.y); }).map((q) => `grab:${a.id}:${q.id}`).concat(s.foes.filter((f) => Math.hypot(stage.p(f.id).x - at.x, stage.p(f.id).y - at.y) < Math.hypot(p.x - at.x, p.y - at.y)).map((f) => `grab:${a.id}:${f.id}`));
      stage.down(spot(stage.p(a.id))); stage.move({ x: at.x, y: at.y - 40 }); stage.move(at); draw(1); const shown = stage.aimed; stage.up(at); const did = done.splice(0).join(); if (did !== shown || !(new RegExp(`^(grab|pass):${a.id}:${id}(:|$)`).test(did) || near.includes(did))) wrong.push(`${id} ${s.things.find((q) => q.id === id)!.kind} at ${Math.round(at.x - p.x)},${Math.round(at.y - p.y)}: shows ${shown}, does ${did || "nothing"}`); stage.cancel(); shows(s); draw(1);
    }
  }
  stage.dispose(); expect(wrong).toEqual([]);
});

// Three players in one afternoon, on a desk and on a phone, had a hand go to something beside what they let go of it on (2026-12-27): to a wreck that it had come by on its way to a ship, to the wound under a container and to the container over a wound.
// On every board, for a free hand and one at work: let go of right on the middle of a thing it is that thing, or the hand that has it, whether it comes there at once, slowly, or by way of another thing whose rings had come out; and what was lit last is what happens.
it.each(FIGHTS.map((f, n) => [`${f.group}${f.phone ? ", phone" : ""}`, f, n] as const))("%s: what a hand is let go of on is what it goes to, quickly, slowly and by way of another", async (_, { s, phone }, nth) => {
  const { stage, done, shows } = await page(s, { phone, calm: false }), wrong: string[] = []; draw(20);
  const where = (id: string): { x: number; y: number } | undefined => { const q = id[0] === "w" ? (stage as unknown as { woundAt(i: number): { x: number; y: number } }).woundAt(+id[1]!) : id[0] === "x" ? (stage as unknown as { incoming: ReadonlyMap<string, { x: number; y: number }> }).incoming.get(id) : id[0] === "a" ? (stage.drawn.get(id)?.palm ?? stage.p(id)) : stage.p(id); return q === undefined ? undefined : { x: q.x, y: q.y }; };
  const kin = (id: string): readonly string[] => { const on = s.arms.find((a) => a.id === id)?.on; return [id, ...(on == null ? s.arms.filter((a) => a.on === id).map((a) => a.id) : [on])]; };
  for (const a of [s.arms.find((q) => q.on === null && stage.legalFor(q.id).length > 0), s.arms.find((q) => q.on !== null && stage.legalFor(q.id).some((m) => m.verb === "move" && m.to !== null))]) {
    if (a === undefined) continue; const has = s.things.find((q) => q.id === a.on), full = has !== undefined && !stage.legalFor(has.id).some((m) => m.verb === "stow");
    const goals = [...new Set(stage.legalFor(a.id).flatMap((m) => (["grab", "move", "throw"].includes(m.verb) && m.to !== null && /^[afkcwxs]/.test(m.to) && m.to !== a.on && /* beside another on its own ship it stays where it was (2026-12-24) */ !(a.on !== null && s.arms.some((q) => q.id === m.to && q.on === a.on)) && /* a hand with a full ship behind it is told so */ !(full && s.things.some((q) => q.id === m.to && q.home !== null)) ? [m.to] : [])))].filter((id) => (where(id)?.y ?? 0) > 60);
    /* of many every board has four, another every time */ for (const [i, to] of goals.entries()) { if (goals.length > 4 && (i + nth) % Math.ceil(goals.length / 4) !== 0) continue;
      const p0 = where(to)!, by = [goals[(i + 1 + (nth % 3)) % goals.length]!].filter((q) => q !== to); /* two that lie on one another have one middle */ if (goals.some((q) => q !== to && !kin(to).includes(q) && Math.hypot(where(q)!.x - p0.x, where(q)!.y - p0.y) < 12)) continue;
      for (const way of ["at once", "slowly", ...by]) {
        const from = spot(stage.p(a.id)); stage.down(from); if (stage.grab?.by !== a.id) { stage.cancel(); continue; } const steps = way === "slowly" ? 8 : way === "at once" ? 1 : 4;
        let q = from; if (by.includes(way)) { q = where(way)!; stage.move(q); draw(14, 16); }
        for (let i = 1; i <= steps; i++) { const p = where(to)!; stage.move({ x: q.x + ((p.x - q.x) * i) / steps, y: q.y + ((p.y - q.y) * i) / steps }); if (way !== "at once") draw(way === "slowly" ? 2 : 1, 16); } stage.move(where(to)!); if (way === "slowly") draw(12, 16);
        const lit = way === "at once" ? undefined : stage.aimed; stage.up(where(to)!); draw(2, 16); const did = done.splice(0).join(); stage.cancel(); shows(s); draw(12, 32);
        if (!did.split(":").slice(1).some((x) => x !== a.id && kin(to).includes(x)) || (lit !== undefined && lit !== null && lit !== did)) wrong.push(`${a.id} to ${to} ${by.includes(way) ? `by way of ${way}` : way}: ${did || "nothing"}${lit === undefined ? "" : `, lit ${lit}`}`);
      }
    }
  }
  stage.dispose(); expect(wrong).toEqual([]);
});

// Of seven hands on one ship a finger had the one beside it, for the number of that one, which was not even written, lay on the palm (a player on a phone, 2026-12-28).
it.each([false, true])("every hand is had at its own palm, however many lie on one ship; on a phone: %s", async (phone) => {
  const { s } = FIGHTS.find((f) => f.group === "seven hands on one ship")!, { stage } = await page(s, { phone }); draw(30);
  const palm = (id: string): { x: number; y: number } => spot(stage.drawn.get(id)?.palm ?? stage.p(id)), wrong = s.arms.flatMap((a) => { const had = stage.under(palm(a.id)); return had === a.id ? [] : [`${a.id}: ${had}`]; });
  stage.dispose(); expect(wrong).toEqual([]);
});

// On a phone the place before a bay lies on the shutter behind it, and none of them could be thrown at (a player, 2026-12-28).
it("a container is thrown at every shutter it is brought to, and stands before every bay, on a phone too", async () => {
  const s = board({ hand: ["longNose", "palm"], foes: ["everythingInItsPlace", "station", "station", "station", "station", "station"], things: [{ kind: "crate", n: 7, in: "a0" }], battle: "f1", lights: 30, turn: 2 }), crate = s.things.find((q) => q.kind === "crate" && q.home === null)!.id, to = new Set<string>();
  const { stage, done, shows } = await page(s, { phone: true }); draw(10);
  for (const key of keysOf(s).filter((k) => k.startsWith(`throw:${crate}:`) || k.startsWith(`put:${crate}:`))) for (const dy of /* a shutter at its middle, a place before a bay somewhere in it */ key.startsWith("throw") ? [0] : [0, 10, 20, 30]) {
    const [verb, , id] = key.split(":") as [string, string, string], p = verb === "put" ? (stage as unknown as { frontOf(i: number): { x: number; y: number } }).frontOf(+id) : stage.p(id); stage.down(spot(stage.p(crate))); stage.move({ x: p.x, y: p.y + dy }); draw(1, 16); stage.up({ x: p.x, y: p.y + dy }); if (done.splice(0).includes(key)) to.add(key); stage.cancel(); shows(s); draw(4, 32);
  }
  stage.dispose(); expect(keysOf(s).filter((k) => (k.startsWith(`throw:${crate}:`) || k.startsWith(`put:${crate}:`)) && !to.has(k))).toEqual([]);
});

// As a hand was lifted before five ships the page stood still for fourteen seconds: every place on it was asked for its distance to each of them, several times over (reported 2026-12-27).
it("a hand is lifted and carried over six ships without asking every place on the page for each of them", async () => {
  const { s, phone } = FIGHTS.find((f) => f.group === "muster")!, { stage } = await page(s, { phone }), ships = s.foes.length, asked = vi.spyOn(stage as unknown as { offSeen: () => number }, "offSeen"), from = spot(stage.p(s.arms.find((a) => a.on === null)!.id)); draw(3); asked.mockClear();
  const since = (): number => { const n = asked.mock.calls.length; asked.mockClear(); return n / ships; };
  stage.down(from); stage.move({ x: from.x + 30, y: from.y - 60 }); draw(1); /* every place 8 px apart once would be 23 760 a ship */ expect(since()).toBeLessThan(12000);
  for (let i = 0; i < 6; i++) { stage.move({ x: from.x + 40 + 60 * i, y: from.y - 80 - 40 * i }); draw(1); expect(since()).toBeLessThan(100); }
  stage.dispose();
});
