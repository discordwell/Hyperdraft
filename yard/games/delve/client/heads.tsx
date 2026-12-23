// The heads of foes, small: the act's boss beside what he hears, and who waits in each hard room on the act's map. One
// drawing for every page that shows who is met before he is met. Who that is comes from mechanics/course/hard-rooms.ts, as
// `DelveObs.heads`.

import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import type { StopWho } from "../../../packages/shell/src/ui/RunMap.tsx";
import { figureAspect, look } from "./art.tsx";
import type { MapHeads } from "./shape.tsx";

/** A foe's own head and shoulders, `h` square: the upper part of his figure. The boss's sign, and on the map a hard room's too. */
export function FoeHead(props: { readonly foe: string; readonly h: number }) {
  const { h } = props;
  const art = look.figureArt(props.foe);
  const tall = Math.round(h * 1.6);
  const w = Math.round(tall * figureAspect(art));
  return (
    <span aria-hidden="true" data-foe-head={props.foe} style={{ position: "relative", display: "inline-block", width: h, height: h, overflow: "hidden", flex: "none" }}>
      <span style={{ position: "absolute", left: Math.round((h - w) / 2), top: 0 }}>
        <Art artKey={art} w={w} h={tall} fit="contain" />
      </span>
    </span>
  );
}

/** The heads the shell's map draws in its stops, from who waits there. */
export const mapWho = (heads: MapHeads | undefined): Readonly<Record<string, StopWho>> => Object.fromEntries(Object.entries(heads ?? {}).map(([id, { foe, name }]) => [id, { name, head: (size) => <FoeHead foe={foe} h={size} /> }]));
