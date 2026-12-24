// A card's face drawn large, to be read: in the yard where one is practised (yard.tsx), her gang gathered (gathered.tsx), and
// on its page in RULES (lore/thing.tsx).

import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import type { PgFace } from "./shape.tsx";

/** A desk's face is laid out at this share of the size it is drawn at, so that its words are larger than the shell's largest. */
export const DRAWN = 1.25;
/** Its width by its height. */
export const CARD_SHAPE = 152 / 212;

/** A card's face `high` px high, its words `DRAWN` times the shell's. */
export function Face(props: { readonly face: PgFace; readonly high: number; readonly zone?: string; readonly drawn: number }) {
  const w = Math.round((props.high * CARD_SHAPE) / props.drawn), h = Math.round(props.high / props.drawn);
  return (
    <span data-drawn={props.drawn} style={{ position: "relative", display: "block", flex: "none", width: w * props.drawn, height: h * props.drawn }}>
      <span style={{ position: "absolute", left: 0, top: 0, width: w, height: h, transformOrigin: "0 0", transform: `scale(${props.drawn})` }}>
        <Card face={props.face} w={w} h={h} {...(props.zone === undefined ? {} : { zone: props.zone })} tips={props.drawn > 1} kindWord={false} />
      </span>
    </span>
  );
}
