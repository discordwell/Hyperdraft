// The end of a turn as it is played back (beats.tsx, by the shell's own replay), on every place of the game: all she loses
// comes as a blow with its number, and a fight's end waits for its end: whoever fell lies there before the page turns, and
// so does she.
// Regressions, all seen on film: she was hurt by nobody, her bar ran down as the clock's hammer went up, and the sand of the
// Deep End cost her before it fell (2026-12-23, 24); the page came as a Greedygut met the floor, at Fast while the Cook's lid
// still ran (2026-12-24); it took the place's trick on her last ride for the fight's end (2026-12-23); the Giant and the
// Clock, felled, sat and stood on unhurt: they were told a move that no painted boss knows (2027-01-02).

import { expect, it } from "vitest";
import type { GameEvent, GameState, Observation, View } from "../../../../packages/core/src/index.ts";
import { foldEvents, legalAction, legalActions, observe, playerEvents, playerView, statusTableOf, step } from "../../../../packages/core/src/index.ts";
import type { Beat, Log, MotionLevel, Speed } from "../../../../packages/shell/src/game.ts";
import type { Laid } from "../../../../packages/shell/src/stage/timeline.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { GOES_DOWN } from "../../../../packages/shell/src/stage/timing.ts";
import { game } from "../../content/index.ts";
import { FIGHTS, FIGHT_KEYS, STARTER, fight } from "../../content/keys.ts";
import { heldOf } from "../../mechanics/line/fit.ts";
import { edit, fightOf, read } from "../../test/helpers/fight.ts";
import { tricksFor, unhurt } from "../../test/helpers/spots.ts";
import { cues, endingIn } from "../beats.tsx";
import { ART } from "../shape.tsx";
import type { Shape, SkateObs } from "../shape.tsx";
import { FIG, KINDS } from "../shape.tsx";
import { DIE } from "../skin/below/names.ts";
import { STANDS, isWon } from "../win-print.tsx";
import { paintedFoe } from "../skin/cutouts/foes.ts";
import { paintedAs, sheetOf } from "../skin/cutouts/who.ts";
import { godsOfRun } from "../turn.tsx";

const STATUSES = statusTableOf(game), SPEEDS: readonly (readonly [Speed, factor: number])[] = [["normal", 1], ["fast", 0.5]];
const skate = (o: Observation): SkateObs => ({ ...o, turn: null, gods: godsOfRun(game, o.run.act, null), seized: [], held: heldOf([]) });

/** One end of her turn, played back. */
function ends(s: GameState, key: string, speed: Speed = "normal", level: MotionLevel = "light"): { readonly state: GameState; readonly laid: readonly Laid<Shape>[] } {
  const done = step(game, s, legalAction(game, s, key)!.action);
  if (!done.ok) throw new Error(`${key} was refused`);
  const before = observe(game, s), after = observe(game, done.state), shown = playerEvents(done.events, before, after) as unknown as Log<GameEvent>;
  const fold = (v: View, e: GameEvent): View => foldEvents(v, [{ block: "play", label: "", children: [e] }], STATUSES);
  return { state: done.state, laid: layoutReplay<Shape>(playerView(s), { shown, panels: [] }, { engine: { fold }, cues, obs: skate(after), before: skate(before), timing: { level, reach: () => 0 } }, speed).cues };
}
const endsOf = (s: GameState): string[] => legalActions(game, s).flatMap((l) => (l.action.t === "endTurn" ? [l.key as string] : []));
const has = (c: Laid<Shape>, kind: Beat["beat"]): boolean => c.beats.some((b) => b.beat === kind);
const inFight = (s: GameState): boolean => s.screen.screen === "encounter";
/** With one more card of her hand played, where one can be. */
function plays(s: GameState): GameState | undefined {
  const l = inFight(s) ? legalActions(game, s).find((x) => x.action.t === "play") : undefined, done = l === undefined ? null : step(game, s, l.action);
  return done?.ok === true ? done.state : undefined;
}
/** The fight on Hard, she with a debt and more health than any turn takes. */
const opens = (key: string): GameState => unhurt(fightOf(game, fight(key), [...STARTER, ...STARTER], { difficulty: "hard", act: FIGHTS[key]!.act, debt: (d) => ({ ...d, owed: [{ id: 1, god: "flip", blessing: "edge", act: 1, from: "stash", road: { his: null, marks: [] } }] }) }));

it("shows every loss of hers as a blow with its number, and no number of nothing, on every place", () => {
  const out: string[] = [];
  for (const place of FIGHT_KEYS) for (let s = opens(place), turn = 1; turn <= 3 && inFight(s); turn++) {
    const lined = tricksFor(s, [[5, "spin"], [5, "flip"]]);
    for (const key of endsOf(lined)) {
      const { laid } = ends(lined, key);
      const lost = laid.flatMap(({ cue: c }) => (c.t === "event" && c.event.e === "hp" && c.event.unit.unit === "player" && c.event.delta < 0 ? [-c.event.delta] : []));
      const shown = laid.flatMap((c) => c.beats.flatMap((b) => (b.beat === "hit" && b.who === FIG.hero && !b.blocked ? [b.amount] : [])));
      if (lost.join() !== shown.join()) out.push(`${place}, turn ${turn}, ${key}: she loses ${lost.join()}, and ${shown.join() || "nothing"} is shown`);
    }
    s = ends(s, endsOf(s)[0]!).state;
  }
  expect(out).toEqual([]);
});

