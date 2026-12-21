// How a player makes each legal action on the fight and every other page (packages/shell/src/game.ts `Gestures`; the
// T7 fight unit, round 1, 2026-12-20), read by the frames runner (every legal action's control is on the page drawn
// now), the input loop's play spec and the whole-game test. The gesture table (run/results/T7/r1/p0/architect.md, "The
// turn, by its gestures"):
//
//   pack play:<uid>, no target      drag the hand card onto the stage              fight.tsx (or Enter, once focused)
//   pack play:<uid>:e<uid>          drag the hand card onto the foe                fight.tsx (or press the card, then
//                                                                                  the foe's plate or figure; LN2061c)
//   ring:<id>                       press the follower (its anchor)                fight.tsx `FollowerAnchor`
//   ring:off                        press the floor behind the open ring           fight.tsx `RingOff`
//   order:<id>:s|e|t|w              press the order in the open ring               fight.tsx `Ring`
//   order:<id>:g>h, order:<id>:g>N  press the strike's chip over its foe           fight.tsx `GuardChip` (or drag the
//                                                                                  follower onto it)
//   ink:on|off, bite:on|off         press the toggle                               fight.tsx `Toggle`
//   END TURN (the turn's end key)   press END TURN (DONE in the spend step)        fight.tsx `EndTurn`
//   spend:<uid>, spend:back         press the hand card, or BACK                   fight.tsx `SpendStep`
//   removeCard (the cleaners)       press the clean-out, then the card             shop.tsx `CleanOut` (LN539, LN2089)
//   every other action              press the control that carries its key         the look's choice, the run page,
//                                                                                  the stops, a setting, the button
//                                                                                  (at the cleaners with the clean-out
//                                                                                  open: BACK first)
//
// A follower dragged onto the fall eats, and onto a shown strike guards it: those drags send an order to a follower
// whose ring is shut (`order:` keys the engine takes and does not list), so no legal action needs them.

import type { Action } from "../../../packages/core/src/index.ts";
import type { Gesture, Gestures, Legal } from "../../../packages/shell/src/game.ts";
import { sel } from "../../../packages/shell/src/page.ts";
import type { PgObs, Shape } from "./shape.tsx";
import { CONTROL, DROP, readKey } from "./shape.tsx";

/** The pack's action a legal action carries, or null for one of the client's own keys. */
export function packOf(l: Legal<Shape>): Action | null {
  const a = l.action as { readonly t: string; readonly action?: Action };
  return a.t === "pack" && a.action !== undefined ? a.action : null;
}

/** The key END TURN sends now (DONE in the spend step), or null off Maren's turn. */
export const endKeyOf = (obs: PgObs | null): string | null => obs?.turn?.end.key ?? null;

export const gestures: Gestures<Shape> = (l, obs): Gesture => {
  const key = l.key as string;
  if (key === endKeyOf(obs)) return { kind: "click", at: sel.control(CONTROL.endTurn) };
  const c = readKey(key);
  if (c !== null) {
    switch (c.t) {
      case "ring":
        return { kind: "click", at: sel.control(c.follower === null ? CONTROL.ringOff : CONTROL.follower(c.follower)) };
      case "order": {
        const guards = c.order.kind === "g" && c.order.guards !== undefined ? c.order.guards : null;
        // With its ring open, the order is pressed in the ring (a guard on its strike's chip); with every ring shut, the
        // follower is dragged onto the fall (an Eat) or onto the strike's chip (a guard), the two keys `legal` lists then.
        if ((obs?.turn?.ring ?? null) === c.follower) return { kind: "click", at: sel.control(guards !== null ? CONTROL.guard(guards) : CONTROL.order(c.order.kind)) };
        return { kind: "drag", from: sel.control(CONTROL.follower(c.follower)), to: sel.drop(guards !== null ? DROP.guard(guards) : DROP.fall) };
      }
      case "ink":
        return { kind: "click", at: sel.control(CONTROL.ink) };
      case "bite":
        return { kind: "click", at: sel.control(CONTROL.bite) };
      case "spendOpen":
        return { kind: "click", at: sel.control(CONTROL.endTurn) };
      case "spendBack":
        return { kind: "click", at: sel.control(CONTROL.spendBack) };
      case "spend":
        return { kind: "click", at: sel.control(CONTROL.spend(c.card)) };
    }
  }
  const a = packOf(l);
  if (a?.t === "play") return { kind: "drag", from: sel.card(a.card as number), to: sel.drop(a.target === null ? DROP.stage : DROP.foe(a.target as number)) };
  if (a?.t === "endTurn") return { kind: "click", at: sel.control(CONTROL.endTurn) };
  // The cleaners (shop.tsx; LN539, LN2089): the deck is drawn only once the clean-out is pressed, so a removal's click is
  // reached through the clean-out (the shell's `via`, page.ts `Gesture`, on the trunk since 2026-12-21); and with the
  // deck open, everything else the cleaners offer is reached through its way back, which costs nothing.
  if (a?.t === "removeCard") return { kind: "click", at: sel.action(key), via: [sel.control(CONTROL.removal)] };
  if (obs?.screen.view === "fence") return { kind: "click", at: sel.action(key), via: [sel.control(CONTROL.back)] };
  return { kind: "click", at: sel.action(key) };
};
