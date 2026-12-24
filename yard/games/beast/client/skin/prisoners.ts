// Which of several people in the same clothes one is (2026-12-24): "Three in a room are three different people". His art's
// key says it behind a `+`, as a stance's does: the first, the second or the third of his kind, by the order they came to
// the fight in, so he is the same man for as long as he is in it.

/** How many of them there are: the D-class (staff.ts), those of the Maz Hatters, who come by four (units2.ts), the small fry (fodder/), and those of the other numbers who come in twos and threes (scps/). */
const PEOPLE: Readonly<Record<string, number>> = {
  "enemy/beast_moth": 3, "enemy/beast_a2_specimen": 4,
  "enemy/beast_balloons": 3, "enemy/beast_hut": 3, "enemy/beast_gorilla": 2, "enemy/beast_pin": 4, "enemy/beast_lizard": 3, "enemy/beast_scout": 2,
  "enemy/beast_a2_gull": 4, "enemy/beast_a2_suit": 3, "enemy/beast_a3_scrap": 3,
  "enemy/beast_squonk": 3, "enemy/beast_a2_brass": 2, "enemy/beast_a3_squid": 3, "enemy/beast_a3_corgi": 3, "enemy/beast_a3_goat": 4, "enemy/beast_a3_gator": 3,
};
const MARK = "who_";

/** A figure's key as it stands for the `n`th thing of a fight: one of `PEOPLE`'s with which of them he is, any other's as it is. */
export function dressedAs(key: string, n: number): string {
  const which = n % (PEOPLE[key.split("+")[0]!] ?? 1);
  return which === 0 ? key : `${key}+${MARK}${which}`;
}
/** Which thing of its fight a figure of the stage is, by its id (shape.tsx `thingFigure`, and the sleepers in a cage): 0 for one that is none. */
export const nthOf = (figure: string): number => Number(/\d+$/.exec(figure)?.[0] ?? 0);
/** Which of them a key says. */
export const whoOf = (key: string): number => Number(key.split("+").find((x) => x.startsWith(MARK))?.slice(MARK.length) ?? 0);
