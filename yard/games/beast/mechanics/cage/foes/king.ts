// SCP-6409 (2026-12-24): a bowling ball that thinks it's a king, and its pins. The pins are the prize money and the ball is
// the end of it, so he decides how many he takes before the ball.

import type { Foe } from "./foe.ts";

/** A pin's key (content/act1/things.ts). */
const PIN = "pin";

export const king: Foe = {
  about: "A bowling ball that thinks it's a king. Far enough away from it, its pins are only pins.",
  says: () => "When it runs into the cage, every pin still loose falls over and pays nothing.",
  more: [
    "A pin that has fallen is out of the fight for good, even if the ball gets out again.",
    "Pins in the cage stay in it. One that breaks with the same card runs in before the ball does.",
  ],
  at: {
    ran: (x, { mine }) => {
      if (!mine) return;
      const pins = x.kit.loose().filter((th) => x.s.foes?.[th.uid]?.ask === PIN).map((th) => th.uid);
      for (const uid of pins) x.sign("topples", { thing: uid });
      x.kit.fall(pins);
    },
  },
};

export const pin: Foe = {
  about: "A bowling pin. It hops about for as long as its king is near.",
  says: () => "It falls over when the ball runs in, and then it pays nothing.",
  more: ["Fallen, it's out of the fight: it hits nobody, and no cell counts it."],
};
