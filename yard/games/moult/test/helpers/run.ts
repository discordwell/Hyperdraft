// Runs of the game through the real `step`, for what lies between two fights; and a run as the page holds it, for how far Undo goes back.

import type { GameState, LegalAction, RunState } from "../../../../packages/core/src/index.ts";
import { createLog, newRun, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import { can, cardOf, does, enc, end, game, inFight, wears } from "./fight.ts";

type Stop = NonNullable<RunState["map"]>["stops"][number];
export const run = (on: RunState["difficulty"] = "hard", n = 11): GameState => newRun(game, { seed: seed(n), difficulty: on });
/** The stop she comes to this one from: one that asks nothing more of her once she has been there. */
const before = (s: GameState, stop: Stop): Stop | undefined => s.run.map!.stops.find((x) => x.to.includes(stop.id) && x.kind !== "event" && (x.kind !== "rest" || stop.kind === "last"));
/** The stops of this kind that she can be brought to. */
export const stops = (s: GameState, kind: string): readonly Stop[] => s.run.map!.stops.filter((x) => x.kind === kind && before(s, x) !== undefined);
/** Walks into this stop from the one before it, with pearls for anything. */
export function into(s: GameState, stop: Stop): GameState {
  const now = structuredClone(s), map = now.run.map!, from = before(s, stop)!;
  Object.assign(now.run, { day: stop.row + 1, gold: 500 });
  Object.assign(map, { at: from.id, taken: [...map.taken, from.id] });
  return does(now, (l) => l.key === `travel:${stop.id}`);
}
export const to = (s: GameState, kind: string): GameState => into(s, stops(s, kind)[0]!);
/** Every foe is at its last, and falls to whatever attack she draws; the turns till then cost her nothing. */
export function win(s: GameState): GameState {
  const { hp } = s.run;
  for (let k = 0; k < 40 && inFight(s); k++) {
    const now = wears(s, 0), hits = ({ action: a }: LegalAction): boolean => a.t === "play" && game.content.cards[cardOf(now, a.card) as never]!.type === "attack", will = can(now, hits);
    for (const e of enc(now).enemies) Object.assign(e, { hp: 1, block: 0 });
    now.run.hp = will ? hp : 9999;
    s = will ? does(now, hits) : end(now);
  }
  return s;
}
/** Leaves what the fight pays lying, up to the map. */
export function onward(s: GameState): GameState {
  for (let k = 0; k < 9 && s.screen.screen !== "board"; k++) s = does(s, (l) => /^(skip|leave)/.test(l.key));
  return s;
}
/** The next fight of the run is this one. */
export function meets(s: GameState, id: string): GameState {
  const now = structuredClone(s);
  startEncounter({ game, state: now, log: createLog(false) }, { caseId: id as never, soured: false, street: null });
  return now;
}
/** The first run made so in which that is so. */
export function first(of: (n: number) => GameState, is: (s: GameState) => boolean): GameState {
  for (let n = 1; n < 100; n++) { const s = of(n); if (is(s)) return s; }
  throw new Error("no run is so");
}
/** A run at an event of the first act, once she has made this choice there. */
export function chose(event: string, choice: number): GameState {
  for (let n = 1; n < 200; n++) for (const stop of stops(run("regular", n), "event")) {
    const at = into(run("regular", n), stop), key = `mech:moult:event:${event}:${choice}`;
    if (can(at, (l) => l.key === key)) return does(at, (l) => l.key === key);
  }
  throw new Error(`no road leads to ${event}`);
}

export type Session = { act(key: string): unknown; legal(): readonly { readonly key: string }[]; obs(): { readonly run: { readonly gold: number }; readonly screen: { readonly view: string } }; undoDepth(): number; undo(): boolean };
/** The run on the page. The client is no part of this project's types, so it is asked for by its address. */
export async function onPage(state: GameState): Promise<Session> {
  const [{ Session: made }, { engine }] = await Promise.all(["../../../../packages/shell/src/session/session.ts", "../../client/engine.tsx"].map((at) => import(new URL(at, import.meta.url).href)));
  return made.fixture({ id: "moult", engine, ns: "moult" }, state, engine.profiles.fresh) as Session;
}
/** Does each of these, the first way that begins so, and says how many steps Undo reaches back after each. */
export const depths = (s: Session, ...all: readonly string[]): number[] => all.map((starts) => {
  const key = s.legal().find((l) => l.key.startsWith(starts))?.key;
  if (key === undefined) throw new Error(`no ${starts} among ${s.legal().map((l) => l.key).join(" ")}`);
  s.act(key);
  return s.undoDepth();
});
/** Takes back all that can be, and says how many steps that was. */
export const back = (s: Session): number => { let n = 0; while (s.undoDepth() > 0 && s.undo()) n++; return n; };
