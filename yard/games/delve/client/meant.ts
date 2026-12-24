// The signs of a foe as the wiki's table of turns writes them (packages/wiki, `Meant`): the page's own, read off `intentOf`.

import type { Observation } from "../../../packages/core/src/index.ts";
import type { Meant } from "../../../packages/wiki/src/registry.ts";
import type { CourseView } from "../mechanics/types.ts";
import { COURSE } from "../mechanics/types.ts";
import { bothSides, encounterOf, intentOf, onFeet } from "./table.tsx";

const BLOW: ReadonlySet<string> = new Set(["hit", "reach", "behind", "foot"]);
const cap = (s: string): string => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;

/**
 * The signs of a foe's next move, on its head and at its feet, each with its sentence without the move's name: a row of
 * the wiki's table of turns (shell `WikiParts.meant`). None while the dark hides it.
 */
export function meantBy(o: Observation, foe: number): readonly Meant[] | null {
  const e = encounterOf(o)?.enemies.find((x) => (x.uid as unknown as number) === foe);
  if (e === undefined || e.intent === null || e.intentHidden === true || e.justIn) return null;
  const course = encounterOf(o)!.mech?.[COURSE] as CourseView | undefined;
  const all = onFeet(intentOf(bothSides(e.intent, course), false), course?.foes.find((x) => x.uid === foe));
  const name = `${e.intent.name}: `;
  return (all?.chips ?? []).map(({ glyph, n, times, tip }): Meant => {
    const say = cap(tip.startsWith(name) ? tip.slice(name.length) : tip);
    return { glyph, n, times, say, ...(BLOW.has(glyph) ? { hurts: "you" as const, tone: "hurts" as const } : { tone: "quiet" as const }) };
  });
}
