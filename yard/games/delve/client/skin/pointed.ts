// The foe the mouse is on (fight.tsx `FigureTip`), for the stage: its edge catches the light.

let who: string | null = null;
const hears = new Set<() => void>();
export const pointed = (): string | null => who;
export function pointAt(figure: string | null): void {
  if (figure === who) return;
  who = figure;
  hears.forEach((hear) => hear());
}
export function onPointed(hear: () => void): () => void {
  hears.add(hear);
  return () => void hears.delete(hear);
}
