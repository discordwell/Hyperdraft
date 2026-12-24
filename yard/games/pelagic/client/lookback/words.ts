// What she did in a turn, as "Why did I lose?" tells it (packages/lookback words.ts), from the page's own names for it
// (engine.tsx `nameOf`: "Rockfish guards the hunter's strike"). A card played and an ink turn by themselves ("Play Krill",
// "Ink with Scraps"); a follower is told to do what the page says it does.

import { andList } from "../../../../packages/core/src/index.ts";
import type { ActionKey, Did } from "../../../../packages/shell/src/engine.ts";
import { didOf } from "../../../../packages/shell/src/session/did.ts";
import { strikesOn } from "../../mechanics/fall/block.ts";
import { followerName } from "../../mechanics/fall/payload.ts";
import { fallOf } from "../../mechanics/state.ts";
import type { StrikeRef } from "../../mechanics/types.ts";
import { actDid, lightDid, orderDid } from "../did.ts";
import type { OrderChoice } from "../shape.tsx";
import { KEY, readKey } from "../shape.tsx";
import { quiet } from "../turn.tsx";
import type { Looked } from "./turns.ts";
import { thenOf, turns } from "./turns.ts";

/** Those with no card, whose name on the page is what they are, and several of them. */
const NO_NAME: ReadonlyMap<string, string> = new Map([["Fry", "fry"], ["Pup", "pups"], ["Ghost", "ghosts"], ["Kin", "kin"]]);

/** A follower as she reads it: by its name, "one Krill" where more of them stand there, "a fry" where it has none. */
function whoIs(on: Looked, id: number): string {
  const es = quiet(on.inner), all = fallOf(es)?.followers ?? [];
  const named = (f: (typeof all)[number]): string => followerName(es.game, f);
  const f = all.find((x) => x.id === id);
  if (f === undefined) return "a follower";
  const name = named(f);
  return NO_NAME.has(name) ? `a ${name.toLowerCase()}` : all.filter((x) => named(x) === name).length > 1 ? `one ${name}` : name;
}

/** The part of the hunter's a strike is sent at, by its name. */
const foe = (on: Looked, uid: number): string => {
  const { screen } = on.inner;
  const e = screen.screen === "encounter" ? screen.enc.enemies.find((x) => (x.uid as number) === uid) : undefined;
  return e === undefined ? "a foe" : quiet(on.inner).game.content.enemies[e.enemy]!.name;
};

/** A strike as the page names it; of several of the hunter's, by the number that stands on it, or which it is where two have the same; and "one Pack Squid's strike" where more of them strike. */
function strikeIs(on: Looked, ref: StrikeRef): string {
  const nameOf = (x: StrikeRef): string => turns.name(on, KEY.order(0, { kind: "g", guards: x })).split("guards ")[1]!;
  const es = quiet(on.inner), f = fallOf(es), name = nameOf(ref);
  const shown = f === null ? [] : strikesOn(es, f, on.plan.orders).filter((x) => typeof x.ref === typeof ref), it = shown.find((x) => x.ref === ref);
  if (it === undefined || shown.length < 2) return name;
  if (typeof ref !== "string") return shown.filter((x) => nameOf(x.ref) === name).length > 1 ? `one ${name}` : name;
  if (it.hidden !== true && shown.filter((x) => x.amount === it.amount).length === 1) return `the hunter's strike for ${it.amount}`;
  return ref === "h" ? "the hunter's first strike" : name;
}

/** An order as it is told, with the names this has for who and what. */
const orderIs = (on: Looked, id: number, { kind, at, guards }: OrderChoice, who = whoIs(on, id), strike = guards === undefined ? null : strikeIs(on, guards)): Did => orderDid(kind, who, strike, at === undefined ? null : foe(on, at));

const COUNTED = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight"];

/** The orders of several of one name that are told to do the same are said as one: "send three ghosts to guard". What they guard against is named where it is the same for all. */
export function together(steps: readonly { readonly key: string; readonly on: Looked }[], each: readonly Did[]): readonly Did[] {
  const orders = steps.map(({ key, on }) => {
    const k = readKey(key), es = quiet(on.inner), f = k?.t === "order" ? fallOf(es)?.followers.find((x) => x.id === k.follower) : undefined;
    if (k?.t !== "order" || f === undefined) return null;
    const { follower, order } = k, name = followerName(es.game, f);
    return { on, follower, order, name, like: [name, order.kind, order.at, order.guards !== undefined].join() };
  });
  return orders.flatMap((o, i) => {
    const alike = o === null ? [] : orders.flatMap((x) => (x?.like === o.like ? [x] : []));
    if (o === null || alike.length === 1) return [each[i]!];
    if (alike[0] !== o) return [];
    const strikes = [...new Set(alike.flatMap((x) => (x.order.guards === undefined ? [] : [strikeIs(x.on, x.order.guards)])))];
    return [orderIs(o.on, o.follower, o.order, `${COUNTED[alike.length] ?? alike.length} ${NO_NAME.get(o.name) ?? o.name}`, strikes.length === 0 ? null : strikes.length === 1 ? strikes[0]! : "")];
  });
}

/** A step as it is told; null for one the engine's own name says. */
export function did(on: Looked, key: ActionKey): Did | null {
  const k = readKey(key), { play, then } = thenOf(key);
  if (k?.t === "order") return orderIs(on, k.follower, k.order);
  if (k?.t === "light") return lightDid(andList(k.on.map((x) => strikeIs({ ...on, plan: { ...on.plan, light: [] } }, x))));
  if (k?.t === "spend") return didOf(turns.name(on, key).replace(/^(?:Spend|Keep)/, "Give up"));
  if (then !== null) {
    const card = didOf(turns.name(on, play as ActionKey)), guard = orderIs(on, 0, then, "it");
    return { do: `${card.do} and ${guard.do}`, did: `${card.did} and ${guard.did}`, done: `${card.done} and ${guard.done}` };
  }
  return actDid(key, turns.name(on, key), (id) => whoIs(on, id));
}
