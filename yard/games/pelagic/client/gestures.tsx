// How a player makes each legal action on the fight and every other page (packages/shell/src/game.ts `Gestures`; the
// T7 fight unit, round 1, 2026-12-20), read by the frames runner (every legal action's control is on the page drawn
// now), the input loop's play spec and the whole-game test. The gesture table (run/results/T7/r1/p0/architect.md, "The
// turn, by its gestures"):
//
//   pack play:<uid>, no target      drag the hand card onto the stage              fight.tsx (or Enter, once focused)
//   pack play:<uid>:e<uid>, >f3     drag the hand card onto the foe, the fish      fight.tsx (or press the card, then
//                                   or the source it is for                        what it is for; LN2061c)
//   pack play:<uid>>young, >c5.c9…  press the card, then its way in, or each       play.ts `placesTo`
//                                   thing it names, then the water
//   order:<id>:s|e|w|g>…           drag the follower to its place in the water    board/water.tsx (or press it, then the
//                                                                                  place; or its number, then a letter)
//   order:<id>:s>…, e>…             the same twice: its strike or its meal, then    turn.tsx `putAt`
//                                   the strike it guards against
//   light:<strike>…                 press the number of the strike a Dazzle is to     board/light.tsx (or drag the Dazzle there
//                                   lie on                                          from the number of the one it lies on)
//   pack mech:fall:act:…            drag the follower to the seabed's second       board/water.tsx `Acting`
//                                   button; one that names a thing then waits,
//                                   and a press on the thing is it
//   pack mech:fall:rise:f3          drag the follower over the hand                board/water.tsx
//   pack mech:fall:ink:c5.c9g…      press each card, then Maren, or, of a card     ink.tsx (or drag each onto her)
//                                   with no colour, the one of her three it is
//   pack mech:fall:stones:…         press a pearl of each colour in turn           stones.tsx (or drag each into its stone)
//   END TURN (the turn's end key)   press END TURN (DONE in the spend step)        fight.tsx `EndTurnButton`
//   spend:<uid>, spend:back         press the hand card, or BACK                   fight.tsx
//   removeCard (the cleaners)       press the clean-out, then the card             shop.tsx `CleanOut` (LN539, LN2089)
//   every other action              press the control that carries its key         the look's choice, the run page,
//                                                                                  the stops, a setting
//                                                                                  (at the cleaners with the clean-out
//                                                                                  open: BACK first)
//
import type { Action } from "../../../packages/core/src/index.ts";
import type { Gesture, Gestures, Legal } from "../../../packages/shell/src/game.ts";
import { sel } from "../../../packages/shell/src/page.ts";
import { inkOnce, isRefused, parseAct } from "../mechanics/how.ts";
import type { FallAct } from "../mechanics/types.ts";
import { FALL } from "../mechanics/types.ts";
import { actKey } from "./board/act.ts";
import { namesOf, placesTo as pressedFor } from "./play.ts";
import { PRACTISE } from "./hub.ts";
import type { OrderChoice, PgObs, Shape } from "./shape.tsx";
import { CONTROL, DROP, mechOf, readKey } from "./shape.tsx";
import { ahead, orderOf } from "./turn.tsx";

/** The pack's action a legal action carries, or null for one of the client's own keys. */
export function packOf(l: Legal<Shape>): Action | null {
  const a = l.action as { readonly t: string; readonly action?: Action };
  return a.t === "pack" && a.action !== undefined ? a.action : null;
}

/** The key END TURN sends now (DONE in the spend step), or null off Maren's turn. */
export const endKeyOf = (obs: PgObs | null): string | null => obs?.turn?.end.key ?? null;

const inTurn = (steps: readonly Gesture[]): Gesture => (steps.length === 1 ? steps[0]! : { kind: "steps", steps });

/**
 * The places a follower is put at, one after another, to stand by `to`. One that strikes or eats and still guards keeps
 * what it had when it is given the other (turn.tsx `putAt`), so it is put at both; and where what it would keep is not in
 * `to`, it waits first.
 */
function placesTo(obs: PgObs | null, follower: number, to: OrderChoice): readonly OrderChoice[] {
  const t = obs?.turn ?? null;
  const ways = t?.choices[follower] ?? [];
  if (t === null || !ways.some((w) => (w.order.kind === "s" || w.order.kind === "e") && w.order.guards !== undefined)) return [to];
  if (to.kind === "w") return [to];
  const now = orderOf(t.draft, follower);
  const acts: OrderChoice | null = to.kind === "g" ? null : { kind: to.kind };
  const guard: OrderChoice | null = to.guards === undefined ? null : { kind: "g", guards: to.guards };
  const nowActs = now.kind === "s" || now.kind === "e" ? now.kind : null;
  const spare = (nowActs !== null && nowActs !== acts?.kind) || (now.guards !== undefined && now.guards !== guard?.guards);
  const wants = [acts, guard].filter((x) => x !== null);
  if (spare) return [{ kind: "w" }, ...wants];
  const left = wants.filter((x) => (x.kind === "g" ? now.guards !== x.guards : nowActs !== x.kind));
  return left.length === 0 ? wants.slice(0, 1) : left;
}

const carried = (follower: number, drop: string): Gesture => ({ kind: "drag", from: sel.control(CONTROL.follower(follower)), to: sel.drop(drop) });

