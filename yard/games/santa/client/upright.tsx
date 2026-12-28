// The page of a phone held upright (packages/shell/src/app/Upright.tsx): Santa with the present, as on the title, and under him the roof he is on,
// which goes on behind the black strip at the foot; the night over him goes on behind the words. Rules alone lay him in the room between the two, so he stands there before the script has come.

import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { PICTURES } from "./painted.ts";
import { BOARD, Board } from "./promo.tsx";

const KEY = "cover.up";
/** In the picture's pixels (art/pictures.py `upright`): how much night was put over the title's picture and how much of it was cut off at the left, the middle between his present and the edge of his board, how wide he is with both, and how far down he goes before the roof. */
const NIGHT = 460, LEFT = 320, MIDDLE = 650, HE = 750, KNEES = 760, ROOF = 960;
/** The air between the words and him. */
const OVER = "min(22px, var(--room-h) * .06)";

const { w, h } = PICTURES[KEY]!;
/** `--k`: how large one of the picture's pixels is: as large as he can be with face and present whole between the words, and never too narrow for the page. */
const CSS = `
.u-him { position: absolute; --k: max(min(var(--room-w) / ${HE}, (var(--room-h) - ${OVER}) / ${KNEES}), var(--room-w) / ${w});
  width: calc(var(--k) * ${w}); height: calc(var(--k) * ${h}); left: max(var(--room-w) / 2 - var(--k) * ${MIDDLE}, var(--room-w) - var(--k) * ${w}); top: calc(max(${OVER}, var(--room-h) - var(--k) * ${ROOF}) - var(--k) * ${NIGHT}); }
`;

export function UprightNight() {
  return (
    <>
      <style>{CSS}</style>
      <div className="u-him"><Art artKey={KEY} w={760} h={Math.round((760 * h) / w)} fit="fill" /><Board x={BOARD.x - LEFT} y={BOARD.y + NIGHT} /></div>
    </>
  );
}
