// A run saved by one build and opened by the next (packages/shell/src/game.ts `openEnvelope`; engine.tsx `goesOn`).
// Regression (the harness's reader, 2026-12-22): every new build refused the run its player was in the middle of, and the
// first step of a new run was written over it.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { dealsOf } from "../../../../packages/core/src/index.ts";
import { openEnvelope } from "../../../../packages/shell/src/game.ts";
import { expectOf } from "../../../../packages/shell/src/session/session.ts";
import { game } from "../../content/index.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { families } from "../../mechanics/cage/ops/index.ts";
import { CAGE } from "../../mechanics/types.ts";
import { BOSSES_LATER } from "../acts.ts";
import client from "../index.tsx";
import { goesOn } from "../engine.tsx";
import type { Shape } from "../shape.tsx";
import oneLastFight from "./one-last-fight.json" with { type: "json" };

const { engine } = client;
const EARLIER = "an-earlier-build";
const now = expectOf(client);

/** The slot as a build with other content left it: a run one step in, the first step still there to undo. */
function left(variant: string | null, change: (s: GameState) => GameState = (s) => s): string {
  const fresh = engine.newRun({ seed: 7, difficulty: "hard", variant }, engine.profiles.fresh);
  const old = (s: GameState): GameState => change({ ...s, contentHash: EARLIER });
  const key = engine.legal(engine.observe(fresh))[0]!.key;
  const r = engine.step(fresh, key);
  if (!r.ok) throw new Error(r.reason);
  return JSON.stringify({ v: 2, game: client.ns, schema: engine.schema, contentHash: EARLIER, variant, state: old(r.state), profile: null, kept: null, rec: null, undo: { base: old(fresh), keys: [key] } });
}

describe("a run an earlier build saved", () => {
  it.each([null, ...dealsOf(game).slice(0, 2).map((d) => d.tuning)])("is opened where it stands, with its undo and its deal (%s)", (variant) => {
    const o = openEnvelope<Shape>(left(variant), now);
    if (o.kind !== "ok") throw new Error(`it did not open: ${o.kind === "stale" ? o.why : "no save"}`);
    const state = o.envelope.state as GameState;
    expect(state.run).toEqual((JSON.parse(left(variant)) as { state: GameState }).state.run);
    expect(engine.variantOf(state)).toBe(variant);
    expect(engine.legal(engine.observe(state)).length).toBeGreaterThan(0);
    expect(o.envelope.undo?.keys).toHaveLength(1);
  });

  it("is refused when it holds a card this build has not, or a deal it has not", () => {
    const gone = left(null, (s) => ({ ...s, run: { ...s.run, deck: Object.fromEntries(Object.entries(s.run.deck).map(([k, c]) => [k, { ...c, card: "gone" }])) as never } }));
    expect(openEnvelope(gone, now).kind).toBe("stale");
    expect(goesOn((JSON.parse(left(null, (s) => ({ ...s, run: { ...s.run, tuning: "a-deal-gone" as never } }))) as { state: GameState }).state)).toBeNull();
  });

  // What a newer rule reads may not be in an older fight: core starts it anew (`continueRetired`), and refuses the run where
  // that does not help, for shown it would stop the page at the next press.
  it("goes on in the middle of a fight that lacks what the cage keeps now, and is refused in one that cannot be played on", () => {
    const fight = { ...foeFight([{ key: "fence_walker", in: true }, "monitor"], ["duck"], { bars: 4 }).s, contentHash: EARLIER } as GameState;
    expect(goesOn(fight)).not.toBeNull();
    // The list of the turn's doors and bursts, which nothing on the page reads: the burst at the turn's end writes one down.
    const older = (marks: unknown): GameState => {
      const s = structuredClone(fight) as unknown as { screen: { enc: { mech: Record<string, { marks?: unknown }> } } };
      if (marks === undefined) delete s.screen.enc.mech[CAGE]!.marks;
      else s.screen.enc.mech[CAGE]!.marks = marks;
      return s as unknown as GameState;
    };
    expect(goesOn(older(undefined))).toEqual(goesOn(fight));
    expect(goesOn(older(null))).toBeNull();
  });

  // Regression (the harness's reader, 2026-12-22): 127 of 144 runs of that morning's build lacked `fam.build.off`, which
  // core does not fill, for it lies inside what the cage keeps. Every field of every family, one gone at a time.
  it("goes on in a fight that lacks a field one of the cage's word families keeps now", () => {
    const fight = { ...foeFight(["monitor", "monitor"], ["duck", "duck"], { bars: 4 }).s, contentHash: EARLIER } as GameState;
    const fam = Object.fromEntries(families().map((f) => [f.id, f.fresh()])) as unknown as Record<string, Record<string, unknown>>;
    const holding = (kept: object): GameState => {
      const s = structuredClone(fight) as unknown as { screen: { enc: { mech: Record<string, { fam?: object }> } } };
      s.screen.enc.mech[CAGE]!.fam = kept;
      return s as unknown as GameState;
    };
    const whole = goesOn(holding(fam));
    expect(whole).not.toBeNull();
    const fields = Object.entries(fam).flatMap(([id, kept]) => Object.keys(kept ?? {}).map((k) => [id, k] as const));
    expect(fields).toContainEqual(["build", "off"]);
    for (const [id, k] of fields) expect(goesOn(holding({ ...fam, [id]: Object.fromEntries(Object.entries(fam[id]!).filter(([x]) => x !== k)) })), `${id}.${k}`).toEqual(whole);
  });

  // BRIEF 5.168: "two separate fights". The three saves are of a run of the build before that (one-last-fight.json): at the
  // open door, with SCP-3125, and in the script on the fourth of its turns with one limb come and the second just in.
  it("goes on in the fight it belongs to where its last three were one, and is asked where it stood at the open door", () => {
    const at = (key: "door" | "part" | "script") => goesOn(structuredClone(oneLastFight)[key] as unknown as GameState)!;
    const [first, again] = BOSSES_LATER.cases.last;
    expect(engine.legal(engine.observe(at("door"))).map((l) => l.key as string).sort()).toEqual(["mech:cage:enter", "mech:cage:leave"]);
    for (const [key, id, turn] of [["part", first, 1], ["script", again, 4]] as const) {
      const s = at(key), was = (oneLastFight[key] as unknown as GameState).screen, is = s.screen;
      if (was.screen !== "encounter" || is.screen !== "encounter") throw new Error("not in a fight");
      const { screen } = engine.observe(s);
      expect(screen).toMatchObject({ view: "encounter", case: { id }, mech: { [CAGE]: { gate: { turn } } } });
      expect([is.enc.piles, is.enc.enemies.map((e) => [e.uid, e.hp])]).toEqual([was.enc.piles, was.enc.enemies.map((e) => [e.uid, e.hp])]);
      // It is played to its end from there.
      let t = structuredClone(s);
      for (let n = 0; n < 9 && t.screen.screen === "encounter" && t.screen.enc.caseId === id; n++) {
        t.run.hp = t.run.maxHp = 9999;
        const r = engine.step(t, engine.legal(engine.observe(t)).find((l) => (l.key as string).startsWith("endTurn:"))!.key);
        if (!r.ok) throw new Error(r.reason);
        t = structuredClone(r.state);
        if (key === "part") break;
      }
      if (key === "script") expect(t.screen).toEqual({ screen: "over", result: "won" });
    }
  });
});
