// Where the things stand that she holds after a fight.

import { expect, it } from "vitest";
import { layOf } from "../client/hold-lay.ts";
import { CARDS } from "../content/cards.ts";
import { layOf as inTheNewLook } from "../look/hold-lay.ts";
import { HOLD } from "../look/holds.ts";
import { partIn, standsIn, pieceIn } from "../look/parts.ts";
import { wideOf } from "../look/slim.ts";

/** These are plain hands, or have no piece on her strip yet. */
const PLAIN = new Set(["palm", "finger", "newborn"]);

it.each([["as it is", layOf], ["in the new look", inTheNewLook]] as const)("%s, each thing of the wreck that is up has a hand of its own, and whatever waits is in another, with five arms", (_, layOf) => {
  const parts = ["a", "b", "c"].map((id) => ({ id, level: 0, way: null })) as never;
  for (const [form, size] of [["desk", { w: 1665, h: 900 }], ["phone", { w: 844, h: 390 }]] as const) for (const waits of [[], [1], [1, 2], [1, 2, 3]]) {
    const { up, waiting } = layOf({ form, size }, Array.from({ length: 4 }, () => ({ foe: "picket", parts })), 0, waits, 5);
    const arms = up.map((t) => t.arm);
    expect(new Set(arms).size).toBe(4);
    expect(arms).toEqual([...arms].sort());
    expect(waiting).toHaveLength(waits.length);
    for (const t of waiting) expect(arms).not.toContain(t.arm);
    for (const t of [...up, ...waiting]) { expect(t.all.x - t.all.w / 2).toBeGreaterThanOrEqual(0); expect(t.all.x + t.all.w / 2).toBeLessThanOrEqual(size.w); expect(t.all.y + t.all.h / 2).toBeLessThanOrEqual(size.h); }
  }
});

const EVERY = [{ form: "desk", size: { w: 1728, h: 934 } }, { form: "desk", size: { w: 1280, h: 692 } }, { form: "phone", size: { w: 844, h: 390 } }] as const, card = (id: string) => ({ id, level: 0, way: null }) as never;
it("every hand that holds an offer out is as large as the next one, and nothing of two offers lies on one another (2026-12-23)", () => {
  // Hostage Line's hand was twice as large as Long Lance's.
  const painted = Object.keys(CARDS).filter((id) => partIn(id) !== null), said: string[] = [];
  for (const box of EVERY) for (const [i, id] of painted.entries()) for (const waits of [[], [1, 2]]) {
    const offers = [id, painted[(i + 7) % painted.length]!], { up } = inTheNewLook(box, Array.from({ length: 3 }, () => ({ foe: "picket", parts: offers.map(card) })), 0, waits, 5), at = `${offers} ${box.size.w} ${waits}`;
    const palms = up.map((t) => t.dot * (t.card === null ? wideOf(HOLD) : partIn(t.card.id)!.hand.knuckles)), most = Math.max(...palms);
    // On a phone there is no room for the longest of them, whose hand is painted very small.
    if (Math.min(...palms) < 0.7 * most && !(box.form === "phone" && offers.includes("longNose"))) said.push(`${at}: ${palms.map(Math.round)}`);
    for (const [n, next] of up.slice(1).entries()) expect(next.all.x - next.all.w / 2, at).toBeGreaterThanOrEqual(up[n]!.all.x + up[n]!.all.w / 2);
    expect(up.at(-1)!.all.x + up.at(-1)!.all.w / 2, at).toBeLessThanOrEqual(box.size.w);
  }
  expect(said).toEqual([]);
});
it("no two parts are held out as the same picture: Cradle, Scar Bud and Submission Hold were three times one plain hand (2026-12-23)", () => {
  const seen = Object.keys(CARDS).filter((id) => !PLAIN.has(id) && !standsIn(id)).map((id) => partIn(id)?.src ?? pieceIn(id) ?? id);
  expect(seen.filter((src, i) => seen.indexOf(src) !== i)).toEqual([]);
});