/** A follower's Act: it is let go over its button; where the page must first be told what it names, that is pressed next. */
function actGesture(obs: PgObs | null, key: string, a: Extract<FallAct, { readonly act: "act" }>): Gesture {
  const first = carried(a.follower, DROP.act);
  const f = mechOf(obs)?.fall.followers.find((x) => x.id === a.follower) ?? null;
  if (actKey(f) === key) return first;
  return inTurn([first, ...a.things.map((x): Gesture => ({ kind: "click", at: x.t === "f" ? sel.control(CONTROL.follower(x.id)) : sel.card(x.id) })), ...(a.target === null ? [] : [{ kind: "click", at: sel.action(key) } as const])]);
}

/** A place of the hand's card that is up (packages/shell ui/hand/Hand.tsx). */
const spot = (drop: string): string => `[data-spot="${drop}"]`;

/**
 * A card is dropped on the one thing it is for. Where it must be said how it comes in, or several things are named, it is
 * pressed, and then each of them: their places are on the page only once it is up.
 */
function playGesture(obs: PgObs | null, key: string, card: number, target: number | null): Gesture {
  const t = obs?.turn ?? null;
  const view = mechOf(obs)?.fall.hand.find((h) => h.card === card);
  const on = view === undefined || t === null ? [target === null ? DROP.stage : DROP.foe(target)] : pressedFor(view, (k) => ahead(t, { t: "key", key: k }) !== null, key);
  // Let go once on open water, a card that may name something stays up to be told what; and a guest let go in the middle of
  // it rides whoever of hers stands there, so it is pressed where the water is seen.
  const waits = on[0] === DROP.stage && view !== undefined && namesOf(view).length + view.aboard.length > 0;
  if (on.length === 1 && !waits && /^(?:stage|[efs]\d+)$/.test(on[0]!)) return { kind: "drag", from: sel.card(card), to: sel.drop(on[0]!) };
  return inTurn([{ kind: "click", at: sel.card(card) }, ...on.map((d): Gesture => ({ kind: "click", at: spot(d) }))]);
}

/** The module's own act a key carries, or null. */
function actOf(key: string): FallAct | null {
  const head = `mech:${FALL}:`;
  const a = key.startsWith(head) ? parseAct(key.slice(head.length)) : null;
  return a === null || isRefused(a) ? null : a;
}

export const gestures: Gestures<Shape> = (l, obs): Gesture => {
  const key = l.key as string;
  if (key === endKeyOf(obs)) return { kind: "click", at: sel.control(CONTROL.endTurn) };
  const c = readKey(key);
  if (c !== null) {
    switch (c.t) {
      case "order":
        return inTurn(placesTo(obs, c.follower, c.order).map((o) => carried(c.follower, DROP.place(o))));
      case "light": {
        const lights = obs?.turn?.lights ?? { lit: [], may: [] };
        const to = c.on.find((x) => !lights.lit.includes(x));
        const from = lights.lit.find((x) => !c.on.includes(x));
        return to === undefined || from === undefined || from === lights.lit[0] ? { kind: "click", at: sel.action(key) } : { kind: "drag", from: sel.control(CONTROL.light(from)), to: sel.drop(DROP.light(to)) };
      }
      case "spendOpen":
        return { kind: "click", at: sel.control(CONTROL.endTurn) };
      case "spendBack":
        return { kind: "click", at: sel.control(CONTROL.spendBack) };
      case "spend":
        return { kind: "click", at: sel.action(key) };
    }
  }
  const mine = actOf(key);
  if (mine?.act === "act") return actGesture(obs, key, mine);
  if (mine?.act === "rise") return carried(mine.follower, DROP.rise);
  if (mine?.act === "stones") return inTurn(mine.colours.map((c): Gesture => ({ kind: "click", at: sel.control(`stone:${c}`) })));
  // One that is several colours stands in as many arms, and each is asked in turn.
  if (mine?.act === "ink") return inTurn(inkOnce(mine.cards).flatMap(({ card, colours }): Gesture[] => [{ kind: "click", at: sel.card(card) }, { kind: "click", at: spot(colours.length === 1 ? DROP.pearl(colours[0]!) : DROP.maren) }, ...(colours.length < 2 ? [] : colours.map((c): Gesture => ({ kind: "click", at: sel.control(`${DROP.pearl(c)}:${card}`) })))]).concat((mine.places ?? []).map((id): Gesture => ({ kind: "click", at: sel.control(CONTROL.whose(id)) }))));
  const a = packOf(l);
  if (a?.t === "play") return playGesture(obs, key, a.card as number, a.target as number | null);
  if (a?.t === "endTurn") return { kind: "click", at: sel.control(CONTROL.endTurn) };
  // The cleaners (shop.tsx; LN539, LN2089): the deck is drawn only once the clean-out is pressed, so a removal's click is
  // reached through the clean-out (the shell's `via`, page.ts `Gesture`, on the trunk since 2026-12-21); and with the
  // deck open, everything else the cleaners offer is reached through its way back, which costs nothing.
  if (a?.t === "removeCard") return { kind: "click", at: sel.action(key), via: [sel.control(CONTROL.removal)] };
  // A card of hers is moved on the deck's page (deck.tsx), and practised at the cleaners through their practice (practise.tsx).
  if (a?.t === "setting") return { kind: "click", at: sel.action(key), via: [sel.control("deck")] };
  if (obs?.screen.view === "fence" && key.startsWith(PRACTISE)) return { kind: "click", at: sel.action(key), via: [sel.control(CONTROL.removal)] };
  if (obs?.screen.view === "fence") return { kind: "click", at: sel.action(key), via: [sel.control(CONTROL.back)] };
  return { kind: "click", at: sel.action(key) };
};
