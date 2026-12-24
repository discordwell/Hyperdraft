// The lengths every movement of this game is made of (docs/yard/only-skating/polish.md, "The grammar"), and the two ways a
// thing goes: what rides eases out, what falls speeds up and stops dead. The stage and the cue table take them as numbers, at
// Normal; what the page moves takes them as style variables at the player's own speed, none of them with motion off.

import { useLayoutEffect } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import type { Settings } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";

/** Ms at Normal. */
export const PACE = {
  /** Her hand to the board, and a control to the pointer; and the way back. */
  grab: 80,
  letGo: 120,
  /** The shortest way a thing goes, and a card's points up to the line. */
  short: 120,
  /** A flip about the board's long axis. */
  flip: 160,
  /** A thing on its way across the page, and a page over another. */
  way: 200,
  page: 220,
  /** One whole turn. */
  spin: 240,
  /** Over and onto the stones. */
  fall: 320,
  /** Rolling out of a landing. */
  roll: 380,
  /** What takes a landing gives this long. */
  knock: 60,
  /** Between two of a row that come, and two that go. */
  row: 70,
  away: 35,
  /** Before a sum, and once the last of them lies. */
  breath: 120,
  quiet: 300,
} as const;

export const CURVE = { ride: "cubic-bezier(.15,.75,.3,1)", fall: "cubic-bezier(.5,0,.9,.4)" } as const;

const cssName = (key: string): string => `--${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;

/** What a time is multiplied by at these settings: 1 at Normal, a half at Fast, 0 with nothing moving. */
export const paceOf = (s: Pick<Settings, "speed" | "motion">): number => (levelOf(s.motion) === "off" ? 0 : speedFactor[s.speed]);

/** The style variables at these settings: `--grab`, `--let-go`, `--way` and the rest in ms, `--ride-ease` and `--fall-ease` the curves. */
export function paceVars(settings: Pick<Settings, "speed" | "motion">, still = false): Readonly<Record<string, string>> {
  const k = still ? 0 : paceOf(settings);
  return { ...Object.fromEntries(Object.entries(PACE).map(([key, ms]) => [cssName(key), `${ms * k}ms`])), "--ride-ease": CURVE.ride, "--fall-ease": CURVE.fall };
}

/** The page one last went back to, by the shell's count of them (`ShellState.jump`), and when: it stands there finished, so nothing on it moves in its first moment. */
let jumped = { to: 0, at: -Infinity };
const FIRST_MOMENT = 80;

/** Keeps them on the page's root; whoever draws a page calls it once. None of it moves on a page whose clock is held. */
export function usePaceVars(): void {
  const store = useStore();
  const { shell } = useSnap(), { speed, motion } = shell.settings, jump = shell.jump ?? 0;
  if (jump !== jumped.to) jumped = { to: jump, at: shell.back === true ? performance.now() : -Infinity };
  useLayoutEffect(() => {
    for (const [name, value] of Object.entries(paceVars({ speed, motion }, store.clock.frozen()))) document.documentElement.style.setProperty(name, value);
  }, [store, speed, motion]);
}

/** How long a ms at Normal is on the page now: 0 where nothing moves. */
export function pageRate(): number {
  if (performance.now() - jumped.at < FIRST_MOMENT) return 0;
  const ms = Number.parseFloat(document.documentElement.style.getPropertyValue("--short"));
  return Number.isFinite(ms) ? ms / PACE.short : 0;
}

/** Something comes down onto its place from `from` times its size and stops dead, `after` a wait it is not seen in. */
export function comesDown(el: Element | null, from: number, after = 0): void {
  const k = pageRate();
  if (k === 0 || el === null) return;
  if (after > 0) el.animate([{ opacity: 0 }, { opacity: 0 }], { duration: after * k });
  el.animate([{ scale: from }, { scale: 1 }], { duration: PACE.short * k, delay: after * k, easing: CURVE.fall });
}
