// The heads of foes, small: the act's boss beside what he hears, and who waits in each hard room on the act's map. One
// drawing for every page that shows who is met before he is met. Who that is comes from mechanics/course/hard-rooms.ts, as
// `DelveObs.heads`.

import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import type { StopWho } from "../../../packages/shell/src/ui/RunMap.tsx";
import { figureAspect, look } from "./art.tsx";
import type { MapHeads } from "./shape.tsx";
import { foePage } from "./things.tsx";

/** Where a foe's head is in his figure: its middle across, its top, and how much a square round it takes, each in shares of his height. */
type Frame = { readonly x: number; readonly y: number; readonly side: number };
/** Those whose head is not over the middle of them. In a square on the middle The Thaw was all ice and the Lamp-thief all lamp. */
const FRAMES: Readonly<Record<string, Frame>> = {
  delve_thaw: { x: 0.4, y: -0.02, side: 0.86 },
  delve_serpent: { x: 0.27, y: -0.05, side: 0.56 },
  delve_adder: { x: 0.93, y: -0.08, side: 1.2 },
  delve_foreman: { x: .66, y: .02, side: .52 },
  delve_stowe: { x: 0.3, y: -0.02, side: 0.62 },
  delve_thief: { x: 0.35, y: 0.1, side: 0.74 },
};

/** A foe's own head and shoulders, `h` square. The boss's sign, and on the map a hard room's too. */
export function FoeHead(props: { readonly foe: string; readonly h: number }) {
  const { h } = props;
  const art = look.figureArt(props.foe), aspect = figureAspect(art);
  const at = FRAMES[props.foe] ?? { x: aspect / 2, y: 0, side: 1 / 1.6 };
  const tall = Math.round(h / at.side), wide = Math.round(tall * aspect);
  return (
    <span aria-hidden="true" data-foe-head={props.foe} style={{ position: "relative", display: "inline-block", width: h, height: h, overflow: "hidden", flex: "none" }}>
      <span style={{ position: "absolute", left: Math.round(h / 2 - at.x * tall), top: Math.round(-at.y * tall), width: wide, height: tall }}>
        <Art artKey={art} w={wide} h={tall} fit="contain" />
      </span>
    </span>
  );
}

/** Who waits at the map's stops: his name, the head a sign shows, and his page in the wiki. */
export const mapWho = (heads: MapHeads | undefined): Readonly<Record<string, StopWho>> =>
  Object.fromEntries(Object.entries(heads ?? {}).map(([id, { foe, name }]) => [id, { name, head: (size) => <FoeHead foe={foe} h={size} />, ...((page) => (page === null ? {} : { page }))(foePage(foe)) }]));

/** Who waits at a stop, in its words: his name, or how The King comes this time. */
export const whoSaid = (who: MapHeads[string] | undefined): string | undefined => who?.comes?.says ?? who?.name;
