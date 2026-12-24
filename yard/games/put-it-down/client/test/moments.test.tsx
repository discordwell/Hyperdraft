// Every moment of a fight is drawn, also those after it is won.

import { expect, test } from "vitest";
import type { Fight, Shown } from "../../fight/beam.ts";
import { door } from "../../fight/door.ts";
import { TRIPS } from "../../fight/foes.ts";
import { landing } from "../../test/landing.ts";
import { FightPage } from "../fight.tsx";
import { RUN, drawn } from "./drawn.tsx";

test("the lift's last trip with somebody still on the lid, who goes home after it", () => {
  // A stranger beat the first boss and the page went empty (12-24).
  const f: Fight = landing([7, 7], [["sitter", 7, 100], ["aunt", 6, 100], ["boy", 1, 80]]);
  f.lift = { gone: TRIPS.length - 1, here: true, since: f.turn };
  f.who[0]!.weight = f.who[1]!.weight = 6;
  const log = door.step(f, door.read(f, "lift:1=5")!).events as readonly Shown[];
  expect(log.slice(-2).map(({ ev }) => ev?.t)).toEqual(["lift", "go"]);
  const run = RUN.fight();
  for (const moment of log) {
    const page = drawn({ w: 1440, h: 800 }, "desk", (props) => <FightPage {...props} model={{ ...props.model, view: { ...props.model.view!, moment } }} />, {}, run);
    expect(page).toContain("data-lift=");
  }
});
