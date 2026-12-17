// The pages (packages/shell/src/game.ts `Views`), joined from the units that draw them (the contract, contract.md
// "Who draws what"): the title and its logos (title.tsx), the chart of the line between fights (chart.tsx), the fight
// over the stage (fight.tsx, scene.tsx), the pages between fights, the act seams and the ending (pages.tsx). Every legal
// action has one control on its page (gestures.tsx). A unit that needs this changed writes it in its notes.

import type { Views } from "../../../packages/shell/src/game.ts";
import { RunPage, layerOf } from "./chart.tsx";
import { Fight, fightKeys } from "./fight.tsx";
import { DeckDrawer, Ending, Rest, Reward, Shed, Shop, over, route } from "./pages.tsx";
import { stageScene } from "./scene.tsx";
import type { Shape } from "./shape.tsx";
import { NewRunPage, Title } from "./title.tsx";

export const views: Views<Shape> = {
  title: Title,
  // The new-run page on the title's poster (early slice, verifier r1 finding 6).
  newRun: NewRunPage,
  run: RunPage,
  layer: layerOf,
  fight: Fight,
  reward: Reward,
  rest: Rest,
  // The services by the pack's screen names: the Cash Cow's shop (`fence`) and the engine shed (`study`).
  services: { fence: Shop, study: Shed },
  ending: Ending,
  drawers: { deck: DeckDrawer },
  route,
  over,
  stage: stageScene,
  keys: fightKeys,
};
