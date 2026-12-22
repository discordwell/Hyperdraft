// How a player makes each legal action on the fight and every other page (packages/shell/src/game.ts `Gestures`; the
// T7 fight unit, round 1, 2026-12-20), read by the frames runner (every legal action's control is on the page drawn
// now), the input loop's play spec and the whole-game test. The gesture table (run/results/T7/r1/p0/architect.md, "The
// turn, by its gestures"):
//
//   pack play:<uid>, no target      drag the hand card onto the stage              fight.tsx (or Enter, once focused)
//   pack play:<uid>:e<uid>          drag the hand card onto the foe                fight.tsx (or press the card, then
//                                                                                  the foe's plate or figure; LN2061c)
//   order:<id>:s|e|r|w|g>…         drag the follower to its place in the water    board/water.tsx (or press it, then the
//                                                                                  place; or its number, then a letter)
//   pack mech:fall:stones:…         press the button of those colours              fight.tsx `Stones`
//   END TURN (the turn's end key)   press END TURN (DONE in the spend step)        fight.tsx `EndTurn`
//   spend:<uid>, spend:back         press the hand card, or BACK                   fight.tsx `SpendStep`
//   removeCard (the cleaners)       press the clean-out, then the card             shop.tsx `CleanOut` (LN539, LN2089)
//   every other action              press the control that carries its key         the look's choice, the run page,
//                                                                                  the stops, a setting
//                                                                                  (at the cleaners with the clean-out
//                                                                                  open: BACK first)
//
import type { Action } from "../../../packages/core/src/index.ts";
import type { Gesture, Gestures, Legal } from "../../../packages/shell/src/game.ts";
import { sel } from "../../../packages/shell/src/page.ts";
import { PRACTISE } from "./practise.tsx";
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
      case "order":
        return { kind: "drag", from: sel.control(CONTROL.follower(c.follower)), to: sel.drop(DROP.place(c.order)) };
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
  // A card of hers is moved on the deck's page (deck.tsx), and practised at the cleaners through their practice (practise.tsx).
  if (a?.t === "setting") return { kind: "click", at: sel.action(key), via: [sel.control("gang")] };
  if (obs?.screen.view === "fence" && key.startsWith(PRACTISE)) return { kind: "click", at: sel.action(key), via: [sel.control(CONTROL.removal)] };
  if (obs?.screen.view === "fence") return { kind: "click", at: sel.action(key), via: [sel.control(CONTROL.back)] };
  return { kind: "click", at: sel.action(key) };
};
