// How a card of the hand is played, a press or a drop at a time (the contract's 3.2 to 3.4): it is dropped on what it is
// for. Pure: it reads what the engine says of the card (mechanics/fall/observe.ts `HandView`: what it asks, what may be
// named) and answers what a drop or a press does, in the engine's own words for a play (mechanics/how.ts `howText`).
// Whether a play is legal is always the engine's own run of it (turn.tsx `ahead`), never the list of legal keys: the list
// leaves out sets, and a follower let go with nothing named.
//
// - On a thing it can name: one asked for, and it is played there; any number, and the thing is marked (again: unmarked)
//   and the card stays up.
// - A guest on one of hers that has room for it: it goes aboard. On one that carries all it can it is refused, and why is
//   said: the water under that one is not what was meant.
// - On open water: played, where it asks nothing, or there is nothing to name, or one thing alone that it must name. Else
//   it stays up, what it can name lit; from there a press on the water lets it go as it stands, where it may.
// - A card that may come whole or young, and can be paid for both ways, stays up on open water: each way has its place.
// - On Maren: her ink (`giveInk`).

import type { ActionKey } from "../../../packages/shell/src/game.ts";
import type { FallView, HandView } from "../mechanics/fall/observe.ts";
import { actText, howText } from "../mechanics/how.ts";
import type { Colour, Thing } from "../mechanics/types.ts";
import { COLOURS, FALL } from "../mechanics/types.ts";
import { DROP } from "./shape.tsx";
import type { HandHeld, InkCard, TurnView } from "./shape.tsx";
import { ahead } from "./turn.tsx";

/** What letting a card go over `drop` (a `data-drop`) does: a play, a card still held for its next answer, or back to the hand. `why`: what refused it. */
export type Dropped = { readonly do: "act"; readonly key: ActionKey } | { readonly do: "hold"; readonly held: HandHeld; readonly why?: string } | { readonly do: "back"; readonly why?: string };

const BACK: Dropped = { do: "back" };

/** A card just taken up: whole, with nothing named. */
export const taken = (card: number): HandHeld => ({ card, way: { way: "whole" }, foe: null, things: [] });

/** The play a card held makes as it stands. */
export function playKey(held: HandHeld): ActionKey {
  const how = howText({ way: held.way, things: held.things });
  return `play:${held.card}${held.foe === null ? "" : `:e${held.foe}`}${how === "" ? "" : `>${how}`}` as ActionKey;
}

/** Whether the engine takes this key now. */
export const takes = (t: TurnView, key: ActionKey): boolean => ahead(t, { t: "key", key }) !== null;

const LETTER = { followers: "f", cards: "c", sources: "s" } as const;
const DROP_OF = { f: DROP.follower, c: DROP.card, s: DROP.source } as const;

/** The drop each thing the card can name stands under: a foe, one of hers, a laid source, a card of the hand or the spent pile. */
export function namesOf(view: HandView): readonly string[] {
  const { foes, followers, cards, sources } = view.aims;
  return [...foes.map(DROP.foe), ...followers.map(DROP.follower), ...cards.map(DROP.card), ...sources.map(DROP.source)];
}

/** Those of hers a guest is for, as the drops they stand under: who can carry it, and who carries all it can and says so. */
export const ridesOf = (view: Pick<HandView, "aboard" | "full">): readonly string[] => [...view.aboard, ...view.full].map(DROP.follower);

/** Why a guest is refused by one that carries as many as it can. */
export const FULL = "It carries all the guests it can";

/** The things a held card has named, as the drops they stand under. */
export const markedOf = (held: HandHeld): readonly string[] => [...(held.foe === null ? [] : [DROP.foe(held.foe)]), ...held.things.map((x) => DROP_OF[x.t](x.id))];

