// Who has come: a boss's name, or whom a hard fight is against, said once in the largest letters of the game on the bare wall beside him, as he comes to a
// stop or is lit (beats.tsx `BOSS_COMES`), while her cards are dealt under it. It grinds out from behind him at one speed and
// stops dead.

import { useEffect, useRef, useState } from "react";
import type { EncounterView } from "../../../packages/core/src/index.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { BOSS_COMES } from "./beats.tsx";
import { foe, wayOf } from "../content/keys.ts";
import type { BossIn } from "./shape.tsx";
import { kindOfFoe, weightOf } from "./table.tsx";
import { paceOf } from "./pace.ts";
import { INK_EDGE, clamp01, useSince } from "./sum.tsx";

/**
 * The boss, or whoever a hard fight is against, among the foes a page lays out (table.tsx `laidFoes`), by his name, and the way he fights, where he has more than one; "" for a fight with none. The page's
 * own observation still has the one who fell while the next one stands in his place, and the layout has none for him.
 */
export const bossName = (enc: EncounterView): { readonly uid: number | null; readonly name: string; readonly way: string | null } => {
  // Whoever comes out of Velvet is whom the fight is against from then on.
  const boss = enc.enemies.find((e) => e.enemy === foe("receiver")) ?? enc.enemies.find((e) => weightOf(e.enemy) === "boss") ?? enc.enemies.find((e) => kindOfFoe(e.enemy) === "hard");
  return { uid: (boss?.uid as number | undefined) ?? null, name: boss?.name ?? "", way: boss === undefined ? null : wayOf(String(enc.case.id)) };
};
/** The way's name, under his: of his letters' size, and how far under, of its own. */
const WAY = { size: 0.42, under: 0.15 } as const;
/** The ink round its letters, px: what is cut off where he begins leaves it whole above and below. */
const INK = 4;

/** His name in the lines it stands in: as many as make the longest of them shortest, two at the most. */
export function inLines(name: string): readonly string[] {
  const words = name.split(" ");
  const cuts = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")] as const);
  const long = (c: readonly string[]): number => Math.max(...c.map((x) => x.length));
  return cuts.length === 0 ? [name] : cuts.reduce((a, b) => (long(b) < long(a) ? b : a));
}
/** How much of its letters' size a line of so many letters is wide, and how far from him it ends. */
const LETTER = 0.44, BESIDE = 0.26;

/** As `useSince`, and on by the page's own clock once the replay is over, `long` in all: she can act before he has been read. */
function useRunOut(at: BossIn | null, pace: number, long: number): number | null {
  const { clock } = useStore(), told = useSince(at), last = useRef<{ readonly of: BossIn; readonly t: number; readonly now: number } | null>(null);
  const [, frame] = useState(0), since = (now: number, was: { readonly t: number; readonly now: number }) => was.t + (now - was.now) / (pace || 1);
  const runs = at !== null && told === null && last.current?.of === at && since(clock.now(), last.current) < long;
  if (at !== null && told !== null) last.current = { of: at, t: told, now: clock.now() };
  useEffect(() => {
    if (!runs) return;
    let on = true;
    clock.loop(() => { if (on) frame((n) => n + 1); return on; });
    return () => { on = false; };
  }, [clock, runs]);
  const was = last.current;
  return told ?? (runs && was !== null ? since(clock.now(), was) : null);
}

/** The name as it is laid between `from` and `his`, where he begins: as large as asked for, unless the longest of its lines is too long for what lies there; and how wide it stands, the gap to him with it. */
export function laidName(name: ReturnType<typeof bossName>, his: number, asked: number, from = 0): { readonly lines: readonly string[]; readonly size: number; readonly wide: number } {
  const lines = inLines(name.name), long = Math.max(...lines.map((x) => x.length), (name.way?.length ?? 0) * WAY.size) * LETTER + BESIDE, size = Math.min(asked, ((his - from) * 0.94) / long);
  return { lines, size, wide: long * size };
}

/** `his`: where he begins, across the page: it comes out from behind him and ends there; `from`: what it stands clear of on its other side; `size`: its letters. */
export function BossName(props: { readonly comes: BossIn | null; readonly name: ReturnType<typeof bossName>; readonly his: number; readonly from?: number; readonly y: number; readonly size: number }) {
  const { settings } = useSnap().shell, still = levelOf(settings.motion) === "off";
  const { comes, stands, goes } = BOSS_COMES, there = props.comes?.there ?? 0;
  const t = useRunOut(props.comes, paceOf(settings), there + comes + stands + goes);
  if (t === null || (!still && t < there) || t >= there + comes + stands + goes) return null;
  const into = still ? 1 : clamp01((t - there) / comes), out = still ? 0 : clamp01((t - there - comes - stands) / goes);
  const { lines, size, wide } = laidName(props.name, props.his, props.size, props.from);
  // It ends where he begins, so it comes out from behind him, and goes back there: into his shade, for his outline is no
  // straight line. Regression (played by thumb, 2026-12-28): cut off sharp beside the Town Clock, it read as a name too long.
  const shade = `linear-gradient(to left, transparent, #000 ${Math.round(size * BESIDE)}px)`;
  return (
    <div aria-hidden="true" data-boss-name="" className="display" style={{ position: "absolute", left: 0, width: props.his, top: props.y, overflow: "hidden", WebkitMask: shade, mask: shade, padding: `${INK}px 0`, transform: "translateY(-50%)", pointerEvents: "none", zIndex: "var(--z-live)" }}>
      <div style={{ textAlign: "right", paddingRight: `${BESIDE}em`, fontSize: size, lineHeight: 0.98, whiteSpace: "nowrap", textTransform: "uppercase", color: "var(--paper)", textShadow: INK_EDGE, transform: `translateX(${Math.round((1 - into + out * out) * wide)}px)` }}>
        {lines.map((x) => <div key={x}>{x}</div>)}
        {props.name.way !== null && <div data-boss-way="" style={{ marginTop: `${WAY.under}em`, fontSize: `${WAY.size}em` }}>{props.name.way}</div>}
      </div>
    </div>
  );
}
