// The room a fight is in, behind everybody: its picture; the night in its window, which gets paler the less is left of it; and
// at the right somebody asleep at a desk. It is lit as it is painted: how much of the limit is left is said by its windows and by how he stands, never by
// a light of the page's (the owner, 2026-12-25: "I do think that agents do too much with light").

import type { Rect } from "../../../packages/shell/src/game.ts";
import { Asleep } from "./asleep.tsx";
import { LimitStrip } from "./light.tsx";
import { INK } from "./skin.tsx";
import { sleeperAt } from "./stand.ts";
import type { Night } from "./told.ts";
import { PICTURES, type Picture } from "./painted.ts";

/** Which room a fight is in, by its case (content/fights.ts). */
const ROOM: Readonly<Record<string, string>> = {
  first: "living", clock: "hall", puddle: "kitchen", cellar: "cellar", pantry: "kitchen", door: "hall", both: "kitchen", table: "living", parlour: "living", porch: "porch", landing: "hall",
  mat: "hall", hall: "hall", attic: "loft", web: "workshop", eaves: "loft", yard: "porch", kennel: "porch", boiler: "cellar", fireplace: "gable", window: "gable", legacy: "gable",
  mailbox: "suburb-street", cloud: "suburb-street", lights: "suburb-street", queen: "suburb-street", slats: "suburb-sunroom", bins: "suburb-garden", patio: "suburb-garden", roof: "suburb-garden", veranda: "suburb-garage", boathouse: "suburb-garage", mooring: "suburb-garage", stilts: "suburb-basement", river: "suburb-basement", drawer: "suburb-kitchen", galley: "suburb-kitchen", backdoor: "suburb-kitchen", steps: "suburb-living", lounge: "suburb-den", fir: "suburb-living", snow: "suburb-den", toys: "suburb-gardenroom", school: "suburb-school",
  corridor: "city-hallway", shutter: "city-hallway", copyshop: "city-hallway", socket: "city-laundry", jacket: "city-loft", office: "city-loft", training: "city-loft", boardroom: "city-boardroom", minutes: "city-boardroom", cuckoo: "city-diner", sill: "city-diner", lobby: "city-lobby", reception: "city-lobby", foyer: "city-lobby", wrapping: "city-lobby", lift: "city-dock", gate: "city-dock", debt: "city-square", bottleneck: "city-square", consensus: "city-square", racks: "servers",
};
/**
 * `stands`: the row of a painted room that everybody stands on, as a share of its height, in front of all that stands at its wall. `pane`: the
 * window of its own that the morning comes up in, by its corners in the picture's px; `glass`: one with a painted view in it, which gets paler as a
 * whole.
 */
type PaintedRoom = { readonly stands: number; readonly pane?: readonly (readonly [number, number])[]; readonly glass?: true };
const PAINTED: Readonly<Record<string, PaintedRoom>> = {
  living: { stands: 0.7, pane: [[664, 48], [1672, -26], [1672, 384], [664, 374]], glass: true }, kitchen: { stands: 0.78, pane: [[690, 141], [883, 141], [883, 327], [690, 327]], glass: true },
  hall: { stands: 0.775, pane: [[302, 171], [400, 190], [398, 474], [302, 466]], glass: true },
  cellar: { stands: 0.775, pane: [[88, 232], [110, 112], [138, 90], [180, 86], [228, 104], [268, 142], [284, 190], [281, 262], [204, 268]], glass: true },
  gable: { stands: 0.84, pane: [[390, 362], [390, 223], [697, 59], [965, 59], [1278, 223], [1278, 362]], glass: true }, workshop: { stands: 0.82, pane: [[599, 91], [1421, 91], [1421, 275], [599, 275]], glass: true },
  porch: { stands: 0.82, pane: [[313, 164], [1080, 164], [1080, 420], [313, 420]], glass: true }, servers: { stands: 0.86, pane: [[0, 40], [270, 170], [270, 560], [0, 640]], glass: true },
  loft: { stands: 0.755, pane: [[258, 101], [344, 138], [213, 327], [190, 324], [150, 312], [110, 300], [74, 291]] },
  "suburb-basement": { stands: 0.84, pane: [[490, 205], [1050, 205], [1050, 305], [490, 305]], glass: true },
  "suburb-garage": { stands: 0.84, pane: [[1250, 280], [1545, 160], [1545, 690], [1250, 600]], glass: true },
  "suburb-den": { stands: 0.84, pane: [[245, 115], [1330, 115], [1330, 500], [245, 500]], glass: true },
  "suburb-garden": { stands: 0.84, pane: [[250, 0], [1672, 0], [1672, 85], [1500, 250], [1540, 520], [790, 520], [790, 370], [370, 370], [370, 220]], glass: true },
  "suburb-gardenroom": { stands: 0.84, pane: [[415, 140], [1365, 140], [1365, 555], [415, 555]], glass: true },
  "suburb-kitchen": { stands: 0.85, pane: [[355, 115], [1050, 115], [1050, 420], [355, 420]], glass: true },
  "suburb-living": { stands: 0.83, pane: [[210, 110], [1090, 110], [1090, 410], [210, 410]], glass: true },
  "suburb-school": { stands: 0.84, pane: [[165, 110], [1310, 110], [1310, 440], [165, 440]], glass: true },
  "suburb-street": { stands: 0.82, pane: [[0, 0], [1672, 0], [1672, 165], [1520, 340], [1520, 540], [0, 540]], glass: true },
  "suburb-sunroom": { stands: 0.86, pane: [[0, 0], [1330, 0], [1330, 620], [0, 700]], glass: true },
  "city-boardroom": { stands: 0.83, pane: [[100, 80], [1500, 80], [1500, 470], [100, 470]], glass: true },
  "city-diner": { stands: 0.86, pane: [[285, 135], [1480, 135], [1480, 440], [285, 440]], glass: true },
  "city-dock": { stands: 0.84, pane: [[420, 0], [1170, 0], [1170, 190], [700, 190]], glass: true },
  "city-hallway": { stands: 0.86, pane: [[325, 75], [500, 110], [500, 470], [325, 470]], glass: true },
  "city-laundry": { stands: 0.86, pane: [[490, 150], [1380, 150], [1380, 330], [490, 330]], glass: true },
  "city-lobby": { stands: 0.86, pane: [[0, 0], [610, 0], [610, 570], [0, 700]], glass: true },
  "city-loft": { stands: 0.84, pane: [[440, 180], [1245, 180], [1245, 550], [440, 550]], glass: true },
  "city-square": { stands: 0.8, pane: [[430, 0], [1480, 0], [1480, 480], [430, 480]], glass: true },
};