/** The held card with the thing under `drop` named (one asked for takes the place of another; of any number, a second time takes it back), or null where the drop is no thing it can name. */
function naming(view: HandView, held: HandHeld, drop: string): HandHeld | null {
  if (view.asks === null || held.way.way === "young") return null;
  const foe = view.aims.foes.find((uid) => DROP.foe(uid) === drop);
  if (foe !== undefined) return { ...held, foe, things: [] };
  for (const kind of ["followers", "cards", "sources"] as const) {
    const t = LETTER[kind];
    const id = view.aims[kind].find((x) => DROP_OF[t](x) === drop);
    if (id === undefined) continue;
    const thing: Thing = { t, id };
    if (view.asks.most === 1) return { ...held, foe: null, things: [thing] };
    const was = held.things.some((x) => x.t === t && x.id === id);
    return { ...held, things: was ? held.things.filter((x) => x.t !== t || x.id !== id) : [...held.things, thing] };
  }
  return null;
}

/** The ways a card can come in that she can pay for now: whole, young, or both. A card that is never young has the one way. */
export function waysOf(t: TurnView, view: HandView): readonly ("whole" | "young")[] {
  if (view.young === null) return ["whole"];
  return (["whole", "young"] as const).filter((way) => takes(t, playKey({ ...taken(view.card), way: { way } })));
}

/** Whether the card stays up on open water until she says which way it comes. */
const asksWay = (t: TurnView, view: HandView): boolean => view.young !== null && waysOf(t, view).length > 1;

/** A place of the page that is not the water: a source, a card, Maren and what she holds up. */
const DRY = /^(?:[sc]\d+$|maren$|pearl:|pool$|act$)/;

/**
 * What the card does let go over `drop`. `was`: as it was held already, picked up or kept up by a first drop; null as it
 * comes out of the hand. A card with no foe is let go anywhere on the water, whoever is under it.
 */
export function dropOn(t: TurnView, view: HandView, was: HandHeld | null, drop: string | null): Dropped {
  if (drop === null) return BACK;
  const held = was ?? taken(view.card);
  const go = (h: HandHeld): Dropped | null => (takes(t, playKey(h)) ? { do: "act", key: playKey(h) } : null);
  const host = held.way.way === "guest" ? undefined : view.aboard.find((id) => DROP.follower(id) === drop);
  if (host !== undefined) {
    const aboard: HandHeld = { ...held, way: { way: "guest", host } };
    return go(aboard) ?? { do: "hold", held: aboard };
  }
  if (view.full.some((id) => DROP.follower(id) === drop)) return was === null ? { do: "back", why: FULL } : { do: "hold", held: was, why: FULL };
  const named = naming(view, held, drop);
  if (named !== null) {
    const { most } = view.asks!;
    const full = most !== "any" && named.things.length + (named.foe === null ? 0 : 1) >= most;
    return (full ? go(named) : null) ?? { do: "hold", held: named };
  }
  const way = (["whole", "young"] as const).find((w) => DROP.way(w) === drop);
  if (way !== undefined) return go({ ...held, way: { way } }) ?? BACK;
  // A source is carried to where the sources lie as often as to the water (the lead at play, 2026-12-22).
  const laid = view.kind === "source" && /^(?:s\d+|pool)$/.test(drop);
  if (DRY.test(drop) && !laid) return BACK;
  if (asksWay(t, view)) return { do: "hold", held };
  const only = waysOf(t, view)[0] ?? "whole";
  const names = only === "young" ? [] : namesOf(view);
  // The one thing it must name is what it is for.
  const lone = names.length === 1 && view.asks!.least > 0 && markedOf(held).length === 0 ? naming(view, held, names[0]!) : null;
  if (lone !== null) return go(lone) ?? BACK;
  if (names.length > 0 && was === null) return { do: "hold", held };
  return go({ ...held, way: held.way.way === "guest" ? held.way : { way: only } }) ?? (names.length > 0 ? { do: "hold", held } : BACK);
}

/**
 * The play to show while the card is held over `drop`: what it would do let go there, or, where it would stay up, what it
 * would do as it stands. Null where it makes none yet, where it is refused, or she has still to say whole or young.
 */
