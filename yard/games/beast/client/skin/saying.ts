// Who says a line of the last room's script on the stage now: the page says it (script-stage.tsx), and his jaw (hero.ts)
// and her mouth (scp_3125.ts `terminal`) go with it. One stage is drawn at a time. No three here.

export type Speaker = "him" | "her";

let now: Speaker | null = null;
export function says(by: Speaker | null): void {
  now = by;
}

/** How far that one's mouth is open at a moment, in seconds: 0 shut, 1 wide. */
export const mouthOf = (who: Speaker, time: number): number => (now === who ? Math.abs(Math.sin(time * 11)) * (0.65 + 0.35 * Math.sin(time * 4.7)) : 0);
