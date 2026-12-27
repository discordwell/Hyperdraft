import re,sys
p='layout.ts'; s=open(p).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70])
    s=s.replace(a,b)
sub("""/**
 * Where everything stands in the hall, in the hall's own units: from its middle outwards (`d`), down to the feet (`y`).
 * Pure sums over how many there are, so that a robot keeps its place as long as nobody comes or goes.
 */""","""/**
 * Where everything stands in the hall, in the hall's own units: from its middle outwards (`d`), down to the feet (`y`).
 * Pure sums over who has which place at home (`Homes`), so that whoever stands, stands.
 */""")
a=s.index("/** For one, two and three robots, the ground is set by eye. */"); b=s.index("/** One place: a robot `h` tall in `cell`")
s=s[:a]+s[b:]
a=s.index("/** The ground of a side where nobody fights. */"); b=s.index("/** The whole side. */")
s=s[:a]+'''/** A side has room for so many: only when there are more is the floor laid out anew. */
const ROOMS = { desk: [3, 7, 14, 20, 28, 40], phone: [3, 4, 8, 12, 16, 20, 28, 40] };
const roomFor = (hall: Hall, n: number): number => ROOMS[hall.phone ? 'phone' : 'desk'].find((room) => room >= n) ?? n;

/** The small ones are set by eye, so that the fourth moves the first three as little as can be. The best place comes first. */
const FLOOR: Record<number, readonly (readonly [d: number, y: number, h: number])[]> = {
  3: [[330, 694, 318], [596, 545, 258], [150, 412, 205]],
  7: [[350, 694, 222], [530, 694, 222], [170, 694, 222], [710, 694, 222], [360, 446, 196], [165, 446, 196], [556, 446, 196]],
};

/** The places of a side where nobody fights, the best ones first: in front, and there in the middle. */
function ground(hall: Hall, who: Who, room: number, yard: boolean): Spot[] {
  const best = (spots: Spot[]) => spots.sort((a, b) => b.y - a.y || Math.abs(a.x - across(hall, who, hall.phone ? 101 : 440 * hall.k)) - Math.abs(b.x - across(hall, who, hall.phone ? 101 : 440 * hall.k)));
  if (hall.phone) {
    const lo = yard ? 30 : 12, top = hall.wall + 92, low = hall.bench - 16;
    if (room > 4) return best(ranks(hall, who, room, { lo, hi: 192, low, top, roof: hall.wall + 24, tall: 118 }));
    const gap = (low - top) / (room - 1), column = Array.from({ length: room }, (_, i) => ({ ...stand(hall, across(hall, who, (lo + 190) / 2 + (i % 2 ? -15 : 13)), top + gap * i, Math.min(132, gap * 1.02), 128), spread: 1.6 }));
    return room === 3 ? [column[1], column[2], column[0]] : column.reverse(); // the first one stands in the middle
  }
  if (FLOOR[room]) return FLOOR[room].map(([d, y, h]) => stand(hall, across(hall, who, d * hall.k), y, h, room === 3 ? h * 1.1 : 180 * hall.k));
  return best(ranks(hall, who, room, { lo: 96 * hall.k, hi: 850 * hall.k, low: 696, top: 392, roof: 236, tall: 300, short: { y: 486, hi: 636 * hall.k } }));
}

/** A side at home: for how many it is laid out, and who has which place there. */
export interface Home { phone: boolean; room: number; at: ReadonlyMap<string, number> }
export type Homes = Record<Who, Home>;

/** Who comes takes a free place, the largest the best one; nobody else moves for him. Only with more than there is room for, or hardly
 * anybody left, does everyone take the nearest place on a floor laid out anew. The same again for the same robots. */
function settle(hall: Hall, board: Clankers, who: Who, ids: readonly string[], was?: Home): Home {
  const { phone } = hall, old = was?.phone === phone ? was : undefined, kept = ids.filter((id) => old?.at.has(id)), least = roomFor(hall, ids.length);
  const room = old && kept.length && roomFor(hall, ids.length + 1) === old.room ? old.room : least; // one fewer is no reason to close up
  if (old && room === old.room && kept.length === ids.length && old.at.size === ids.length) return old;
  let at: Map<string, number>;
  if (old && room !== old.room) {
    const from = ground(hall, who, old.room, false), to = ground(hall, who, room, false), near = nearest(kept, to, new Map(kept.map((id) => [id, from[old.at.get(id)!]])));
    at = new Map(kept.map((id) => [id, to.indexOf(near.get(id)!)]));
  } else at = new Map(kept.map((id) => [id, old!.at.get(id)!]));
  const taken = new Set(at.values()), free = Array.from({ length: room }, (_, i) => i).filter((i) => !taken.has(i));
  const size = (id: string) => (board.cards[id]?.mounts ?? 0) * 10 + bodyOf(board.cards[id] ?? { art: '' }).k;
  ids.filter((id) => !at.has(id)).sort((a, b) => size(b) - size(a)).forEach((id, i) => at.set(id, free[i]));
  return { phone, room, at };
}

/** Everybody's place at home, as they had it until now (`was`) and with those who have come and gone since. */
export function homesOf(hall: Hall, board: Clankers, zone: (who: Who) => readonly string[], was?: Homes): Homes {
  const you = settle(hall, board, 'you', zone('you'), was?.you), foe = settle(hall, board, 'foe', zone('foe'), was?.foe);
  return was && you === was.you && foe === was.foe ? was : { you, foe };
}

'''+s[b:]
sub("""const bulk = (card: Card | undefined): number => (card ? (card.mounts ?? 0) * 10 + bodyOf(card).k : 0);

""","")
sub("""type Sorted = (ids: readonly string[]) => string[];

/** A crowd attacks: whoever is stopped steps out of it to the line, face to face; those that stay at home wait at the wall. */
function pack(hall: Hall, attack: Attack, home: readonly string[], theirs: number, bySize: Sorted): Fight {""","""/** A crowd attacks, everyone from where he stands straight at the others: whoever is stopped steps out of it to the line, face to face; those that stay at home (`rest`) wait at the wall. */
function pack(hall: Hall, attack: Attack, rest: readonly string[], theirs: number, home: ReadonlyMap<string, Spot>): Fight {""")
sub("""  const wall = ranks(hall, by, home.length, phone""","""  const wall = ranks(hall, by, rest.length, phone""")
sub("""  bySize(home).forEach((id, i) => spots.set(id, wall[i]));
""","""  nearest(rest, wall, home).forEach((spot, id) => spots.set(id, spot));
""")
sub("""  const places = ranks(hall, by, free.length, hall.phone ? { lo, hi: 192, low: line?.aside.low ?? hall.bench - 16, top: hall.wall + 72, roof, tall: 112 } : { lo, hi: 850 * hall.k, low: 698, top: 440, roof, tall: 270, short: { y: 486, hi: 636 * hall.k } });
  bySize(free.map((l) => l.attacker)).forEach((id, i) => spots.set(id, places[i]));
""","""  const goes = free.map((l) => l.attacker), hi = Math.min(850 * hall.k, Math.max(lo + 640 * hall.k, ...goes.map((id) => Math.abs(home.get(id)!.x - hall.mid)))); // nobody goes back to attack
  const places = ranks(hall, by, goes.length, phone ? { lo, hi: 192, low: line?.aside.low ?? hall.bench - 16, top: hall.wall + 72, roof, tall: 112 } : { lo, hi, low: 698, top: 440, roof, tall: 270, short: { y: 486, hi: Math.min(hi, 636 * hall.k) } });
  nearest(goes, places, home).forEach((spot, id) => spots.set(id, spot));
""")
a=s.index("/** Who takes which of these places, so that"); b=s.index("/**\n * They send a crowd, one after another.")
s=s[:a]+'''/** Who takes which of these places, so that they walk least from where they stand: two never change places, and no ways cross. There may be more places than they need. */
function nearest(ids: readonly string[], spots: readonly Spot[], from: ReadonlyMap<string, Spot>): Map<string, Spot> {
  const to = [...spots], far = (i: number, spot: Spot) => (i < ids.length ? Math.hypot(spot.x - from.get(ids[i])!.x, spot.y - from.get(ids[i])!.y) : 0);
  for (let again = true; again;) {
    again = false;
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < to.length; j++) {
        if (far(i, to[j]) + far(j, to[i]) < far(i, to[i]) + far(j, to[j]) - 0.5) {
          [to[i], to[j]] = [to[j], to[i]];
          again = true;
        }
      }
    }
  }
  return new Map(ids.map((id, i) => [id, to[i]]));
}

/** Everyone's place. Who is attacked stays where he is; once one of them steps into the way, the others make what room it takes. */
export function placesOf(hall: Hall, board: Clankers, zone: (who: Who) => readonly string[], homes = homesOf(hall, board, zone)): Map<string, Spot> {
  const out = new Map<string, Spot>();
  const atHome = (who: Who): Map<string, Spot> => {
    const spots = ground(hall, who, homes[who].room, board.yard.length > 0);
    return new Map(zone(who).map((id) => [id, spots[homes[who].at.get(id)!]]));
  };
  const at = { you: atHome('you'), foe: atHome('foe') };
  const { attack } = board, sent = new Set(attack?.lanes.map((l) => l.attacker));
  const left = (who: Who) => zone(who).filter((id) => !sent.has(id) && !attack!.lanes.some((l) => l.blocker === id));
  const fight = attack ? (inPack(hall, attack) ? pack(hall, attack, left(attack.by), left(other(attack.by)).length, at[attack.by])
    : duels(hall, attack, Math.max(left('you').length, left('foe').length))) : null;
  fight?.spots.forEach((spot, id) => out.set(id, spot));
  for (const who of ['you', 'foe'] as const) {
    const home = at[who], rest = zone(who).filter((id) => !out.has(id)), fights = fight && rest.length < home.size;
    const stay = !fights || rest.every((id) => clear(board, id, home.get(id)!, fight.spots));
    const goes = stay ? home : nearest(rest, ranks(hall, who, rest.length, fight.aside), home);
    for (const id of rest) out.set(id, goes.get(id)!);
  }
  return seen(hall, board, out);
}

'''+s[b:]
sub("""export function settingOut(hall: Hall, board: Clankers, last: Attack, zone: (who: Who) => readonly string[]): Map<string, Spot> {
  const at = placesOf(hall, { ...board, attack: null }, zone), then = placesOf(hall, { ...board, attack: last }, zone);""","""export function settingOut(hall: Hall, board: Clankers, last: Attack, zone: (who: Who) => readonly string[], homes = homesOf(hall, board, zone)): Map<string, Spot> {
  const at = placesOf(hall, { ...board, attack: null }, zone, homes), then = placesOf(hall, { ...board, attack: last }, zone, homes);""")
