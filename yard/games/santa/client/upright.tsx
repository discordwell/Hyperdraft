// The page of a phone held upright (packages/shell/src/app/Upright.tsx): Santa with the present, as on the title, and under him the roof he is on,
// which goes on behind the black strip at the foot. Rules alone lay him in a window of any shape, so he stands there before the script has come.

import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { PICTURES } from "./painted.ts";

const KEY = "cover.up";
/** In the picture's pixels (art/pictures.py `upright`): how much night was put over the title's picture, the middle between his present and his elbow, how wide he is with both, and how far down he goes before the roof. */
const NIGHT = 460, MIDDLE = 645, HE = 650, KNEES = 760, ROOF = 960;
/** What the page keeps for its words, over him and under him. */
const OVER = "min(196px, 40cqh)", UNDER = "150px";

const { w, h } = PICTURES[KEY]!;
/** `--k`: how large one of the picture's pixels is: as large as he can be with face and present whole between the words, and never too narrow for the page. */
const CSS = `
.u-night { position: absolute; inset: 0; overflow: hidden; container-type: size; background: #092c62; }
.u-him { position: absolute; --k: max(min(100cqw / ${HE}, (100cqh - ${OVER} - ${UNDER}) / ${KNEES}), 100cqw / ${w});
  width: calc(var(--k) * ${w}); height: calc(var(--k) * ${h}); left: max(50cqw - var(--k) * ${MIDDLE}, 100cqw - var(--k) * ${w}); top: calc(max(${OVER}, 100cqh - ${UNDER} - var(--k) * ${ROOF}) - var(--k) * ${NIGHT}); }
@supports not (width: 1cqw) { .u-him { left: -46vw; width: 195vw; height: auto; bottom: 90px; top: auto; } }
`;

export function UprightNight() {
  return (
    <div className="u-night">
      <style>{CSS}</style>
      <div className="u-him"><Art artKey={KEY} w={760} h={Math.round((760 * h) / w)} fit="fill" /></div>
    </div>
  );
}
