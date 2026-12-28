// What two bosses have written on themselves, over their flat pictures: the Gatehouse Clock's hour with its hand (skin/clock.ts), and
// what each of the Giant's hammers takes (skin/giant.ts). Their bodies write it themselves, so only a browser with no 3D stage
// draws this. Regression (2026-12-24, somebody new to the clock): without it the clock stood at one all fight, and there
// was no number on either hammer.

import { useOwnStage } from "../../../packages/shell/src/cinema/available.ts";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { foe } from "../content/keys.ts";
import { writtenFrom } from "../mechanics/line/spots-bosses.ts";
import type { SpotTrickView } from "../mechanics/types.ts";
import { HEAD, hammersOf } from "./hammers.ts";
import { dialOf } from "./hour.tsx";
import type { FightLayout } from "./shape.tsx";

/** The dial as it is painted, in shares of the tower's height: how far its face reaches from the middle, and the plate the hour is written on. */
const FACE = 0.226, PLATE = 0.086;
const INKS = { face: "#e6dac0", ink: "#1b1714", bone: "#f1e9d6" } as const;

/** Its face over the painted one, whose hand stands at one. */
function Dial(props: { readonly f: FightLayout["foes"][number]; readonly hour: number }) {
  const { x, y } = dialOf(props.f), r = props.f.height * FACE;
  return (
    <svg data-written={props.hour} viewBox="-100 -100 200 200" style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r }}>
      <circle r={98} fill={INKS.face} />
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-2.5} y={-95} width={5} height={i % 3 === 0 ? 30 : 22} fill={INKS.ink} transform={`rotate(${i * 30})`} />)}
      <path d="M-4 -30V-52C-22 -48 -20 -66 -11 -72C-5 -77 -2 -83 0 -92C2 -83 5 -77 11 -72C20 -66 22 -48 4 -52V-30Z" fill={INKS.ink} transform={`rotate(${props.hour * 30})`} />
      <circle r={(PLATE / FACE) * 100} fill={INKS.ink} />
      <text className="display" textAnchor="middle" dominantBaseline="central" y={3} fontSize={62} fill={INKS.bone}>{props.hour}</text>
    </svg>
  );
}

/** How far off the middle of the head his body holds up the one in his flat picture is, in shares of it: to the right, and down. */
const OFF = { x: 0.09, y: 0.07 } as const;
/** What a hammer takes, on its head. */
function Weight(props: { readonly on: Rect; readonly takes: number }) {
  const { x, y, w, h } = props.on, head = (h * 2 * HEAD.high) / (2 * HEAD.high + HEAD.up);
  return <span className="display" data-written={props.takes} style={{ position: "absolute", left: x + w * OFF.x, top: y + h - head * (1 - OFF.y), width: w, height: head, display: "grid", placeItems: "center", fontSize: head * 0.8, lineHeight: 1, color: INKS.bone }}>{props.takes}</span>;
}

export function Written(props: { readonly f: FightLayout["foes"][number]; readonly enemy: string; readonly trick: Pick<SpotTrickView, "n" | "things"> | null }) {
  const own = useOwnStage(), { f, enemy, trick } = props;
  if (own || trick === null) return null;
  const takes = [trick.things["weighs_lands"], trick.things["weighs_rides"]];
  return (
    <span aria-hidden="true" style={{ pointerEvents: "none" }}>
      {enemy === foe("town_clock") && <Dial f={f} hour={trick.n} />}
      {hammersOf(f, enemy).map((on, i) => (takes[i] === undefined ? null : <Weight key={i} on={on} takes={writtenFrom(takes[i])} />))}
    </span>
  );
}
