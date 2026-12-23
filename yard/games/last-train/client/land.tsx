// The land a fight was won on. It stays while what the fight paid is taken: the ground, the sky and the train that won
// stand where the fight had them (scene.tsx `landScene` draws them, on the one stage), the fight's name over them in the
// sky, and what is offered on the ground where its foes stood. Pure: where everything stands, for the stage and the page
// alike, on a desk and on a phone.

import type { DesignBox } from "../../../packages/shell/src/game.ts";
import { aspectOf } from "./art.tsx";
import { SLOT, trainLayout } from "./layout.tsx";
import { phoneTrainLayout } from "./phone/fight.tsx";
import { FOOT, GAP } from "./phone/rect.tsx";
import type { DrawnTrain } from "./road.tsx";
import { trainWon } from "./road.tsx";
import type { FoeSpot, LayoutInput, Model, TrainLayout, TrainLayoutFn } from "./shape.tsx";
import { pageObs } from "./shape.tsx";
import { layoutInputOf } from "./table.tsx";

type Won = Pick<Model, "obs" | "shown" | "won" | "land">;

/** The fight's own model as it ended (shape.tsx `Land`), for what reads a fight's; null where no fight was seen to end here (a run opened again on its reward, a stop that gives cards away). */
export const landModel = (m: Pick<Model, "land">): (Pick<Model, "obs" | "shown" | "view"> & Pick<Model, "fallen">) | null => (m.land === undefined ? null : { obs: m.land.obs, shown: null, view: m.land.view, fallen: m.land.fallen });

/** What the land's layout is made from: the fight's own, or the train that won, or the run's, with no foe near it. */
export function landInput(m: Won): LayoutInput {
  const fought = landModel(m);
  const input = fought === null ? null : layoutInputOf(fought);
  if (input !== null) return input;
  const { cars }: DrawnTrain = trainWon(pageObs(m), m.won);
  return { flatcars: cars.length, cars: Object.fromEntries(cars.map((art, i) => [String(i + 1), art])), foes: [] };
}

const layFor = (box: DesignBox): TrainLayoutFn => (box.form === "phone" ? phoneTrainLayout : trainLayout);

/** The layout a fight with that input has in this box, and how far the page takes the train up from there for the room it needs under the rail (`under`, its px). */
export type LandLay = { readonly l: TrainLayout; readonly input: LayoutInput; readonly up: number; /** The rail's row on this page. */ readonly rail: number };

export function landLay(m: Won, box: DesignBox, under: number): LandLay {
  const input = landInput(m);
  const l = layFor(box)(box, input, aspectOf);
  // The train goes up as far as its own height lets it under the bar.
  const most = l.rail - l.bar.h - l.engine.height - 2;
  const up = Math.max(0, Math.min(most, Math.round(l.rail + under - box.size.h)));
  return { l, input, up, rail: l.rail - up };
}

/** The last foe of the fight as it stood before the blow that felled it, and the rail's row there; null where no fight was seen to end here. */
export function lastFoe(m: Won, box: DesignBox): { readonly foe: FoeSpot | null; readonly hero: number; readonly rail: number; readonly kind: string } {
  const input = landInput(m);
  const { foes, rail, hero } = layFor(box)(box, { ...input, foes: input.foes.map(({ gone: _gone, ...f }) => f) }, aspectOf);
  const uid = m.land?.fell ?? null;
  return { foe: foes.find((x) => x.uid === uid) ?? null, hero: hero.feet.x, rail, kind: input.foes.find((x) => x.uid === uid)?.kind ?? "" };
}

/** Where the last foe of the fight stood, on the page its pay comes in on, the train `up` from where the fight had it. */
export function fellAt(m: Won, box: DesignBox, up: number): { readonly x: number; readonly y: number } {
  const { foe, rail } = lastFoe(m, box);
  return foe === null ? { x: box.size.w / 2, y: rail - up } : { x: foe.feet.x, y: foe.feet.y - up - foe.height / 2 };
}

/** What dims the place a run was lost at under what is said there: more where her train still stands on it. */
export const lostDim = (m: Pick<Model, "land">): number => (m.land === undefined ? 0.55 : 0.68);

// ---- what is offered on it -------------------------------------------------------------------------------------------

/** A card offered on a desk: the largest face the client draws whole (drawn larger still as far as `most`), the reward's of old, and the hand's. */
export const OFFER_FACE = { large: { w: 226, h: 315 }, most: 1.39, card: { w: 188, h: 262 }, least: SLOT } as const;
/** An offered card on the reward's page: the face it is fitted at, and how many times as large it is drawn. */
export type RewardFace = { readonly w: number; readonly h: number; readonly grown: number };

/** Between the rail and the cards, the cards and SKIP under them, and under the last of them; and SKIP's own height. */
const AROUND = { rail: 18, skip: 12, foot: 14, button: 44 } as const;

/** The room the offer asks under the rail on a desk: cards as large as the shop's, SKIP beside them. The train goes up for it as far as it can. */
export const offerAsks = (below: number): number => AROUND.rail + OFFER_FACE.card.h + AROUND.foot + below;

export type OfferLay = { readonly face: RewardFace; /** Where the row of cards starts, and what stands there with it. */ readonly top: number; readonly h: number; /** SKIP under the cards, or, where the page is short, beside the last of them. */ readonly skip: "under" | "beside" };

/** The largest face `room` px of height hold. */
function faceIn(room: number): RewardFace {
  const { large, most, card, least } = OFFER_FACE;
  if (large.h <= room) return { ...large, grown: Math.min(most, room / large.h) };
  return { ...(card.h <= room ? card : least), grown: 1 };
}

/**
 * Where the offered cards stand on a desk `h` tall with the rail at `rail` and `below` px kept at the foot (a Berth's
 * row): on the ground where the foes stood, as large as it lets them, in the middle of its height.
 */
export function offerLay(h: number, rail: number, below: number): OfferLay {
  const from = rail + AROUND.rail;
  const room = h - below - AROUND.foot - from;
  const under = faceIn(room - AROUND.skip - AROUND.button);
  const beside = faceIn(room);
  const skip = under.h * under.grown >= OFFER_FACE.card.h || beside.h <= under.h ? "under" : "beside";
  const face = skip === "under" ? under : beside;
  const tall = face.h * face.grown + (skip === "under" ? AROUND.skip + AROUND.button : 0);
  return { face, top: from + Math.max(0, (room - tall) / 2), h: tall, skip };
}

/** The room a phone's page keeps under the rail for a row of cards `face` tall. */
export const phoneOfferUnder = (face: number): number => GAP + face + FOOT;
