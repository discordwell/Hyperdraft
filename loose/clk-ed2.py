p='beat.ts'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("""/** One of a row that sets out while others still strike: when, in ms from the beginning of the beat on the screen, and how long before its own beat begins. */
export interface SetsOut { id: string; nth: number; wait: number; lead: number }
/** Who of a row sets out during this beat, which has `ms`; each of them does so in one beat only. `quick`: 1 at the usual pace, less on a faster one. */
export function setsOut({ volley }: Blow, ms: number, quick = 1): SetsOut[] {
  if (!volley) return [];
  const { nth, of, next } = volley, real = ms / volleyOf(nth, of);
  let begins = ms;
  return next.flatMap((id, i) => {
    const its = nth + 1 + i, takes = volleyOf(its, of) * real, wait = begins - Math.max(0, COMES * quick - clockOf(takes).hits), lead = begins - Math.max(0, wait);
    begins += takes;
    return ownClock({ nth: its, of }) || wait >= ms || (wait < 0 && nth > 0) ? [] : [{ id, nth: its, wait: Math.max(0, wait), lead }];
  });
}
""","""/** What the frame makes of `volleyOf`, for the blows of a row beside each other: one that says less than 1 strikes where the eye is already, and gets .82 of it. */
const told = (nth: number, of: number): number => volleyOf(nth, of) * (nth > 0 && volleyOf(nth, of) <= PACED(nth) ? 0.82 : 1);
/** One of a row that sets out while others still strike: when, in ms from the beginning of the beat on the screen, and how long before its own beat begins. */
export interface SetsOut { wait: number; lead: number }
/** Who of a row is on its way, or sets out, during this beat, which has `ms`. `quick`: 1 at the usual pace, less on a faster one. */
export function setsOut({ volley }: Blow, ms: number, quick = 1): Map<string, SetsOut> {
  const out = new Map<string, SetsOut>();
  if (!volley) return out;
  const { nth, of, next } = volley, real = ms / told(nth, of);
  let begins = ms;
  next.forEach((id, i) => {
    const its = nth + 1 + i, takes = told(its, of) * real, wait = Math.max(0, begins - Math.max(0, COMES * quick - clockOf(takes).hits));
    if (wait < ms && !ownClock({ nth: its, of })) out.set(id, { wait, lead: begins - wait });
    begins += takes;
  });
  return out;
}
""")
open(p,'w').write(s)

p='layout.ts'; s=open(p).read()
r("""/** Whose workshop an attack goes for. */
""","""/** One that strikes is as large as if it stood in front, however small a crowd has made it; and nobody is a toy then. */
const FRONT = { desk: { h: 292, wide: 330 }, phone: { h: 114, wide: 146 } }, LEAST = 0.78;
export function grownFor(hall: Hall, card: Card, spot: Spot): number {
  const here = sizeOf(card, spot), front = sizeOf(card, FRONT[hall.phone ? 'phone' : 'desk']);
  return Math.max(1, Math.min(front.w / here.w, front.h / here.h) * Math.max(1, LEAST / bodyOf(card).k));
}

/** Where one of the two in a blow is at the contact, down to its feet, and how much larger than at home. */
export interface Meets { x: number; y: number; grown: number }
/** Who strikes and who stands in its way, at the contact. `shoots`: it does not go there, but out of the crowd it does, to be seen. */
export function meets(hall: Hall, board: Clankers, places: ReadonlyMap<string, Spot>, cores: Record<Who, { x: number; y: number }>, source: string, target: string, shoots: boolean): Map<string, Meets> {
  const out = new Map<string, Meets>(), from = places.get(source), to = places.get(target), card = board.cards[source];
  if (!from || !card) return out;
  const way = board.you.robots.includes(source) ? -1 : 1, grown = grownFor(hall, card, from), wide = sizeOf(card, from).w * grown, high = sizeOf(card, from).h * grown;
  if (to && board.cards[target]) {
    const more = grownFor(hall, board.cards[target], to), its = sizeOf(board.cards[target], to).w, x = to.x + way * (more - 1) * its * 0.2;
    out.set(target, { x, y: to.y, grown: more });
    const near = x - way * its * more * 0.42, least = grown * more > 1.1 ? near : way > 0 ? Math.max(near, from.x + (hall.phone ? 9 : 26)) : Math.min(near, from.x - (hall.phone ? 9 : 26));
    out.set(source, shoots ? { x: from.x, y: from.y, grown } : { x: least, y: to.y, grown });
  } else if (shoots) {
    const x = hall.mid - way * (wide / 2 + (hall.phone ? 14 : 50)), low = hall.bench - (hall.phone ? 24 : 44);
    out.set(source, grown > 1.12 ? { x: way > 0 ? Math.max(x, from.x) : Math.min(x, from.x), y: from.y + (low - from.y) * 0.8, grown } : { x: from.x, y: from.y, grown });
  } else {
    const core = cores[target === board.you.core ? 'you' : 'foe'];
    out.set(source, { x: core.x - way * ((hall.phone ? 26 : 70) + wide * 0.32), y: core.y + high * 0.12, grown });
  }
  return out;
}
/** The same as a place to stand on, for all that is reckoned from one. */
export const grownSpot = (spot: Spot, at: Meets | undefined): Spot => (at ? { ...spot, x: at.x, y: at.y, h: spot.h * at.grown, wide: spot.wide * at.grown } : spot);

/** Whose workshop an attack goes for. */
""")
open(p,'w').write(s)
