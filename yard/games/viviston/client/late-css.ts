// The style sheets of every page but the title and the chart. Whatever draws such a page asks for this file, and then they are in their places before it is drawn (`sheets.ts`). `test/sheets.test.tsx` says what of the title or the chart would
// have to wait for one of them.
import { LOOK_DOCK_CSS } from "../look/dock-css.ts";
import { LOOK_DRIFT_CSS } from "../look/drift-css.ts";
import { LOOK_ENDING_CSS } from "../look/ending-css.ts";
import { LOOK_FIELD_CSS } from "../look/field-css.ts";
import { HELD_CSS } from "../look/hold-css.ts";
import { LOOK_LIST_CSS } from "../look/list-css.ts";
import { LIT_CSS } from "../look/lit.tsx";
import { LOOK_ARM_CSS } from "../look/new-arm-css.ts";
import { LOOK_PICKED_CSS } from "../look/picked-css.ts";
import { LOOK_SEAM_CSS } from "../look/seam-css.ts";
import { LOOK_SIGNAL_CSS } from "../look/signal-css.ts";
import { wanted } from "../look/wanted.ts";
import { DOCK_CSS } from "./dock-css.ts";
import { ENDING_CSS } from "./ending-css.ts";
import { FOUND_CSS } from "./found-css.ts";
import { HOLD_CSS } from "./hold-css.ts";
import { comeOn } from "./sheets.ts";

const LATE = {
  stops: DOCK_CSS + ENDING_CSS + FOUND_CSS,
  held: wanted ? HELD_CSS + LIT_CSS : HOLD_CSS,
  offers: LOOK_DOCK_CSS + LOOK_DRIFT_CSS + LOOK_LIST_CSS + LOOK_SIGNAL_CSS + LOOK_FIELD_CSS,
  ends: LOOK_SEAM_CSS + LOOK_ARM_CSS + LOOK_ENDING_CSS,
  picked: LOOK_PICKED_CSS,
};
export type Late = typeof LATE;
comeOn(LATE);
