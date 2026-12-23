p='layout.ts'; s=open(p).read()
def sub(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
sub("""/** So many are left at home on the side that has more. */
function duels(hall: Hall, attack: Attack, home: number): Fight {
  const { lanes, by } = attack, n = lanes.length, spots = new Map<string, Spot>(), side = by === 'you' ? 1 : -1;
  const set = (lane: Lane, c: number, y: number, h: number, wide: number) => {
    spots.set(lane.attacker, stand(hall, c + side * wide * 0.26, y, h, wide / 2));
    if (lane.blocker) spots.set(lane.blocker, stand(hall, c - side * wide * 0.26, y, h, wide / 2));
  };
""","""/** Everyone goes to the lane nearest to his place at home (`from`). So many (`rest`) are left there on the side that has more. */
function duels(hall: Hall, attack: Attack, rest: number, from: ReadonlyMap<string, Spot>): Fight {
  const { lanes, by } = attack, n = lanes.length, side = by === 'you' ? 1 : -1, pairs: (readonly [attacker: Spot, blocker: Spot])[] = [];
  const set = (c: number, y: number, h: number, wide: number) => pairs.push([stand(hall, c + side * wide * 0.26, y, h, wide / 2), stand(hall, c - side * wide * 0.26, y, h, wide / 2)]);
  const placed = (): Map<string, Spot> => {
    const goes = nearest(lanes.map((lane) => lane.attacker), pairs.map(([attacker]) => attacker), from);
    return new Map([...goes, ...lanes.flatMap(({ attacker, blocker }) => (blocker ? [[blocker, pairs.find((pair) => pair[0] === goes.get(attacker))![1]] as const] : []))]);
  };
""")
sub("Math.min(h, 1.2 * (ranks(hall, 'you', home, aside)[0]?.h ?? h));","Math.min(h, 1.2 * (ranks(hall, 'you', rest, aside)[0]?.h ?? h));")
sub("""    lanes.forEach((lane, i) => set(lane, hall.mid, best.y(i), best.h, 200));
    return { spots, aside: best.aside };""","""    lanes.forEach((_, i) => set(hall.mid, best.y(i), best.h, 200));
    return { spots: placed(), aside: best.aside };""")
sub("""  let i = 0;
  for (let row = 0; row < rows; row++) {""","""  for (let row = 0; row < rows; row++) {""")
sub("set(lanes[i++], hall.mid + (col","set(hall.mid + (col")
sub("""  return { spots, aside: { ...all, lo: (cols * wide) / 2 + 8 } };""","""  return { spots: placed(), aside: { ...all, lo: (cols * wide) / 2 + 8 } };""")
sub("Math.max(theirs, free.length)) : null;","Math.max(theirs, free.length), home) : null;")
sub(": duels(hall, attack, Math.max(left('you').length, left('foe').length))) : null;",": duels(hall, attack, Math.max(left('you').length, left('foe').length), at[attack.by])) : null;")
sub("import { other, type Attack, type Card, type Clankers, type Lane } from","import { other, type Attack, type Card, type Clankers } from")
open(p,'w').write(s)
