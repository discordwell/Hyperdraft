// Who has come: a boss's name, said once in the largest letters of the game over the foot of the sky as he comes to a stop
// (beats.tsx `BOSS_COMES`), with the way he fights this time small under it, and gone before the cards are dealt. It grinds in from his side at one speed and stops dead.

import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { wayOf } from "../content/keys.ts";
import { BOSS_COMES } from "./beats.tsx";
import type { Landed, SkateObs } from "./shape.tsx";
import { weightOf } from "./table.tsx";
import { INK_EDGE, clamp01, useSince } from "./sum.tsx";

/** The boss of the fight on the page, by his name; "" for a fight with none. */
export const bossName = (o: SkateObs): string => (o.screen.view === "encounter" ? (o.screen.enemies.find((e) => weightOf(e.enemy) === "boss")?.name ?? "") : "");
/** The way he fights this time, by its name; null for one who has a single way. */
export const bossWay = (o: SkateObs): string | null => (o.screen.view === "encounter" ? wayOf(o.screen.case.id) : null);

/** `y`: where its middle is; `size`: its letters, on a page `wide`. */
export function BossName(props: { readonly comes: Pick<Landed, "replay" | "at"> | null; readonly name: string; readonly way: string | null; readonly wide: number; readonly y: number; readonly size: number }) {
  const still = levelOf(useSnap().shell.settings.motion) === "off";
  const t = useSince(props.comes);
  const { there, comes, stands, goes } = BOSS_COMES;
  if (t === null || (!still && t < there) || t >= there + comes + stands + goes) return null;
  const into = still ? 1 : clamp01((t - there) / comes), out = still ? 0 : clamp01((t - there - comes - stands) / goes);
  // As large as it was asked for, unless its name is too long for the page.
  const size = Math.min(props.size, (props.wide * 0.86) / Math.max(1, props.name.length * 0.52));
  return (
    <div aria-hidden="true" data-boss-name="" className="display" style={{ position: "absolute", left: 0, right: 0, top: props.y, textAlign: "center", fontSize: size, lineHeight: 1, whiteSpace: "nowrap", textTransform: "uppercase", color: "var(--paper)", textShadow: INK_EDGE, pointerEvents: "none", zIndex: "var(--z-live)", transform: `translate(${Math.round(((1 - into) * 0.8 - out * out) * props.wide)}px, -50%)` }}>
      {props.name}
      {props.way !== null && <div data-boss-way="" style={{ position: "absolute", left: 0, right: 0, top: "100%", fontSize: size * 0.4 }}>{props.way}</div>}
    </div>
  );
}
