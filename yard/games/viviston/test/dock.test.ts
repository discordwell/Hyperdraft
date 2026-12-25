// A dock in the new look: faults that were met in play, 2026-12-23.

import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { loadClientWith } from "../../../packages/shell/node/load.ts";
import { portals, readsStores } from "../../../packages/shell/node/marked.ts";
import { faceOf } from "../client/face.ts";
import { CARDS } from "../content/cards.ts";
import { OVER_HER, shapeOf } from "../look/dock-lay.ts";
import { listed } from "../look/list-lay.ts";
import { partIn } from "../look/parts.ts";

/** Everything that is painted in a hand, as a dock 1 high holds it out. */
const held = Object.keys(CARDS).flatMap((id) => { const shape = shapeOf(id); return shape === null ? [] : [{ id, shape }]; });

describe("a list of her parts, where one is chosen or only looked at", () => {
  const ids = Object.keys(CARDS);
  // With an Offering Hand among them a phone's list had no places at all, and the page broke (2026-12-24).
  it.each([["phone", 844, 390, 40], ["desk", 1440, 900, 54]] as const)("every hand has a place, however wide its picture is: %s", (form, w, h, bar) => {
    const says = ids.map((id) => { const hand = partIn(id)?.hand; return { ...faceOf({ id, way: "own" }), broad: hand === undefined ? 0.8 : hand.w / (hand.heel ?? hand.wrist.y - 135) }; });
    expect(Math.max(...says.map((c) => c.broad))).toBeGreaterThan(3);
    for (const one of says) expect(listed({ form, size: { w, h } }, [{ cells: [one] }], bar).cells, one.name).toHaveLength(1);
  });
});

let look: typeof import("./drawn.tsx");
beforeAll(async () => { readsStores(); ({ other: look } = await loadClientWith<typeof look>(readManifest("viviston"), join(import.meta.dirname, "drawn.tsx"), undefined, [portals()])); }, 120_000);
// 2026-12-24: at 712x325 "Undock" lay over the last hand, and the second row over her.
it.each([[932, 430], [844, 390], [740, 360], [712, 325], [667, 375]] as const)("on a phone of %i by %i both rows of a dock end over her and over its last button, and all that is offered is on the page", (w, h) => {
  const { BARE, phone } = look, part = ({ id }: { readonly id: string }) => { const { name, text, way } = faceOf({ id, way: "own" }); return { name, way, says: [text], price: 3, shape: shapeOf(id) ?? BARE.plain }; };
  const others = [{ name: "One part grows further", says: ["You choose which, and which of its two ways."], price: 2, shape: BARE.surgery }, { name: "+18 blood", says: ["That makes 58 of 70."], price: 2, shape: BARE.blood }, { name: "Leave a part here", says: ["Only a part that joined on the way leaves a cubicle free."], price: 2, shape: BARE.home }];
  const who = { name: "Samira Haddad", says: ["One more place: a hand more each turn.", "The smallest wreck kept from a fight does not pay, held or stowed."], price: 3, person: "fatoumata" }, off: string[] = [];
  for (let i = 0; i + 4 <= held.length; i++) for (const four of [held.slice(i, i + 4).map(part), [...held.slice(i, i + 3).map(part), who]]) {
    const { rows, places, highs, stand } = phone([...four, ...others], { form: "phone", size: { w, h } } as never), ends = 40 + highs.reduce((n, x) => n + x + 11, -4);
    if (ends > stand.y - OVER_HER * stand.w || ends > h - 50) off.push(`${rows[0]![0]!.name} and three more end at ${Math.round(ends)}, she begins at ${Math.round(stand.y - OVER_HER * stand.w)}`);
    for (const row of places) { const end = row.at(-1)!; if (row[0]!.left < 0 || end.left + end.wide > w + 0.5) off.push(`${four[0]!.name}: a row goes from ${row[0]!.left} to ${end.left + end.wide}`); }
  }
  expect(off).toEqual([]);
});

