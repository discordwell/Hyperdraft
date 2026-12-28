// The videos (../videos) change a rule of the cage for an act, and two promises stay: what is shown before END TURN is what
// happens (2026-12-28: the text game said the door shuts on two, and it shut on one, beside whoever stays in the cage), and a
// run begun without them is asked nothing of them (2026-12-27).

import { describe, expect, it } from "vitest";
import type { EventBlock, FlagId, GameState } from "../../../packages/core/src/index.ts";
import { legalActions, newRun, observe, seed } from "../../../packages/core/src/index.ts";
import { makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { turnEnd } from "../mechanics/cage/turn-end.ts";
import { VIDEO_FLAGS, videoFlag } from "../mechanics/cage/videos.ts";
import type { CageView } from "../mechanics/cage/words.ts";
import { VIDEOS } from "../videos/index.ts";
import { act, flat } from "./helpers/cage-fixture.ts";
import { press, shown } from "./helpers/foe-fight.ts";

const MORE = "mech:cage:one-more";
const begun = (n: number, ...flags: readonly string[]): GameState => newRun(game, { seed: seed(n), difficulty: n % 2 === 0 ? "hard" : "regular", flags: flags as readonly FlagId[] });
const asks = (s: GameState): readonly string[] => legalActions(game, s).map((l) => l.key).filter((k) => k.startsWith("mech:cage:shoot-"));
/** What the cage says happened, each with its line. */
const heard = (events: readonly EventBlock[]): ReadonlyMap<string, string> => new Map(flat(events).flatMap((e) => (e.e === "mech" && e.by === "cage" ? [[e.ev as string, e.told ?? ""] as const] : [])));
const shutsOn = (lines: readonly string[]): string | undefined => lines.flatMap((x) => /the door shuts on (\w+)/i.exec(x)?.[1] ?? [])[0];

/** Act 1 as one video, played by a simple player who calls one more whenever he can: what was apart, and what his cage said on the way. */
function shot(id: string, n: number): { readonly apart: readonly string[]; readonly met: readonly string[] } {
  const player = makeBot(game, { bot: "greedy" }), apart: string[] = [], met = new Set<string>();
  let s = begun(n, VIDEO_FLAGS.on, videoFlag("first", id));
  // Health for the whole act: a run that ends early shows less.
  s = { ...s, run: { ...s.run, hp: 6000, maxHp: 6000 } };
  player.reset();
  while (s.screen.screen !== "over" && s.run.act === 1) {
    const obs = observe(game, s), key = obs.legal.some((l) => l.key === MORE) ? MORE : player.decide(obs, publicModel(game, s)).key;
    if (s.screen.screen !== "encounter" || obs.screen.view !== "encounter" || !key.startsWith("endTurn")) {
      const now = act(s, key, game);
      for (const ev of heard(now.events).keys()) met.add(ev);
      s = now.state;
      continue;
    }
    const payload = key.endsWith("hold") ? "hold" : "press", f = { game, s, things: [], hand: [] };
    const end = turnEnd(game, s, payload, obs.screen.mech!["cage"] as unknown as CageView, [])!, { lost } = shown(f, payload), then = press(f, payload), came = heard(then.events);
    const says = payload === "press" && end.does === "shut";
    const before = { does: end.does, lost, on: end.does === "shut" ? end.caught.length : null, line: says ? shutsOn(obs.screen.mechLines ?? []) : null, down: end.sits?.down === true, gone: end.sits?.gone !== undefined };
    const after = { does: then.does, lost: then.lost, on: end.does === "shut" ? then.heads : null, line: says ? shutsOn([came.get("shut") ?? ""]) : null, down: came.has("sitsDown"), gone: came.has("sitsOut") };
    if (JSON.stringify(before) !== JSON.stringify(after)) apart.push(`${s.screen.enc.caseId}, turn ${s.screen.enc.turn}, ${payload}: ${JSON.stringify(before)}, then ${JSON.stringify(after)}`);
    for (const ev of came.keys()) met.add(ev);
    s = then.after.s;
  }
  return { apart, met: [...met] };
}

describe("an act shot as a video", () => {
  it.each([
    ["last-to-leave", ["sitsDown", "sitsOut"]],
    ["one-more", ["build:waits", "shut"]],
    ["subscribers-pick", ["worksTwice", "passedOver"]],
  ] as const)("%s is played as it was shown", (id, own) => {
    const acts = [3, 4].map((n) => shot(id, n));
    expect(acts.flatMap((a) => a.apart)).toEqual([]);
    expect(acts.flatMap((a) => a.met)).toEqual(expect.arrayContaining([...own]));
  });

  it("is asked for before anything else, by a run begun with the videos and by no other", () => {
    const on = begun(1, VIDEO_FLAGS.on);
    expect(asks(on)).toHaveLength(Math.min(3, Object.keys(VIDEOS).length));
    expect(legalActions(game, on)).toHaveLength(asks(on).length);
    expect(asks(begun(1))).toEqual([]);
  });
});
