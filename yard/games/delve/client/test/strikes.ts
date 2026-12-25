// The hits a laid card's face says and the hits it deals (A4 r2, LN446, LN447): read by the tests that hold the damage
// preview to the fight (preview-is-the-fight.test.tsx, later-fires.test.tsx).

import type { Struck } from "../../mechanics/course/forecast.ts";
import { byStruck } from "../../mechanics/course/forecast.ts";

type Said = { readonly first?: string | undefined; readonly text: string };

/** The hit a face says and how often one foe takes it: "Hit 8" once, or as often as its number says ("8×2") or the words after it ("twice."). Null for a face that opens on something else. */
function hitOf(face: Said): { readonly n: number; readonly times: number } | null {
  const m = /^Hit (\d+)(?:×(\d+))?$/.exec(face.first ?? "");
  return m === null ? null : { n: Number(m[1]), times: Number(m[2] ?? 1) * (/(?:^|, )twice\.$/.test(face.text.split("\n")[0]!) ? 2 : 1) };
}
/** What a face says one foe takes of it. */
export const saidHit = (face: Said): number | null => ((hit) => (hit === null ? null : hit.n * hit.times))(hitOf(face));

/** What the hits come to on the foe, or the piece of one, that takes the most of them. */
export function mostOnOneFoe(hits: readonly Struck[]): number {
  return Math.max(0, ...byStruck(hits).map((all) => all.reduce((n, h) => n + h.amount, 0)));
}

/** What is wrong with a laid card's face against the hits it deals: null where it says them, or opens on something else. A digger that hits nobody has dug, and says its words. */
export function wrongHit(face: Said, hits: readonly Struck[], digs: boolean): string | null {
  const said = hitOf(face), deals = mostOnOneFoe(hits);
  if (said === null) return face.first === "" && deals > 0 ? `says no number and deals ${deals}` : null;
  // Of two hits the first may fell its foe: the second lands on the next one, who may take less of it, or on nobody. Every foe may fall to the first of a hit on all of them.
  const cut = hits.length > 0 && byStruck(hits).every((all) => all.length <= said.times) && hits.every((h) => h.amount === said.n || (h.amount < said.n && (h.foe !== hits[0]!.foe || h.piece !== hits[0]!.piece)));
  return said.n * said.times === deals || cut || (deals === 0 && digs) ? null : `says ${said.n * said.times} ("${face.first} ${face.text.split("\n")[0]}") and deals ${deals}`;
}
