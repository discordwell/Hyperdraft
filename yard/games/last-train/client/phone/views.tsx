// The water tower on a phone held sideways (the YARD kit, last-train-phone, 2026-12-19): the run bar 48 tall at the top
// and the chart under it (chart.tsx). views.tsx sends a phone's box here.

import type { ViewProps } from "../../../../packages/shell/src/game.ts";
import { TrainBar } from "../chart.tsx";
import type { Shape } from "../shape.tsx";
import { PhoneRunBody } from "./chart.tsx";

type Props = ViewProps<Shape>;

/** A drink just taken at a station, on a phone: the chart whose ways go on, and the board beside her (pages.tsx `Rest`). */
export function PhoneRest(props: Props) {
  return (
    <div data-region="rest" style={{ position: "absolute", inset: 0 }}>
      <PhoneRunBody model={props.model} size={props.box.size} drink={props.model.rest?.heal ?? 0} />
      <TrainBar model={props.model} send={props.send} train />
    </div>
  );
}
