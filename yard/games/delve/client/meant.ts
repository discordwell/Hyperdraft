// The signs of a foe as the wiki's table of turns writes them (packages/wiki, `Meant`): the page's own, read off `intentOf`.

import { hitsYou } from "../../../packages/wiki/src/meant.ts";
import type { Meant } from "../../../packages/wiki/src/registry.ts";
import type { DelveObs } from "./shape.tsx";
import { calledOf } from "../mechanics/course/foes/called.ts";
import { bothSides, cameIn, courseOf, encounterOf, intentOf, onFeet, turnedIn, turnedMove } from "./table.tsx";

const BLOW: ReadonlySet<string> = new Set(["hit", "reach", "behind", "foot"]);
const cap = (s: string): string => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;

/**
 * The signs of a foe's next move, on its head and at its feet, each with its sentence without the move's name: a row of
 * the wiki's table of turns (shell `WikiParts.meant`): for one that stands there and sits its first turn out, that it
 * waits. None while the dark hides it.
 */
export function meantBy(o: DelveObs, foe: number): readonly Meant[] | null {
  const e = encounterOf(o.inner)?.enemies.find((x) => (x.uid as unknown as number) === foe);
  if (e?.justIn === true) return [{ glyph: "waits", n: null, times: 1, say: cameIn(calledOf(e.enemy)), tone: "quiet" }];
  if (e === undefined || e.intent === null || e.intentHidden === true) return null;
  const course = courseOf(o);
  const turned = turnedIn(o, foe), who = calledOf(e.enemy);
  const all = onFeet(intentOf(bothSides(turnedMove(e.intent, turned), course), who, false), course?.foes.find((x) => x.uid === foe));
  const name = `${e.intent.name}: `;
  return (all?.chips ?? []).map(({ glyph, n, times, tip }): Meant => {
    // A blow is said as every game's wiki says one, and what else is true of it after that.
    const say = cap(tip.startsWith(name) ? tip.slice(name.length) : tip).replace(/^(?:It|He|She) hits you (?:\d+ times )?for \d+\./, () => hitsYou(n ?? 0, times));
    return { glyph, n, times, say, ...(BLOW.has(glyph) && turned === 0 ? { hurts: "you" as const, tone: "hurts" as const } : { tone: "quiet" as const }) };
  });
}
