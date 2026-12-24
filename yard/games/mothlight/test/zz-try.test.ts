import { test } from "vitest";
import { writeFileSync } from "node:fs";
import { fight, play, withEnergy } from "./table.ts";
import { legalAction, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
test("x", () => {
  const s = play(withEnergy(fight(["blowout", "fold", "fold"], { room: "1_quay", lit: 3 }), 3), "play:1");
  const r = step(game, s, legalAction(game, s, "endTurn:")!.action) as any;
  writeFileSync("/tmp/try1.json", JSON.stringify(r.events));
});
