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

test("a pull goes through while an explanation is open", () => {
  // It only closed the explanation, the piano stayed level, and somebody ended the turn in the belief that he had thrown (a stranger, 12-24). The shell lets through what is marked so.
  const page = drawn({ w: 844, h: 390 }, "phone", (props) => <FightPage {...props} />, {}, RUN.fight());
  expect(page.match(/<div[^>]* data-end="[01]"[^>]*>/g)!.map((x) => x.includes("data-tip-through"))).toEqual([true, true]);
});

test("what each can carry next turn is a number on a phone, and a row of dots where there is room for one", () => {
  // Two rows of dots, a loss and a count lay over each other between the ends, at the lift (12-24).
  const f: Fight = landing([7, 7], [["sitter", 7, 100]]);
  f.owe = [1, 1];
  const [moment] = door.step(f, door.read(f, "end")!).events as readonly Shown[];
  const run = RUN.fight();
  const owes = (box: { w: number; h: number }, form: "desk" | "phone"): string =>
    drawn(box, form, (props) => <FightPage {...props} model={{ ...props.model, view: { ...props.model.view!, moment: { ...moment!, ev: null } } }} />, {}, run).match(/data-owes="0".*?<\/svg>(.*?)<\/span>/)![1]!.replace(/<[^>]*>/g, "");
  expect([owes({ w: 844, h: 390 }, "phone"), owes({ w: 1440, h: 800 }, "desk")]).toEqual([String(f.rules["his"]! - 1), ""]);
});
