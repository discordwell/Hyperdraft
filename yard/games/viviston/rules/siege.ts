// The siege tightens. Every quarter of the city that goes dark frees guns to look for her, so each time ten more are out
// the first blow of each foe in a turn is harder. One table: the fight adds it (`planned`), the bar says it where its lights are pointed at,
// the wiki prints it.
//
// The city's lights are one number: 40 are lit as a run begins, one goes out each day, and past 0 every day turns one black, down to -40: then the city has
// fallen and the run is lost. In the last battle the same number is fought over (asked for so by the owner, 2026-12-26).

/** So many quarters the city has. All lit, the last battle is won; all black, the city has fallen. */
export const WHOLE = 40;
/** The city has fallen: the run is lost. */
export const fallen = (lights: number): boolean => lights <= -WHOLE;

export type Tightening = {
  /** With this many quarters lit, or fewer. */
  readonly lights: number;
  /** The first blow of each foe in a turn is this much harder. */
  readonly harder: number;
};

export const SIEGE: readonly Tightening[] = [
  { lights: 30, harder: 1 },
  { lights: 20, harder: 2 },
  { lights: 10, harder: 4 },
  { lights: 0, harder: 8 },
  { lights: -10, harder: 14 },
  { lights: -20, harder: 20 },
];

/** How much harder the first blow of each foe in a turn is with so many quarters lit. */
export const harderAt = (lights: number): number => SIEGE.reduce((most, t) => (lights <= t.lights ? Math.max(most, t.harder) : most), 0);

/** The next step of the siege, or null when it has come to its last. */
export const nextAt = (lights: number): Tightening | null => SIEGE.find((t) => t.lights < lights) ?? null;

// ---------------------------------------------------------------------------
// The last battle: the owner's rules, 2026-12-26. "It also increases its light by 1 a turn (at 10, this becomes 2/turn, then 3/turn at 20, 4/turn at 30, up to 40). If you
// get to 40 you win"; "one for every 2 lights"; "following roughly the same growth mechanics" in the black; "At +1/0/-1, or the threshold where nobody gets any swarmers, no
// growth or progress." Keep them.

/**
 * For every ten lights the city strikes the flagship once in the battle: a quarter of its whole hull goes at once. Those that are lit as she lands count, and strike before her first turn: "anything that gives you
 * lights is really good", and who comes in the dark has the whole of it before her. The lights "essentially represent the strength of the human resistance", and with two bars that knew nothing of each other the
 * last battle "was a slog" (the owner, 2026-12-27). So what she breaks and what the city breaks are one bar.
 */
export const PER = 10;
export const STORMS: readonly number[] = Array.from({ length: WHOLE / PER - 1 }, (_, i) => PER * (i + 1));
export const stormOf = (hull: number): number => Math.ceil(hull / 4);
/** How often the city strikes before her first turn, for whoever lands with so many. */
export const volleysAt = (lights: number): number => STORMS.filter((mark) => mark <= lights).length;
/** The last of those marks that so many lights have passed; 0: none. */
export const stormedAt = (lights: number): number => STORMS.reduce((at, mark) => (lights >= mark ? mark : at), 0);

/** One Swarmer for so many lights, ours and theirs alike. "I'm thinking like one for every 2 lights", and "you'll want to find the right balance" (the owner). With 3 waiting cost nothing: who came on day 69 won as often as who came on day 33 (counted 2026-12-26). */
export const EACH = 2;
/** From so many lights on so many more come on as a turn ends. */
export const GROWTH: readonly { readonly from: number; readonly by: number }[] = [{ from: EACH, by: 1 }, { from: 10, by: 2 }, { from: 20, by: 3 }, { from: 30, by: 4 }];
/** Swarmers with so many lights: hers, or less than 0: theirs. */
export const swarmersAt = (lights: number): number => Math.trunc(lights / EACH) + 0;
/** What the lights change by as a turn ends, before any ship puts some out. */
export const growsAt = (lights: number): number => Math.sign(lights) * GROWTH.reduce((by, step) => (Math.abs(lights) >= step.from ? step.by : by), 0) + 0;
/**
 * So many lights one loose ship puts out as a turn ends: the brake that the owner agreed to (2026-12-26). By growth alone 30 lights win in three turns. It is the only thing that grows with the
 * lights against her: no ship may be stronger because more of the city is lit, for the lights reward whoever goes straight for Viviston (asked for so, 2026-12-26).
 */
export const PUTS_OUT: readonly { readonly from: number; readonly by: number }[] = [{ from: 1, by: 1 }];
export const putsOutAt = (lights: number): number => PUTS_OUT.reduce((by, step) => (lights >= step.from ? step.by : by), 0);
/** The lights after a turn at whose end loose ships put `out` so many. They can take the light and never bring the black: below 2 nothing grows any more. */
export const lightsAfter = (lights: number, out: number): number => (lights > 0 ? Math.max(0, Math.min(WHOLE, lights + growsAt(lights) - out)) : Math.max(-WHOLE, lights + growsAt(lights)));

/** Whom Swarmers can be sent to besides ships and wounds (`w0` to `w4`): she herself, all her wounds alike and what blood she lacks. */
export const HER = "her";
/** Everybody that Swarmers can go to: ships with the grip that holds each (null: nothing does), wounds with their size, and the blood she lacks. */
export type Field = { readonly ships: readonly { readonly id: string; readonly holds: number | null }[]; readonly wounds: readonly { readonly id: string; readonly n: number }[]; readonly lacks: number };
/** So many, one after the other round these places, and none to one that is full. Answers how many are over. */
function deal(n: number, to: readonly { readonly id: string; readonly room: number }[], out: Map<string, number>): number {
  const room = to.map((x) => ({ ...x }));
  let left = n;
  while (left > 0 && room.some((x) => x.room > 0)) for (const x of room) {
    if (left <= 0 || x.room <= 0) continue;
    x.room--;
    left--;
    out.set(x.id, (out.get(x.id) ?? 0) + 1);
  }
  return left;
}
/**
 * Where so many Swarmers go that are sent to `aim`. To a ship: as many as hold it, all of them where nothing does, and the others evenly over the other ships. To a wound: as many as
 * close it, and the others evenly over the other wounds, never more than closes one. To her: all wounds alike, and those that lie on none give blood, until she is full. What is
 * over goes evenly to the ships. They go by nothing else: no blow, and none of her hands (asked for so by the owner, 2026-12-26). `HER` has those that only give blood.
 */
export function spread(n: number, aim: string, { ships, wounds, lacks }: Field): ReadonlyMap<string, number> {
  const out = new Map<string, number>(), any = Number.POSITIVE_INFINITY, ship = ships.find((x) => x.id === aim), wound = wounds.find((x) => x.id === aim);
  let left = Math.max(0, n);
  const some = (id: string, most: number): void => { const k = Math.min(left, most); if (k > 0) out.set(id, k); left -= Math.max(0, k); };
  if (ship !== undefined) some(aim, ship.holds ?? any);
  else {
    if (wound !== undefined) some(aim, wound.n);
    left = deal(left, wounds.filter((x) => x !== wound).map((x) => ({ id: x.id, room: x.n })), out);
    if (wound === undefined) some(HER, lacks - [...out.values()].reduce((a, b) => a + b, 0));
  }
  left = deal(left, ships.filter((x) => x !== ship).map((x) => ({ id: x.id, room: any })), out);
  // With no other ship there they all stay on this one.
  if (ship !== undefined && left > 0) out.set(aim, (out.get(aim) ?? 0) + left);
  return out;
}
