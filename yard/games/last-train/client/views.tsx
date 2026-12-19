// The pages (packages/shell/src/game.ts `Views`), joined from the units that draw them (the contract, contract.md
// "Who draws what"): the title and its logos (title.tsx), the chart of the line between fights (chart.tsx), the fight
// over the stage (fight.tsx, scene.tsx), the pages between fights, the act seams and the ending (pages.tsx). Every legal
// action has one control on its page (gestures.tsx). A unit that needs this changed writes it in its notes.

import { createElement } from "react";
import type { View, ViewProps, Views } from "../../../packages/shell/src/game.ts";
import { RunPage, layerOf } from "./chart.tsx";
import { Fight, fightKeys } from "./fight.tsx";
import { DeckDrawer, Ending, Rest, Reward, Shed, Shop, over, route } from "./pages.tsx";
import { stageScene } from "./scene.tsx";
import type { Shape } from "./shape.tsx";
import { NewRunPage, Title } from "./title.tsx";
import { PhoneEnding, PhoneNewRun, PhoneRest, PhoneReward, PhoneShed, PhoneShop, PhoneTitle } from "./phone/views.tsx";

/**
 * A page drawn by its form (the YARD kit, last-train-phone, 2026-12-19): the desk's view as it was, and on a phone's box
 * the phone's (phone/views.tsx). A function component adds nothing to the page's markup.
 */
function byForm(desk: View<Shape>, phone: View<Shape>): View<Shape> {
  const View = (p: ViewProps<Shape>) => createElement(p.box.form === "phone" ? phone : desk, p);
  View.displayName = desk.displayName ?? desk.name;
  return View;
}

export const views: Views<Shape> = {
  title: byForm(Title, PhoneTitle),
  // The new-run page on the title's poster (early slice, verifier r1 finding 6).
  newRun: byForm(NewRunPage, PhoneNewRun),
  run: RunPage,
  layer: layerOf,
  fight: Fight,
  reward: byForm(Reward, PhoneReward),
  rest: byForm(Rest, PhoneRest),
  // The services by the pack's screen names: the Cash Cow's shop (`fence`) and the engine shed (`study`).
  services: { fence: byForm(Shop, PhoneShop), study: byForm(Shed, PhoneShed) },
  ending: byForm(Ending, PhoneEnding),
  drawers: { deck: DeckDrawer },
  route,
  over,
  stage: stageScene,
  keys: fightKeys,
};
