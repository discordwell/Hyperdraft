// The hits a laid card's face says and the hits it deals (A4 r2, LN446, LN447): read by the tests that hold the damage
// preview to the fight (preview-is-the-fight.test.tsx, later-fires.test.tsx).

import type { Struck } from "../../mechanics/course/forecast.ts";

/** What a face says one foe takes of it: "Hit 8" once, or as often as its number says ("8×2") or the words after it ("twice."). Null for a face that opens on something else. */
export function saidHit(face: { readonly first?: string | undefined; readonly text: string }): number | null {
  const m = /^Hit (\d+)(?:×(\d+))?$/.exec(face.first ?? "");
  return m === null ? null : Number(m[1]) * Number(m[2] ?? 1) * (/(?:^|, )twice\.$/.test(face.text.split("\n")[0]!) ? 2 : 1);
}

/** What the hits come to on the foe that takes the most of them. */
export function mostOnOneFoe(hits: readonly Struck[]): number {
  const by = new Map<number, number>();
  for (const h of hits) by.set(h.foe, (by.get(h.foe) ?? 0) + h.amount);
  return Math.max(0, ...by.values());
}

/** What is wrong with a laid card's face against the hits it deals: null where it says them, or opens on something else. A digger that hits nobody has dug, and says its words. */
export function wrongHit(face: { readonly first?: string | undefined; readonly text: string }, hits: readonly Struck[], digs: boolean): string | null {
  const said = saidHit(face), deals = mostOnOneFoe(hits);
  if (said === null) return face.first === "" && deals > 0 ? `says no number and deals ${deals}` : null;
  return said === deals || (deals === 0 && digs) ? null : `says ${said} ("${face.first} ${face.text.split("\n")[0]}") and deals ${deals}`;
}
