// The land a fight was won on. It stays while what the fight paid is taken: the ground, the sky and the train that won
// stand where the fight had them (scene.tsx `landScene` draws them, on the one stage), and the last foe lies where it fell.
// What is offered rolls in beside her (offer.ts). Pure: where everything stands, for the stage and the page alike, on a
// desk and on a phone.

import type { DesignBox } from "../../../packages/shell/src/game.ts";
import { aspectOf } from "./art.tsx";
import { lostRail } from "./ends.ts";
import { trainLayout } from "./layout.tsx";
import { phoneTrainLayout } from "./phone/fight.tsx";
import type { DrawnTrain } from "./road.tsx";
import { trainWon } from "./road.tsx";
import type { FoeSpot, LayoutInput, Model, TrainLayout, TrainLayoutFn } from "./shape.tsx";
import { pageObs } from "./shape.tsx";
import { layoutInputOf } from "./table.tsx";

type Won = Pick<Model, "obs" | "shown" | "won" | "land">;

/** The fight's own model as it ended (shape.tsx `Land`), for what reads a fight's; null where no fight was seen to end here (a run opened again on its reward, a stop that gives cards away). */
export const landModel = (m: Pick<Model, "land">): (Pick<Model, "obs" | "shown" | "view"> & Pick<Model, "fallen">) | null => (m.land === undefined || m.land.view === null ? null : { obs: m.land.obs, shown: null, view: m.land.view, fallen: m.land.fallen });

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

/** The room under the rail on the page a lost run ends on, for the run's ticket and who stands before it (ends.ts). */
export const lostUnder = (box: DesignBox): number => box.size.h - lostRail(box.size, box.form ?? "desk");