/** The room a fight is in, by its backdrop. */
const roomOf = (backdrop: string): string => ROOM[backdrop.replace("bg/", "")] ?? "living";

/** Everything behind the figures. `rect`: the stage; `feet`: the row they stand on; `apron`: where the room ends and the black under the hand begins. */
export function RoomBehind(props: { readonly backdrop: string; readonly rect: Rect; readonly feet: number; readonly apron: number; readonly night: Night; readonly u: number }) {
  const { rect, feet, apron, night } = props, w = rect.w, room = roomOf(props.backdrop), painted = PICTURES[`room.${room}`]!, { stands, pane, glass } = PAINTED[room]!;
  // As wide as the stage, or as much wider as fills it from its foot row down to the apron and up to the top.
  const high = Math.max((w * painted.h) / painted.w, (apron - feet) / (1 - stands), feet / stands), wide = (high * painted.w) / painted.h, left = (w - wide) / 2, top = feet - high * stands;
  const who = night.sleeper === null ? undefined : PICTURES[`asleep.${night.sleeper}`];
  const s = sleeperAt(rect.w, feet, props.u);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: apron, overflow: "hidden", background: INK.night }}>
      <img src={painted.url} alt="" style={{ position: "absolute", left, top, width: wide, height: high, maxWidth: "none" }} />
      {pane !== undefined && <Pane night={night.night} pane={pane} glass={glass === true} of={painted} at={{ x: left, y: top, w: wide, h: high }} />}
      {night.sleeper !== null && (who === undefined ? <div style={{ position: "absolute", left: s.x, top: s.y }}><Asleep who={night.sleeper} u={props.u} /></div> : <Painted of={who} at={s} />)}
    </div>
  );
}

/** Somebody asleep as painted, as wide as their place, and on their screen the same ten lights as his, all out. */
function Painted({ of, at }: { readonly of: Picture; readonly at: Rect }) {
  const h = (at.w * of.h) / of.w, on = of.screen;
  return (
    <div style={{ position: "absolute", left: at.x, top: at.y + at.h - h, width: at.w, height: h }}>
      <img src={of.url} alt="" style={{ width: at.w, height: h, display: "block" }} />
      {on !== undefined && <span style={{ position: "absolute", left: (on[0] + on[2] / 2) * at.w, top: (on[1] + on[3] / 2) * h, transform: `translate(-50%, -50%) skewY(-14deg) scale(${((on[2] * at.w * 0.84) / 118).toFixed(3)}, ${((on[2] * at.w * 1.1) / 118).toFixed(3)})` }}><LimitStrip left={0} h={12} style={{ background: "none" }} /></span>}
    </div>
  );
}

/** How far the morning is up, in twenty steps, and what comes up with it: flat bands, the palest last. */
const upOf = (night: number): number => Math.round((1 - Math.max(0, Math.min(1, night))) * 20) / 20, BANDS = [INK.mid, INK.ice, INK.shade, INK.snow];

/** A window of the room's own picture: the morning comes up in it, behind its snow, or in all its view at once, which gets brighter by it and stays black where it is black. */
function Pane({ night, pane, glass, of, at }: { readonly glass: boolean; readonly night: number; readonly pane: readonly (readonly [number, number])[]; readonly of: { readonly w: number; readonly h: number }; readonly at: Rect }) {
  const v = Math.round(upOf(night) * 165), box = { position: "absolute", left: at.x, top: at.y } as const;
  if (glass) return <svg width={at.w} height={at.h} viewBox={`0 0 ${of.w} ${of.h}`} style={{ ...box, mixBlendMode: "color-dodge" }}><polygon points={pane.map((p) => p.join()).join(" ")} fill={`rgb(${v}, ${v}, ${Math.round(v * 0.9)})`} /></svg>;
  const ys = pane.map((p) => p[1]), top = Math.min(...ys), tall = Math.max(...ys) - top;
  return (
    <svg width={at.w} height={at.h} viewBox={`0 0 ${of.w} ${of.h}`} style={box}>
      <clipPath id="santa-own-sky"><polygon points={pane.map((p) => p.join()).join(" ")} /></clipPath>
      <g clipPath="url(#santa-own-sky)"><g style={{ transform: `translateY(${-upOf(night) * tall * 1.1}px)`, transition: "transform 700ms steps(8)" }}>{BANDS.map((b, i) => <rect key={b} x="0" y={top + tall * (1 + i * 0.18)} width={of.w} height={tall * (i === BANDS.length - 1 ? 1.2 : 0.19)} fill={b} />)}</g></g>
    </svg>
  );
}