open(p,'w').write(s)

p='Board.tsx'; s=open(p).read()
sub("import { grownSpot, hallFor, homeward, meets, placesOf,","import { grownSpot, hallFor, homesOf, homeward, meets, placesOf,")
sub(", type Hall, type Meets, type Spot } from './layout';",", type Hall, type Homes, type Meets, type Spot } from './layout';")
sub("""  const laid = useMemo(
    () => {
      const zoneOf = (who: Who) => (who === 'you' ? you : foe).map((c) => c.id);
      if (comes) {
        const then = placesOf(hall, comes, (who) => comes[who].robots), now_ = placesOf(hall, board, zoneOf);
        return new Map([...now_].map(([id, spot]) => [id, then.get(id) ?? spot]));
      }
      return sets && board.attack ? settingOut(hall, board, sets, zoneOf) : placesOf(hall, withGhosts(board, preview as Preview | null), zoneOf);
    },
    // `key` says who stands there.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [hall, board, key, sets, comes],
  );
""","""  const { laid, homes } = useMemo(
    () => {
      const zoneOf = (who: Who) => (who === 'you' ? you : foe).map((c) => c.id), all = withGhosts(board, preview as Preview | null), at = homesOf(hall, all, zoneOf, kept.current);
      if (comes) {
        const zoneThen = (who: Who) => comes[who].robots, then = placesOf(hall, comes, zoneThen, homesOf(hall, comes, zoneThen, at)), now_ = placesOf(hall, board, zoneOf, at);
        return { laid: new Map([...now_].map(([id, spot]) => [id, then.get(id) ?? spot])), homes: at };
      }
      return { laid: sets && board.attack ? settingOut(hall, board, sets, zoneOf, at) : placesOf(hall, all, zoneOf, at), homes: at };
    },
    // `key` says who stands there.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [hall, board, key, sets, comes],
  );
  // Whoever has come keeps the place he got. One that is only held over the floor has none yet; and what one looks back at has long been.
  useLayoutEffect(() => {
    if (!table.lookingBack && ![...you, ...foe].some((c) => c.ghost)) kept.current = homes;
  });
""")
sub("""  const key = [...you.map((c) => c.id), '|', ...foe.map((c) => c.id)].join();
""","""  const key = [...you.map((c) => c.id), '|', ...foe.map((c) => c.id)].join(), kept = useRef<Homes>();
""")
sub("<Crane board={board} hall={hall} places={places} aside","<Crane board={board} hall={hall} places={places} homes={homes} aside")
open(p,'w').write(s)

p='Crane.tsx'; s=open(p).read()
sub("import { across, placesOf, sizeOf, type Hall, type Spot } from './layout';","import { across, homesOf, placesOf, sizeOf, type Hall, type Homes, type Spot } from './layout';")
sub("export function Crane({ board, hall, places, aside, load }: { board: Clankers; hall: Hall; places: Map<string, Spot>; aside: boolean; load: Load | null }) {","export function Crane({ board, hall, places, homes, aside, load }: { board: Clankers; hall: Hall; places: Map<string, Spot>; homes: Homes; aside: boolean; load: Load | null }) {")
sub("""    return load?.theirs && !load.over && then ? placesOf(hall, then, (who) => then[who].robots).get(load.id) : undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [load?.id, load?.theirs, load?.over, hall]);""","""    if (!load?.theirs || load.over || !then) return undefined;
    const zone = (who: Who) => then[who].robots;
    return placesOf(hall, then, zone, homesOf(hall, then, zone, homes)).get(load.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [load?.id, load?.theirs, load?.over, hall, homes.foe]);""")
open(p,'w').write(s)
