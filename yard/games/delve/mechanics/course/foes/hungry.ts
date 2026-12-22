// The Lamp-eater (2026-12-22): on its turn it takes the light of Wren's that was set last and does nothing else, and with
// none lit it makes its move. What it ate is lit again beside the course the moment it falls.

import type { Built, HeldLight } from "../../types.ts";
import { giveLight, lightsByAge, takeLight } from "../ops/lights.ts";
import type { Foe, FoeCtx } from "./foe.ts";

/** The move it shows while there is a light to eat, never one of its order (content/act3/foes.ts). */
const FEED = "Feed";

const newest = (x: FoeCtx): Built | undefined => lightsByAge(x.c, x.data)[0];
const held = (x: FoeCtx): readonly HeldLight[] => (x.me.own?.["held"] as unknown as readonly HeldLight[] | undefined) ?? [];

export const hungry: Foe = {
  says: () => "Each turn it eats your newest light and does nothing else. With none to eat, it grabs you.",
  more: [
    "It eats on its turn, after your Work, so a light still does its work in the turn you set it. Of two set in one Work, the one further right is the newest.",
    "Your lights stay in it while it stands. The moment it falls, each is lit again beside the course.",
    "The light of a wall or of a Waymark goes out, and the thing itself stays where it stands. It burns there again when the Lamp-eater falls.",
    "It cannot eat the light of a fight that is lit from the start. If it loses its move, it eats nothing that turn.",
  ],
  seen: true,
  shows: (x, picked) => (newest(x) === undefined ? picked : FEED),
  counted: (x) => x.show(newest(x) === undefined ? x.order : FEED),
  acts: (x) => {
    const light = newest(x);
    if (light === undefined) {
      if (x.move !== FEED) return false;
      x.make(x.order);
      return true;
    }
    const now = [...held(x), takeLight(x.c, x.data, light)];
    x.me.own = { held: now as never };
    x.me.holds = now.map((l) => l.uid);
    x.sign("eats", { light: light.uid });
    return true;
  },
  falls: (x) => {
    for (const l of held(x)) if (giveLight(x.c, x.data, l)) x.sign("gives", { light: l.uid });
  },
};
