// Which of several people in the same clothes one is (2026-12-24): "Three in a room are three different people". His art's
// key says it behind a `+`, as a stance's does: the first, the second or the third of his kind, by the order they came to
// the fight in, so he is the same man for as long as he is in it.

/** How many of them there are: the D-class (staff.ts), those of the Maz Hatters, who come by four (units2.ts), the small fry (fodder/), those of the other numbers who come in twos and threes (scps/), the two small ones the Doorman brings (fodder/), what comes after SCP-3125 (big/spider.ts), and whoever has a second one photographed (figures/film/shots.json). */
const PEOPLE: Readonly<Record<string, number>> = {
  "enemy/beast_moth": 3, "enemy/beast_a2_specimen": 4,
  "enemy/beast_balloons": 3, "enemy/beast_hut": 3, "enemy/beast_gorilla": 2, "enemy/beast_pin": 4, "enemy/beast_lizard": 3, "enemy/beast_scout": 2,
  "enemy/beast_guard": 2, "enemy/beast_hands": 2, "enemy/beast_shoes": 2, "enemy/beast_a2_patient": 2, "enemy/beast_chair": 2, "enemy/beast_bear": 2, "enemy/beast_rats": 2,
  "enemy/beast_a3_spider": 5,
  "enemy/beast_a2_gull": 4, "enemy/beast_a2_suit": 3, "enemy/beast_a3_scrap": 3,
  "enemy/beast_squonk": 3, "enemy/beast_a2_brass": 2, "enemy/beast_a3_squid": 3, "enemy/beast_a3_corgi": 3, "enemy/beast_a3_goat": 4, "enemy/beast_a3_gator": 3,
  "enemy/beast_a3_celebrant": 2, "enemy/beast_a3_scp_457": 2,
};
const MARK = "who_";

/** A figure's key as it stands for the `n`th thing of a fight: one of `PEOPLE`'s with which of them he is, any other's as it is. */
export function dressedAs(key: string, n: number): string {
  const which = n % (PEOPLE[key.split("+")[0]!] ?? 1);
  return which === 0 ? key : `${key}+${MARK}${which}`;
}
/**
 * Has everybody on a stage keep who he is for as long as he is on it, and no two of a kind there be one man while there are
 * others to be: whoever comes in is the first of them that nobody else there is. Regression (seen in the Showers,
 * 2026-12-24): by the numbers of the fight alone the prisoner who waited at the door was the one who stood in the room. `nths`: which of its kind each is in
 * the fight, where the page knows: the same as on his cell afterwards. `fight`: which fight is on.
 */
export function casting(): <F extends { readonly id: string; readonly art: string }>(figures: readonly F[], nths?: ReadonlyMap<string, number>, fight?: string) => readonly F[] {
  const is = new Map<string, number>();
  let on: string | undefined;
  return (figures, nths, fight) => {
    // The next fight counts its things from one again: its second thing is nobody the last one's second was.
    if (fight !== on) is.clear();
    on = fight;
    const there = new Set(figures.map((f) => f.id));
    for (const id of is.keys()) if (!there.has(id)) is.delete(id);
    const kindOf = (art: string): string => art.split("+")[0]!;
    return figures.map((f) => {
      const kind = kindOf(f.art), many = PEOPLE[kind];
      if (many === undefined) return f;
      let who = is.get(f.id);
      if (who === undefined) {
        const others = new Set(figures.filter((o) => o.id !== f.id && kindOf(o.art) === kind).map((o) => is.get(o.id)));
        const nth = nths?.get(f.id);
        who = nth !== undefined ? nth % many : Array.from({ length: many }, (_, k) => k).find((k) => !others.has(k)) ?? nthOf(f.id) % many;
        is.set(f.id, who);
      }
      return { ...f, art: dressedAs(f.art, who) };
    });
  };
}

/** Which thing of its fight a figure of the stage is, by its id (shape.tsx `thingFigure`, and the sleepers in a cage): 0 for one that is none. */
export const nthOf = (figure: string): number => Number(/\d+$/.exec(figure)?.[0] ?? 0);
/** Which of them a key says. */
export const whoOf = (key: string): number => Number(key.split("+").find((x) => x.startsWith(MARK))?.slice(MARK.length) ?? 0);
