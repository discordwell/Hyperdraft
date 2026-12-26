// For whoever paints a piece of a chapter page: its drawing as it stands now, and on it where the game lays something in
// (red, dashed), where each mouth is (a dot), and what no balloon covers (blue). All else is ground for balloons.
//   chapters.html?pieces   chapters.html?pieces=foeEasy,dhan   …&kinds=picket,grinder (each with these ships)   …&parts=coatHooks,raw (each with these parts)

import type { Beat, BeatId } from "../../../story/comic/beats.ts";
import { BEATS } from "../../../story/comic/beats.ts";
import type { Page as Played } from "../../../players/comics.ts";
import { artOf } from "../art.ts";
import { SCENES, type Scene } from "../chapter/scenes.ts";
import { drawn } from "../draw.ts";
import type { Page } from "../page.ts";

type Piece = { readonly id: string; readonly beat: string; readonly scene: Scene; readonly page: Page };
/** What is set in where no run at hand has met the beat. */
const SAMPLE = { day: 9, n: 7, kind: "picket", other: "tagalong", id: "wilf", idA: "ramHead", idB: "boneSaw", stayed: 1 } as const;
const WIDE = 1104;

export function pieces(runs: readonly Played[], only: readonly string[], kinds: readonly string[] = [], parts: readonly string[] = []): readonly Piece[] {
  if (kinds.length + parts.length > 0) return [...kinds.map((kind) => [kind, { kind, other: kind }] as const), ...parts.map((idA) => [idA, { idA, idB: idA }] as const)].flatMap(([name, slots]) => only.flatMap((id) => SCENES[id as BeatId]!({ ...SAMPLE, ...slots } as never).map((scene, i): Piece => ({ id: `${name}-${id}${i}`, beat: name, scene, page: { id: `piece-${name}-${id}${i}`, comes: "cuts", panels: [{ id: `${id}${i}`, box: [48, 48, WIDE, 900], picture: { of: scene.of, ...(scene.lays === undefined ? {} : { lays: scene.lays }) }, sees: "" }] } }))));
  const met = runs.flatMap((r) => r.told.beats);
  return (Object.keys(SCENES) as BeatId[]).filter((id) => only.length === 0 || only.includes(id)).flatMap((id) => SCENES[id]!({ ...SAMPLE, ...met.find((b) => b.id === id)?.slots } as never).map((scene, i): Piece => ({ id: `${id}${i}`, beat: (BEATS[id] as Beat).sees, scene, page: { id: `piece-${id}${i}`, comes: "cuts", panels: [{ id: `${id}${i}`, box: [48, 48, WIDE, 900], picture: { of: scene.of, ...(scene.lays === undefined ? {} : { lays: scene.lays }) }, sees: "" }] } })));
}
export function Pieces({ all }: { readonly all: readonly Piece[] }) {
  return <div className="all">{all.map(({ id, beat, scene, page }) => {
    const it = artOf(scene.of), w = it?.w ?? 600, h = it?.h ?? 480, k = WIDE / w, high = h * k, [panel] = page.panels, sized: Page = { ...page, panels: [{ ...panel!, box: [48, 48, WIDE, high] }] };
    const lays = (scene.lays ?? []).flatMap(({ put, at = [0.5, 0.5], w: wide = 1 }) => { const a = artOf(put); return a === null || wide === 1 ? [] : [{ x: 48 + (at[0] - wide / 2) * WIDE, y: 48 + at[1] * high - (wide * WIDE * a.h) / a.w / 2, w: wide * WIDE, h: (wide * WIDE * a.h) / a.w }]; });
    const over = `${(scene.keep ?? []).map(([x, y, a, b]) => `<rect x="${48 + x * WIDE}" y="${48 + y * high}" width="${a * WIDE}" height="${b * high}" fill="#2878dc22" stroke="#2878dc" stroke-width="4"/>`).join("")}${lays.map((l) => `<rect x="${l.x}" y="${l.y}" width="${l.w}" height="${l.h}" fill="none" stroke="#d2301c" stroke-width="5" stroke-dasharray="18 12"/>`).join("")}${Object.values(scene.mouths ?? {}).map(([x, y]) => `<circle cx="${48 + x * WIDE}" cy="${48 + y * high}" r="11" fill="#d2301c" stroke="#fff" stroke-width="4"/>`).join("")}`;
    return <figure key={id}><div style={{ background: "#f4eedf" }} dangerouslySetInnerHTML={{ __html: drawn(sized, { art: artOf }).replace(/viewBox="0 0 1200 1600"/, `viewBox="30 30 ${WIDE + 36} ${high + 36}"`).replace(/<\/svg>$/, `${over}</svg>`) }} /><figcaption><b>{scene.of}</b> for {id.slice(0, -1)}, panel about {scene.wants ?? 1.3} to 1. {beat}</figcaption></figure>;
  })}</div>;
}