it("turns the page once whoever fell last lies there, on every place, at Normal and at Fast", () => {
  for (const place of FIGHT_KEYS) {
    let s = opens(place), was = s, key = "";
    for (let i = 0; i < 20 && inFight(s); i++) {
      // The Collector's floor wants the marks of tricks played, and Same as His is hit by his own kind of trick alone.
      for (let p = plays(s); p !== undefined; p = plays(s)) s = p;
      was = tricksFor(unhurt(s), [[900_000, KINDS[i % KINDS.length]!]]);
      key = endsOf(was).find((k) => k !== "endTurn:ride") ?? legalActions(game, was)[0]!.key;
      s = ends(was, key).state;
    }
    expect(inFight(s), place).toBe(false);
    const kinds = new Map(read(game, was).enc.enemies.map((e) => [FIG.foe(e.uid as number) as string, e.enemy as string]));
    for (const [speed, factor] of SPEEDS) {
      const { laid, state } = ends(was, key, speed), cut = laid.filter((c) => has(c, "cut")), falls = new Map<string, number>();
      expect(cut, `${place}, ${speed}`).toHaveLength(1);
      // He goes over as his health runs out, and is off the board after that.
      for (const c of laid) for (const b of c.beats) if (b.beat === "defeat" && b.how !== "flee" && !falls.has(b.who)) falls.set(b.who, c.at);
      for (const c of laid) for (const b of c.beats) {
        const move = b.beat === "pose" && b.pose === DIE ? DIE : b.beat === "defeat" && b.own !== undefined ? "defeat" : null, enemy = "who" in b ? kinds.get(b.who as string) : undefined, body = enemy === undefined ? null : paintedAs(enemy);
        if (move !== null && body !== null && !body.alone && !body.pair) expect(paintedFoe(ART.foe(enemy!), "", sheetOf(body.sheet)!, body.acts).plays!(move), `${place}: ${enemy!} has a "${move}" of its own`).toBe(true);
      }
      // The owner, 2 January 2027: "remember how I wanted skate graphics for when you win a fight?" Every fight has its picture (win-print.tsx) from its last blow on, and it is off again before the page turns.
      const blow = laid.find((c) => isWon({ ends: endingIn({ ...c, replay: 1 }), obs: skate(observe(game, state)), view: c.view }));
      // The Collector falls for good from the third step of his pool alone, and here he comes back and it is she who is beaten.
      if (observe(game, state).run.hp === 0) expect([place, blow]).toEqual(["a3-deep", undefined]);
      else expect(cut[0]!.at - (blow?.at ?? Number.POSITIVE_INFINITY), `${place}, ${speed}: the picture's time`).toBeGreaterThanOrEqual(STANDS[FIGHTS[place]!.tier] * factor);
      for (const [who, at] of falls) if (kinds.has(who)) expect(cut[0]!.at - at, `${place}, ${speed}: ${kinds.get(who)!} falls`).toBeGreaterThanOrEqual(GOES_DOWN.fall * factor);
    }
    // With motion off no blow is told of as the last: there it is won as the last of them has nothing left, and the page has not turned yet.
    const still = ends(was, key, "normal", "off"), turns = still.laid.findIndex((c) => has(c, "cut"));
    if (observe(game, still.state).run.hp > 0) expect(still.laid.slice(0, turns).some((c) => isWon({ ends: null, obs: skate(observe(game, still.state)), view: c.view })), `${place}, motion off`).toBe(true);
  }
});

it("turns the page once she lies there, on every place, at Normal and at Fast, and takes nothing before that for the end", () => {
  for (const place of FIGHT_KEYS) for (const [speed, factor] of SPEEDS) {
    let s = edit(game, opens(place), (es) => void (es.run.hp = 1));
    for (let i = 0; i < 20 && inFight(s); i++) {
      const { state, laid } = ends(tricksFor(s, [[1, "spin"], [1, "flip"]]), endsOf(s).find((k) => k === "endTurn:ride") ?? endsOf(s)[0]!, speed);
      const over = laid.flatMap((c) => { const e = endingIn({ ...c, replay: 1 }); return e === null ? [] : [{ how: e.how, at: c.at }]; }), cut = laid.filter((c) => has(c, "cut"));
      s = state;
      if (inFight(s)) continue;
      expect(over.map((x) => x.how), `${place}, ${speed}`).toEqual(["lost"]);
      expect(cut.map((c) => c.at - over[0]!.at >= (GOES_DOWN.fall + GOES_DOWN.lies) * factor), `${place}, ${speed}`).toEqual([true]);
    }
    expect(inFight(s), place).toBe(false);
  }
});
