// The log's line for each thing a foe does to something of Wren's (types.ts `FoeSign`): one line a kind.

import { NOISE_TUNING, noiseNumber } from "../../noise/tuning.ts";
import type { FoeSign } from "../../types.ts";
import { TIMES } from "./toad.ts";

/** What a sign says as it happens. `foe` is who does it; `thing` and `other` name a card or light and another foe. */
export function signText(s: FoeSign, foe: string, thing: (uid: number) => string, other: (uid: number) => string): string {
  const on = s.on;
  const at =
    "block" in on
      ? on.to === undefined || on.to === on.block
        ? `block ${on.block + 1}`
        : `blocks ${on.block + 1} to ${on.to + 1}`
      : "card" in on
        ? thing(on.card)
        : "light" in on
          ? thing(on.light)
          : other(on.foe);
  const n = s.n ?? 1;
  const for_ = s.n === undefined ? "" : ` for ${s.n}`;
  if (s.turned === true) return `${foe} hits the front foe${for_}, not you.`;
  switch (s.kind) {
    case "frost":
      return `${foe} freezes ${at}.`;
    case "stone":
      return `${foe} leaves a stone on ${at}.`;
    case "breaks":
      return "card" in on ? `${at} is spent on the stone and does not activate.` : s.n === undefined ? `The stone on ${at} breaks.` : `${foe}'s step on ${at} breaks, so he won't tread it for ${n}.`;
    case "lamp":
      return `${foe}'s lamp moves to ${at}.`;
    case "spear":
      return `${foe}'s spear answers ${at}${for_}.`;
    case "bite":
      return `${foe} bites at ${at}${for_}.`;
    case "snaps":
      return s.n === 0 ? `${foe} snaps back at ${at}. Your Guard takes it.` : `${foe} snaps back at ${at}, and ${n} gets past your Guard.`;
    case "chips":
      return "card" in on ? `${at} takes ${s.off ?? 0} off ${foe}'s number: ${n} now.` : `${foe} loses ${s.off ?? 0} off his number: ${n} now.`;
    case "patched":
      return `${foe} gets his plates back from his menders: ${n} now.`;
    case "closes":
      return `${foe} closes at a notch: ${n} of ${"card" in on ? `${at}'s hit` : "it"} is lost.`;
    case "gilds":
      return `${foe} hangs more plates on: ${n} now.`;
    case "pick":
      return `${foe}'s pick activates on ${at}${for_}.`;
    case "stops":
      return `${foe} stops ${at}.`;
    case "ring":
      return `${foe} stops ${at}, and a ring of its shell breaks.`;
    case "cap":
      return `${at} takes ${n} from ${foe} and no more. The coil ends there.`;
    case "sticks":
      return `${at} sticks in ${foe}.`;
    case "splits":
      return `${foe} breaks apart and dies, and gives every card back.`;
    case "rolls":
      return "card" in on ? `${foe} rolls into ${at}${for_}.` : `${foe} rolls down ${at} at you${for_}.`;
    case "treads":
      return `${foe} treads the step on ${at}${for_}.`;
    case "digs":
      return `${foe} digs ${n} ore out of your seam.`;
    case "loosens":
      return `${foe} brings ${n} ore down into your seam.`;
    case "throws":
      return `${foe} throws down ${at}.`;
    case "cracks":
      return `${foe} goes under. Next turn ${at} breaks open, and it comes up there.`;
    case "bursts":
      return `${foe} comes up through ${at}.`;
    case "erupts":
      return `${foe} comes up through ${at}${for_}.`;
    case "gnaws":
      return `${foe} brings down ${at}.`;
    case "past":
      return `${foe} strikes from under ${at}, which does not meet it.`;
    case "pushes":
      return `${foe} pushes ${at}.`;
    case "takes":
      return `${foe} takes ${at}.`;
    case "eats":
      return `${foe} eats ${at}'s light.`;
    case "spreads":
      return `${foe}'s gas spreads over ${at}.`;
    case "burns":
      return `${s.by === undefined ? "A light" : thing(s.by)} burns ${foe}'s gas off ${at}.`;
    case "sparks":
      return `${at} sets off ${foe}'s gas: ${n} at you and ${TIMES * n} at it.`;
    case "looms":
      return `${foe}'s gas can spread no further. It goes off by itself next turn: ${n} at you and ${TIMES * n} at ${foe}.`;
    case "blows":
      return `${foe}'s gas reaches you and goes off: ${n} at you and ${TIMES * n} at it.`;
    case "stretch":
      return `${foe}'s shock runs ${at}${for_}.`;
    case "opens":
      return `${foe} breaks open along the vein, and its ore is yours.`;
    case "crumbles":
      return `${foe} falls to dust, and the ore in it is gone.`;
    case "knocks":
      return `${foe} is shut: ${at} knocks ${n} ore out of it, and that takes ${s.off ?? 0} of its health.`;
    case "empties":
      return `${foe} falls open: ${at} has the last ore out of it.`;
    case "fills":
      return `${foe} shuts, with ${n} ore in it.`;
    case "topples":
      return `${foe} goes over onto ${at}${for_}.`;
    case "jumps":
      return `${foe} jumps at you${for_}, past your walls${"card" in on ? `, as ${at} fells what it rides` : ""}.`;
    case "answers":
      return `${foe} strikes back at ${at}${for_}, past your walls.`;
    case "calls":
      return "foe" in on && on.foe === s.foe ? `${foe} calls another in.` : `${foe} calls ${at}.`;
    case "raises":
      return `${foe} gets ${at} up.`;
    case "comes":
      return `${foe} comes to ${at}.`;
    case "steps":
      return `${s.by === undefined ? "" : `${thing(s.by)} breaks a notch. `}${foe} steps onto ${at}: nothing there activates until he is felled.`;
    // 2026-12-23, as asked, of The King's staff: "A loss she did not see coming is the one thing this must never be."
    case "sets":
      return `${foe}'s staff breaks ${at} open. His next blow comes up through it, harder than the last, unless something stands there.`;
    case "heaves":
      return s.by === undefined ? `${foe}'s blow comes up through ${at} at you${for_}, past your walls and your Guard.` : `What ${thing(s.by)} can't hold of ${foe}'s blow comes up at you${for_}, past your Guard.`;
    case "holds":
      return `${s.by === undefined ? "What stands there" : thing(s.by)} holds ${s.n === undefined ? "" : `${s.n} of `}${foe}'s blow off you.`;
    case "piece":
      return n === 0 ? `${foe} loses its piece over ${at}.` : `${foe}'s piece over ${at} has ${n} health left.`;
    case "beds":
      return `${foe} digs in and falls asleep.`;
    case "up":
      return `${foe} has slept enough and is up.`;
    case "wakes":
      return `${foe} is woken by ${"card" in on ? at : "the noise"}, and his Claw hits ${n} harder from now on.`;
    case "stirs":
      return `${foe} has heard ${noiseNumber(n)} of ${NOISE_TUNING.mark} noise.`;
    case "tunnels":
      return `${foe} comes up from below at ${at}${for_}, past your walls.`;
    case "stomps":
      return `${foe}'s house steps on ${at}${for_}.`;
    case "kicks":
      return `${foe}'s house kicks ${at}${for_}.`;
    case "stands":
      return `${foe}'s house gets up.`;
    case "trips":
      return `${s.by === undefined ? "The shield" : thing(s.by)} on ${at} holds ${foe}'s foot.`;
    case "falls":
      return `${foe}'s house falls over.`;
    case "sheds":
      return `${s.by === undefined ? `${foe}'s house loses a piece. It falls on ${at} and` : `The piece of ${foe}'s house`} stands ${s.by === undefined ? "there" : `on ${at}`} as a wall with ${n} health.`;
    case "nears":
      return `${foe} runs on to ${at}.`;
    case "shakes":
      return `${at} shakes a light out of ${foe}'s sack.`;
    case "turns":
      return `${foe} turns his shield to ${at}.`;
    case "lowers":
      return `${foe} lowers his shield.`;
    case "rounds":
      return `${foe} goes to the back of the ring.`;
    case "hands":
      return `${foe} hands what he held to ${at}.`;
    case "gives":
      return "block" in on ? `${foe} gives back ${at}.` : "foe" in on ? `The block ${foe} carried is yours again next turn.` : "light" in on ? `${at} is yours again, lit.` : `${foe} drops ${at}. It is in your hand next turn.`;
  }
}
