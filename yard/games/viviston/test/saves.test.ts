// A run that was saved goes on in the next build. Any word that changed made it "from another version", and the next run
// was written over it (2026-12-22). The runs in fixtures/ are the test player's, saved by that commit's own code.

import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { ENVELOPE_VERSION, namespaceOf } from "../../../packages/shell/src/game.ts";
import { memoryStore, readSlot, writeSlot } from "../../../packages/shell/src/session/save.ts";
import { expectOf } from "../../../packages/shell/src/session/session.ts";
import { type Shape, engine } from "../client/engine.ts";
import { profiles } from "../client/streak.ts";
import { run } from "../content/index.ts";
import type { RunState } from "../rules/types.ts";

const game = { id: "viviston", ns: namespaceOf("viviston"), engine };
const old = JSON.parse(readFileSync(new URL("./fixtures/saves-493ad4aca.json", import.meta.url), "utf8")) as { readonly hash: string; readonly saves: Readonly<Record<string, RunState>> };
/** What the page finds when that run lies in the slot. */
const opened = (state: RunState) => {
  const store = memoryStore();
  writeSlot<Shape>(store, { v: ENVELOPE_VERSION, game: game.ns, schema: engine.schema, contentHash: old.hash, variant: null, state, profile: profiles.fresh, kept: null, rec: null, undo: null } as Parameters<typeof writeSlot<Shape>>[1]);
  return readSlot<Shape>(store, expectOf<Shape>(game));
};

test.each(Object.entries(old.saves))("a run saved by an older build stands where it stood, and goes on: %s", (_what, state) => {
  expect(old.hash).not.toBe(engine.contentHash(null));
  const slot = opened(state);
  if (slot.kind !== "ok") throw new Error(slot.kind);
  expect(slot.envelope.state).toEqual(state);
  let s: RunState = slot.envelope.state, dice = 7;
  for (let i = 0; i < 60 && run.ended(s) === null; i++) {
    const { legal } = run.observe(s);
    dice = (dice * 48271) % 2147483647;
    const r = run.step(s, legal[dice % legal.length]!.key);
    if (!r.ok) throw new Error(r.why);
    s = r.state;
  }
});

test("one that names what is no longer there is refused, whatever it is", () => {
  const { "3 fight boss late": fight, "1 chart": chart } = old.saves as Readonly<Record<string, RunState>>;
  const broken: ((s: any) => void)[] = [(s) => { s.deck[0].id = "gone"; }, (s) => { s.people = [{ id: "gone", counts: {} }]; }, (s) => { s.arms[0] = "gone"; }, (s) => { s.chart.stops.find((x: any) => x.group !== null).group = "gone"; }];
  for (const harm of broken) { const s = structuredClone(chart); harm(s); expect(opened(s as RunState).kind).toBe("stale"); }
  for (const harm of [(s: any) => { s.place.fight.foes[0].kind = "gone"; }, (s: any) => { s.place.fight.deck[0].card = "gone"; }]) { const s = structuredClone(fight); harm(s); expect(opened(s as RunState).kind).toBe("stale"); }
  expect(opened({} as RunState).kind).toBe("stale");
});
