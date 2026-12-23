// What the lesson ends on (packages/shell/src/game.ts `CoachedEnd`; the coordinator, 2026-12-23: "let it be a moment (his thumb,
// the count, the pay for two)"): the picture (art.tsx `together`), and on its cell the tag every shut cell wears, counting
// up to what two in one pay.

import type { CoachedEnd } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { cellPay } from "../mechanics/cage/value.ts";
import { togetherCell } from "./art.tsx";
import { useCounted } from "./door.tsx";
import { CountPay } from "./pay.tsx";
import { ART } from "./shape.tsx";
import { slamOf } from "./skin/foe-bodies.ts";

/** What one pays, then two in one cell. */
const PRICES = [1, 2].map((heads) => cellPay({ heads, classes: [] }, false));
/** The tag's height on the picture, as a share of it. */
const TAG_H = 0.13;

function Together(props: { readonly w: number; readonly h: number }) {
  const phone = useForm() === "phone";
  const store = useStore();
  // Heard as the fight's own count is.
  const counted = useCounted(PRICES.length, (n) => store.send({ kind: "local", msg: { t: "heard", what: "counts", step: n - 1 } }));
  const at = togetherCell(props);
  // The fight's own tag, 14 px high on a phone and 23 on a desk (pay.tsx), as large as this picture is.
  const k = (props.h * TAG_H) / (phone ? 14 : 23);
  return (
    <>
      <Art artKey={ART.together} w={props.w} h={props.h} fit="cover" />
      <div style={{ position: "absolute", left: at.x + at.w / 2, top: at.y + at.h * 0.06, transform: `scale(${k})` }}>
        <CountPay tally={{ prices: PRICES, counted, big: slamOf(2) }} at={{ x: 0, y: 0 }} />
      </div>
    </>
  );
}

export const lessonEnd: CoachedEnd = { says: `Two at once pay ${PRICES[1]}, not ${2 * PRICES[0]!}.`, ms: 3400, picture: ART.together, View: Together };
