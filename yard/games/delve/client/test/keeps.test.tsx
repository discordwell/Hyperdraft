// Which keepsake swings on her belt as a hit lands on her (keeps.tsx `partBeats`): each that took something off it, whether a
// foe strikes at his move, beside it or in her Work, and the Leather Apron alone at a snap.

import { expect, it } from "vitest";
import { relicId } from "../../../../packages/core/src/index.ts";
import { cuesOf } from "../../../../packages/shell/src/game.ts";
import { keepsakeId } from "../../mechanics/course/keepsakes.ts";
import type { CourseState } from "../../mechanics/types.ts";
import type { FoePut, Row } from "../../test/helpers/foe-fight.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { cues } from "../beats.tsx";
import { engine } from "../engine.tsx";
import type { DelveState } from "../shape.tsx";
import { KEY } from "../shape.tsx";

const KEEPS = ["hardhat", "pocketmirror", "apron"] as const;
type Keep = (typeof KEEPS)[number];
/** The keepsakes that swing at each hit on her of the turn, in order. */
function swings(foe: FoePut, row: Row, set?: (c: CourseState, foe: number) => void): readonly (readonly Keep[])[] {
  const f = foeFight([foe], row, { lit: true, len: 5, before: (es, c) => (es.run.relics.push(...KEEPS.map((k) => relicId(keepsakeId(k)))), (es.run.hp = es.run.maxHp = 500), set?.(c, es.enc.enemies[0]!.uid)) });
  const from: DelveState = { inner: f.s, row: f.uids.flatMap((uid, at) => (uid === null ? [] : [{ uid: uid as unknown as number, at }])) };
  const r = engine.step(from, KEY.work);
  if (!r.ok) throw new Error(r.reason);
  const before = engine.observe(from), obs = engine.observe(r.state), view = engine.present(from);
  return cuesOf(engine.shown(r.log, before, obs)).flatMap((cue) => {
    if (cue.t !== "event" || cue.event.e !== "hit" || cue.event.target.unit !== "player") return [];
    const gifts = cues.beats(cue, { view, obs, before, level: "light" } as never).flatMap((b) => ("gift" in b ? [(b as { readonly gift: { readonly relic: string } }).gift.relic] : []));
    return [KEEPS.filter((k) => gifts.includes(keepsakeId(k)))];
  });
}

it("at the Watch's spear and the Mason's treads all three, as they go past her walls, and at the move after it the two that take from any hit", () => {
  expect(swings({ key: "watch" }, [null, null, null, null, "pick"])).toEqual([["hardhat", "pocketmirror", "apron"], ["hardhat", "pocketmirror"]]);
  expect(swings({ key: "maren", move: "Break" }, [], (c, foe) => void (c.stones = { 1: foe, 3: foe }))).toEqual([["hardhat", "pocketmirror", "apron"], ["hardhat", "pocketmirror", "apron"], ["hardhat", "pocketmirror"]]);
});

it("at a Miner's pick in her Work the two, and at a wolf's snap the Leather Apron alone", () => {
  expect(swings({ key: "household" }, [])).toEqual([["hardhat", "pocketmirror"]]);
  expect(swings({ key: "wolf" }, ["pick"])).toEqual([["apron"], ["hardhat", "pocketmirror"]]);
});
