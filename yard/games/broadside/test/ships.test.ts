// Whoever has beaten a captain at the end of an act can set out in his ship from the next run on. "if you beat the boss (actboss, maybe
// miniboss), you get to start in the starter version" (the owner, 27 December 2026).
import { expect, test } from "vitest";
import { engine } from "../client/engine.ts";
import { run } from "../content/run.ts";

test("the ship of a captain is there after the run in which he was beaten, won or lost, and stays; before that nobody is offered it", () => {
  const { fresh, afterRun, parse } = engine.profiles, begun = run.start(5, "hard"), offered = (p: ReturnType<typeof parse>): string[] =>
    engine.legal(engine.newRun({ seed: 5, difficulty: "hard", variant: null }, p)).map((k) => k.key).filter((k) => k.startsWith("ship:"));
  expect(offered(fresh)).toEqual([]);
  const [id, { beaten }] = Object.entries(run.starters)[0]!, met = (left: number) => ({ ...begun, log: [{ act: 0, at: 10, id: beaten, kind: "end", before: 12, left }] }) as unknown as typeof begun;
  expect(offered(afterRun(fresh, met(0), "lost"))).toEqual([]);
  const has = parse(JSON.parse(JSON.stringify(afterRun(fresh, met(4), "lost"))));
  expect(offered(has)).toContain(`ship:${id}`);
  expect(offered(afterRun(has, begun, "lost"))).toContain(`ship:${id}`);
});
