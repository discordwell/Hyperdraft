// The videos (../videos) change a rule of the cage for an act, and three promises stay: what is shown before END TURN is what
// happens (2026-12-28: the text game said the door shuts on two, and it shut on one, beside whoever stays in the cage); the one
// picked holds from the act's first turn to its last fight and pays once for each plaque it reached (2026-12-28); and a run
// begun without them is asked nothing of them (2026-12-27).

import { describe, expect, it } from "vitest";
import type { EventBlock, FlagId, GameState } from "../../../packages/core/src/index.ts";
import { legalActions, newRun, observe, seed } from "../../../packages/core/src/index.ts";
import { makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { turnEnd } from "../mechanics/cage/turn-end.ts";
import { VIDEO_FLAGS, plaquesAt, videoFlag, videosOffered, videosShot } from "../mechanics/cage/videos.ts";
import { PLAQUES } from "../mechanics/cage/videos-numbers.ts";
import type { CageView } from "../mechanics/cage/words.ts";
import type { CageRun, CageState } from "../mechanics/types.ts";
import { VIDEOS } from "../videos/index.ts";
import { act, flat } from "./helpers/cage-fixture.ts";
import type { FoeFightOpts } from "./helpers/foe-fight.ts";
import { foeFight, lineOf, playIn, press, shown } from "./helpers/foe-fight.ts";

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

/** What one act of a run was shot as, what that had counted as the act ended, the turns its rule was missing in, and what it paid by the way. */
type Shoot = { readonly id: string; n: number; readonly without: string[]; readonly paid: Record<(typeof PLAQUES)[number], number> };

/** A whole run that picks another video each act, played by the same player. */
function run(n: number, ids: readonly string[]): readonly Shoot[] {
  const player = makeBot(game, { bot: "greedy" }), acts: Shoot[] = [];
  let s = begun(n, VIDEO_FLAGS.on);
  s = { ...s, run: { ...s.run, hp: 6000, maxHp: 6000 } };
  player.reset();
  while (s.screen.screen !== "over") {
    const obs = observe(game, s), pick = asks(s).find((k) => k.endsWith(ids[acts.length] ?? "")), was = s;
    if (pick !== undefined) acts.push({ id: ids[acts.length]!, n: 0, without: [], paid: { silver: 0, gold: 0, diamond: 0 } });
    s = act(s, pick ?? (obs.legal.some((l) => l.key === MORE) ? MORE : player.decide(obs, publicModel(game, s)).key), game).state;
    if (was.screen.screen !== "encounter") continue;
    // In a room one hand long everybody sleeps, and the video's rule with them. Such a room can give a trophy of its own.
    const shoot = acts.at(-1)!, cage = was.screen.enc.mech!["cage"] as unknown as CageState;
    if (cage.oneHand !== undefined) continue;
    if (cage.video?.id !== shoot.id) shoot.without.push(`${was.screen.enc.caseId}, turn ${was.screen.enc.turn}`);
    if (s.screen.screen === "encounter") continue;
    const kept = s.run.mech!["cage"] as unknown as CageRun, page = s.screen.screen === "reward" ? [...s.screen.queue, ...s.screen.later] : [];
    shoot.n = kept.video!.now!.n;
    shoot.paid.silver += (kept.extra ?? []).filter((x) => x.from === "video").length;
    shoot.paid.gold += page.filter((x) => x.choice === "relicOf").length;
    // What the sign over them goes by (client/views.tsx `ofGoldPlaque`).
    for (const x of page) if (x.choice === "relicOf") expect(kept.video!.now!.gold, `act ${acts.length}`).toEqual(x.relics);
    shoot.paid.diamond += page.filter((x) => x.choice === "card" && "tier" in x && x.tier === "rare").length;
  }
  return acts;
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

  it("holds from the act's first turn to its last fight, and pays once for each plaque it reached", () => {
    const acts = [run(2, ["subscribers-pick", "last-to-leave", "one-more"]), run(3, ["last-to-leave", "subscribers-pick", "one-more"])];
    expect(acts.map((a) => a.length)).toEqual([3, 3]);
    for (const { id, n, without, paid } of acts.flat()) {
      expect(without, id).toEqual([]);
      expect(paid, `${id} at ${n}`).toEqual(Object.fromEntries(PLAQUES.map((p) => [p, plaquesAt(id, n).includes(p) ? 1 : 0])));
    }
    // Each kind of plaque was reached in one of them.
    for (const p of PLAQUES) expect(acts.flat().some((a) => a.paid[p] === 1), p).toBe(true);
  });

  // Regression (2026-12-28): a player aimed the card with ×2 at SCP-966 and it landed once: the second half was the turn's second card to it.
  // And SCP-738, who hands back the first card of a turn, kept it and hit harder, as if it had been played again.
  it("counts a card that works twice as one card", () => {
    const marked: FoeFightOpts = { before: (es, c) => void (c.video = { id: "subscribers-pick", n: 0, marked: Number(Object.keys(es.run.deck)[0]) }) };
    const f = foeFight(["shoes", "monitor"], ["surprise", "surprise"], marked);
    const first = playIn(f, 0, 0), second = playIn(first, 1, 1);
    expect(lineOf(first, 0).inCage).toBe(true);
    // The next card is his second, and that one misses it: its noise in the cage too.
    expect(lineOf(second, 0).panic).toBe(lineOf(first, 0).panic);
    const wish = playIn(foeFight(["gold"], ["duck"], marked), 0);
    expect(wish.signs.map((x) => x.kind)).toEqual(["handsBack"]);
    expect(wish.s.screen.screen === "encounter" && wish.s.screen.enc.piles.hand.map((h) => h.uid)).toEqual(wish.hand);
    // Its second half drives him in, and from in there he hands nothing back: the card said he would.
    const caged = playIn(foeFight([{ key: "gold", fright: 5 }], ["surprise"], marked), 0, 0);
    expect([lineOf(caged, 0).inCage, caged.signs.map((x) => x.kind)]).toEqual([true, []]);
  });

  // Regression (a player, 2026-12-28): the one shot in Act 1 was gone from among them before Act 2, and nothing said why.
  it("is offered or named with the act it was shot in, before each act", () => {
    const [a, b] = Object.keys(VIDEOS) as [string, string];
    for (const [shot, act, says] of [[[], 1, []], [[a], 2, [{ id: a, act: 1 }]], [[a, b], 3, [{ id: b, act: 2 }]], [[a], 3, [{ id: a, act: 2 }]]] as const) {
      const run = { before: [], shot };
      expect(videosShot(run, act)).toEqual(says);
      expect([...videosOffered(run), ...videosShot(run, act).map((x) => x.id)].sort()).toEqual(Object.keys(VIDEOS).sort());
    }
  });

  it("is asked for before anything else, by a run begun with the videos and by no other", () => {
    const on = begun(1, VIDEO_FLAGS.on);
    expect(asks(on)).toHaveLength(Math.min(3, Object.keys(VIDEOS).length));
    expect(legalActions(game, on)).toHaveLength(asks(on).length);
    expect(asks(begun(1))).toEqual([]);
  });
});
