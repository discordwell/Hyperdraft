// What the figures do as the last room's lines run, told by the page (script-stage.tsx): his jaw (hero.ts) and her mouth
// (scp_3125.ts `terminal`) go with what each says, and ENTER goes down under her finger (enter_key.ts). One stage is drawn
// at a time. No three here.

export type Speaker = "him" | "her";

let now: Speaker | null = null;
export function says(by: Speaker | null): void {
  now = by;
}

/** Who speaks now, or null: whoever hears him turns his head that way. */
export const speaker = (): Speaker | null => now;

/** How far that one's mouth is open at a moment, in seconds: 0 shut, 1 wide. */
export const mouthOf = (who: Speaker, time: number): number => (now === who ? Math.abs(Math.sin(time * 11)) * (0.65 + 0.35 * Math.sin(time * 4.7)) : 0);

let down = 0;
/** How far down ENTER is, 0 to 1. */
export const enterDown = (): number => down;
export function pressEnter(k: number): void {
  down = k;
}
