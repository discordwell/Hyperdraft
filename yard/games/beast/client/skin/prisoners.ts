// Which D-class one is (2026-12-24): "Three in a room are three different people". His art's key says it behind a `+`, as a
// stance's does: the first, the second or the third face and number of staff.ts, by the order they came to the fight in,
// so he is the same man for as long as he is in it.

const PRISONER = "enemy/beast_moth", MARK = "who_";

/** A figure's key as it stands for the `n`th thing of a fight: a D-class's with whose face he has, any other's as it is. */
export function dressedAs(key: string, n: number): string {
  return key.split("+")[0] === PRISONER && n % 3 !== 0 ? `${key}+${MARK}${n % 3}` : key;
}
/** Which thing of its fight a figure of the stage is, by its id (shape.tsx `thingFigure`, and the sleepers in a cage): 0 for one that is none. */
export const nthOf = (figure: string): number => Number(/\d+$/.exec(figure)?.[0] ?? 0);
/** Which of the three a key says. */
export const prisonerOf = (key: string): number => Number(key.split("+").find((x) => x.startsWith(MARK))?.slice(MARK.length) ?? 0);
