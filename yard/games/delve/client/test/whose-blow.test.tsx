// The foe that strikes on the page is the one whose blow it is (beats.tsx `actorOf`), whoever was felled, woken or moved in the
// same Work. Regression, 2026-12-24: the acts were counted off against the row as it stood, so with one called in front of him
// The King's blow of 110 was struck by a Hall Miner.

import { describe, expect, it } from "vitest";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { CRACKS, RISE } from "../../content/statuses.ts";
import type { FoePut, Row } from "../../test/helpers/foe-fight.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { cues } from "../beats.tsx";
import { engine } from "../engine.tsx";
import type { DelveEvent, DelveState, Shape } from "../shape.tsx";
import { HERO, KEY, foeFigure } from "../shape.tsx";

const flat = (x: DelveEvent | { readonly children: readonly unknown[] }): DelveEvent[] => ("children" in x ? (x.children as DelveEvent[]).flatMap(flat) : [x]);

/** Whose turn it is on the page in each act after a Work, and who strikes her; beside them who stands there in the rules, in order, of the foes there were, and whose the blows are: each foe has a Rise of its own, by which its blow is known. */
function acted(foes: readonly FoePut[], row: Row, { sleeps, cracked }: { readonly sleeps?: true; /** So many Cracks on the first of them. */ readonly cracked?: number } = {}) {
  const f = foeFight(foes, row, { lit: true, len: 4, meadow: true, ...(sleeps ? { sleeps } : {}), before: (es) => {
    es.run.hp = es.run.maxHp = 999;
    es.enc.enemies.forEach((e, i) => void Object.assign(e.statuses, { [RISE]: 20 * (i + 1), ...(i === 0 && cracked !== undefined ? { [CRACKS]: cracked } : {}) }));
  } });
  const s: DelveState = { inner: f.s, row: f.uids.flatMap((uid, at) => (uid === null ? [] : [{ uid: uid as unknown as number, at }])) };
  const before = engine.observe(s), r = engine.step(s, KEY.work);
  if (!r.ok) throw new Error("the Work was refused");
  const after = engine.observe(r.state);
  const laid = layoutReplay<Shape>(engine.present(s), { shown: engine.shown(r.log, before, after), panels: [] }, { engine: { fold: engine.fold }, cues, obs: after, before, timing: { level: "light", reach: () => 0 } } as never, "normal").cues;
  const acts = laid.flatMap(({ cue, beats }) => (cue.t === "block" && cue.edge === "start" && cue.block.block === "enemyAct" ? [{ block: cue.block, beats }] : []));
  const stands = after.inner.screen.view === "encounter" ? after.inner.screen.enemies.map((e) => e.uid as number) : [];
  return {
    turns: acts.flatMap((a) => a.beats.flatMap((b) => (b.beat === "turn" ? [b.who] : []))),
    strikes: acts.flatMap((a) => a.beats.flatMap((b) => (b.beat === "attack" && b.at.includes(HERO) ? [b.who] : []))),
    blows: acts.flatMap((a) => flat(a.block).flatMap((e) => (e.e === "hit" && e.target.unit === "player" ? [foeFigure(f.foes[Math.floor(e.amount / 20) - 1]!)] : []))),
    foes: f.foes.map(foeFigure),
    stands: stands.map(foeFigure),
  };
}

describe("whose turn it is, and who strikes her", () => {
  const WOLF: FoePut = { key: "wolf", move: "Bite", hp: 90, full: 90 };
  it("is each foe's that is left, with the first of the row felled in the Work", () => {
    const { turns, strikes, blows, foes, stands } = acted([{ ...WOLF, hp: 1 }, WOLF, WOLF, WOLF], ["pick"]);
    expect(stands).toEqual(foes.slice(1));
    expect(turns).toEqual(stands);
    expect([strikes, blows]).toEqual([[foes[1]], [foes[1]]]);
  });
  it("is the next one's after the first has gone down to his Cracks as his turn came", () => {
    const { turns, strikes, blows, foes, stands } = acted([{ ...WOLF, hp: 5 }, WOLF, WOLF], ["brace"], { cracked: 9 });
    expect(stands).toEqual(foes.slice(1));
    expect(turns).toEqual(foes);
    expect(strikes).toEqual(blows);
  });
  it("is not his whom the Work's noise has woken, though he stands in front of the three", () => {
    const { turns, strikes, blows, foes, stands } = acted([WOLF, WOLF, WOLF], ["brace", "brace", "mattock"], { sleeps: true });
    expect(stands.slice(1)).toEqual(foes);
    expect(turns).toEqual(foes);
    expect([strikes, blows]).toEqual([[foes[0]], [foes[0]]]);
  });
  it("goes round with a ring of Standing Stones that a hit has turned", () => {
    const { turns, foes, stands } = acted([{ key: "ringstone" }, { key: "ringstone" }, { key: "ringstone" }], ["pick"]);
    expect(stands).toEqual([foes[1], foes[2], foes[0]]);
    expect(turns).toEqual(stands);
  });
});
