// UNDO on Hard with a hard case's lead on the map, which says how hard its first turn hits. Regression (a player,
// 2026-12-24): Big Sal's blow hangs on a hidden roll, and with his lead there no answer to a caller could be taken back,
// though it showed nothing new.

import { expect, it } from "vitest";
import type { ActNo, GameState, LeadId } from "@yard/core";
import { callerNow, caseDef, newRun, observe, seed, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { isUndoable } from "../../src/shared/session/undo.ts";

const start = newRun(noir, { seed: seed(1), difficulty: "hard", profile: NEW_CLIENT_PROFILE });
const DAYS = [2, 3, 4, 5, 6, 7, 8];
const { deal } = start.run;

/** A morning of `act` with `who` at the office and `lead` alone on the map, or null where he never calls. */
function morning(act: ActNo, who: string, lead: LeadId | null): GameState | null {
  const places = { ...deal!.places, [act]: { ...deal!.places[act], callers: [who] } };
  const run = { ...start.run, deal: { ...deal!, places }, act, gold: 300, leads: lead === null ? [] : [{ lead, lastDay: 11, soured: false }] };
  const day = DAYS.find((d) => callerNow(noir, { ...run, day: d })?.id === who);
  return day === undefined ? null : { ...start, screen: { screen: "board" }, run: { ...run, day } };
}

/** Each answer to whoever calls, and whether it goes back. */
const answers = (s: GameState): readonly string[] =>
  observe(noir, s)
    .legal.filter((l) => l.action.t === "mech")
    .map((l) => {
      const r = step(noir, s, l.action);
      return `${l.key} ${r.ok && isUndoable(noir, s, l.action, r.state, r.events) ? "goes back" : "stands"}`;
    });

it("takes an answer to a caller back with any hard case's lead on the map as it does without one", { timeout: 60_000 }, () => {
  const hard = Object.values(noir.content.leads).filter((l) => l.target.kind === "case" && caseDef(noir.content, l.target.case).tier === "elite");
  const seen = new Set<string>();
  for (const act of [1, 2, 3] as const)
    for (const { id: who } of noir.content.callers!.list) {
      const alone = morning(act, who, null);
      if (alone === null) continue;
      const as = answers(alone);
      for (const x of as) seen.add(x);
      for (const { id } of hard) if (noir.content.leads[id]!.act === act) expect(answers(morning(act, who, id)!), `${who}, with ${id}`).toEqual(as);
    }
  // Some of them have shown him what nobody could know, and stand.
  expect([...seen].filter((x) => x.endsWith("goes back")).length).toBeGreaterThan(5);
  expect([...seen].filter((x) => x.endsWith("stands")).length).toBeGreaterThan(1);
});