export function keyOver(t: TurnView, view: HandView, was: HandHeld | null, drop: string | null): ActionKey | null {
  const d: Dropped = drop === null ? (was === null ? BACK : { do: "hold", held: was }) : dropOn(t, view, was, drop);
  if (d.do === "act") return d.key;
  if (d.do === "back" || d.why !== undefined || (asksWay(t, view) && d.held.way.way === "whole")) return null;
  return takes(t, playKey(d.held)) ? playKey(d.held) : null;
}

/** The play a card makes let go on the water with no more said, or null where it has several: what Enter plays. `can`: a play takes it now. */
export function solePlay(t: TurnView, view: HandView, can: boolean): ActionKey | null {
  if (!can) return null;
  const names = namesOf(view);
  if (view.aboard.length > 0 || (view.young === null && names.length > 1)) return null;
  const d = dropOn(t, view, null, DROP.stage);
  return d.do === "act" ? d.key : null;
}

/**
 * The places that make a play, in order, for whoever makes it from its key (gestures.tsx): `drag`, the card dropped on the
 * first and then a press on each of the others; `press`, the card pressed and then each of them.
 */
export function dropsFor(view: HandView, key: string, by: "drag" | "press"): readonly string[] {
  const [head = "", how = ""] = key.split(">");
  const host = /^on=(f\d+)/.exec(how)?.[1];
  const foe = /:e(\d+)$/.exec(head);
  const named = [...(foe === null ? [] : [DROP.foe(Number(foe[1]))]), ...how.split(";").at(-1)!.split(".").filter((x) => /^[fcs]\d+$/.test(x))];
  // One that may come young and is let go on what it names comes whole: a young one names nothing.
  if (view.young !== null && named.length === 0) return [DROP.way(how === "young" ? "young" : "whole")];
  if (host !== undefined) return [host, ...named];
  // A card with things to name first stays up where it is dropped on open water; and a card of the hand is never dropped on,
  // only pressed: over the hand a card goes back to it.
  const up = by === "drag" && namesOf(view).length > 0 && (named.length === 0 || view.asks?.of === "hand") ? [DROP.stage] : [];
  // The last thing it can name plays it; short of that the water does.
  const most = view.asks?.most ?? 0;
  return [...up, ...named, ...(named.length === 0 || most === "any" || named.length < most ? [DROP.stage] : [])];
}

// ---- the ink ------------------------------------------------------------------------------------------------------------------

export const inkKey = (cards: readonly InkCard[]): ActionKey => `mech:${FALL}:${actText({ act: "ink", cards })}` as ActionKey;

/** The arms Maren holds out for more cards now; none once she has inked, or where the hand has too few to give. */
export function armsOut(fall: Pick<FallView, "ink" | "hand">, given: number): number {
  return fall.ink.done || fall.hand.length < fall.ink.takes ? 0 : Math.max(0, fall.ink.takes - given);
}

/** What giving a card to Maren does: the last one she needs is the ink; one before it stays in an arm; a card of no colour needs one named. */
export function giveInk(fall: Pick<FallView, "ink" | "hand">, view: HandView, arms: readonly InkCard[], colour: Colour | null): { readonly do: "act"; readonly key: ActionKey } | { readonly do: "arms"; readonly arms: readonly InkCard[] } | { readonly do: "back" } {
  const rest = arms.filter((a) => a.card !== view.card);
  if (armsOut(fall, rest.length) === 0 || (view.clouds.length === 0 && colour === null)) return { do: "back" };
  const next: InkCard[] = [...rest, view.clouds.length > 0 || colour === null ? { card: view.card } : { card: view.card, colour }];
  return next.length === fall.ink.takes ? { do: "act", key: inkKey(next) } : { do: "arms", arms: next };
}

/** The colour a drop on Maren gives a card: one held up for a card of no colour, or null for her own place. Undefined off her. */
export const colourAt = (drop: string | null): Colour | null | undefined => (drop === DROP.maren ? null : COLOURS.find((c) => DROP.pearl(c) === drop));
