// What stands in the dark water, each choice of it (content/road.ts) by its id and what makes its place on the stage. One
// that is not here keeps its painting (road/skin/pictures/).

import type { Scene } from "./scene.ts";
// Glass Harbour
import { cat } from "./dark-cat.ts";
import { falselight } from "./dark-falselight.ts";
import { bottle } from "./dark-bottle.ts";
import { fire } from "./dark-fire.ts";
import { jar } from "./dark-jar.ts";
import { net } from "./dark-net.ts";
import { window } from "./dark-window.ts";
import { gap } from "./gap.ts";
// The Drowned Choir
import { burnt } from "./dark-burnt.ts";
import { hermit } from "./dark-hermit.ts";
import { loft } from "./dark-loft.ts";
import { moths } from "./dark-moths.ts";
import { oil } from "./dark-oil.ts";
import { rope } from "./dark-rope.ts";
import { stowaway } from "./dark-stowaway.ts";
// Midnight Sound
import { grown } from "./dark-grown.ts";
import { lights } from "./dark-lights.ts";
import { reply } from "./dark-reply.ts";
import { keeper } from "./keeper.ts";
import { names } from "./names.ts";
import { shark } from "./shark.ts";
import { slack } from "./slack.ts";
import { voice } from "./voice.ts";
import { wake } from "./wake.ts";
// A wreck, in any act
import { wreck } from "./dark-wreck.ts";

export const DARKS: Readonly<Record<string, (act: number) => Scene>> = {
  // Glass Harbour
  falselight, window, gap, fire, cat, net, jar, bottle,

  // The Drowned Choir
  loft,
  burnt,
  oil,
  hermit,
  moths,
  rope,
  stowaway,

  // Midnight Sound
  shark, keeper, slack, voice, wake, names, grown, lights, reply,

  // A wreck, in any act
  wreck,
};
