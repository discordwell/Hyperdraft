import { describe, expect, it } from 'vitest';
import { coreAt } from './Floor';
import { EDGE, grownSpot, hallFor, homesOf, homeward, meets, placesOf, sending, settingOut, sizeOf, type Homes, type Spot } from './layout';
import type { Card, Clankers, Lane } from './types';

const BODIES = ['tinkerling', 'tungsten_walker', 'embankment', 'foundryman', 'counterweight_walker', 'scout_drone', 'heavy_assembly', 'loop_engine'];

function hall(foe: number, you: number, by: 'you' | 'foe', sent: number, blocked: number): Clankers {
  const cards: Record<string, Card> = {};
  const side = (who: string, n: number) => Array.from({ length: n }, (_, i) => {
    cards[`${who}${i}`] = { name: '', kind: 'chassis', text: '', art: `/x/${BODIES[(i * 3 + n) % 8]}.png`, printed_cost: 1, mounts: i % 4 };
    return `${who}${i}`;
  });
  const robots = { foe: side('foe', foe), you: side('you', you) }, other = by === 'you' ? 'foe' : 'you';
  const lanes = robots[by].slice(0, sent).map((attacker, i) => ({ attacker, blocker: i < blocked ? robots[other][i] : null }) as Lane);
  return { cards, foe: { robots: robots.foe }, you: { robots: robots.you }, yard: ['p'], attack: lanes.length ? { by, lanes } : null } as unknown as Clankers;
}

// The power of a robot that attacked stood under another one's body just when a block was asked for (2026-12-22).
describe('the two numbers of every robot', () => {
  it.each([[1728, 894], [1440, 860], [1280, 680], [390, 800], [360, 596]])('lie on nobody else’s, and they and the figure inside the hall: %i by %i', (w, h) => {
    const at = hallFor(w, h), wrong: string[] = [];
    for (const [foe, you] of [[1, 2], [2, 2], [3, 3], [2, 5], [5, 4], [8, 3], [6, 9], [12, 12]]) {
      for (const by of ['you', 'foe'] as const) {
        const own = by === 'you' ? you : foe, other = by === 'you' ? foe : you;
        for (let sent = 0; sent <= own; sent++) {
          for (let blocked = 0; blocked <= Math.min(sent, other); blocked++) {
            const board = hall(foe, you, by, sent, blocked), places = placesOf(at, board, (who) => board[who].robots);
            const signs = [...places].flatMap(([id, s]) => [-1, 1].map((d) => ({ id, x: s.x + d * s.spread * s.r, y: s.y, r: s.r })));
            if (places.size !== foe + you) wrong.push(`${foe} v ${you}: ${places.size} places`);
            for (const [id, s] of places) { // a robot farthest out stood with its elbow off the screen (2026-12-23)
              const { w: wide } = sizeOf(board.cards[id], s);
              if (s.x - wide / 2 < -0.01 || s.x + wide / 2 > at.w + 0.01) wrong.push(`${foe} v ${you}, ${by} sends ${sent}, ${blocked} blocked: the figure of ${id} outside`);
            }
            signs.forEach((a, i) => {
              const edge = Math.max(foe, you) > 3 ? 0 : EDGE;
              if (a.x - a.r < edge || a.x + a.r > at.w - edge) wrong.push(`${foe} v ${you}, ${by} sends ${sent}, ${blocked} blocked: ${a.id} outside`); // two were cut by a phone's edge (2026-12-24)
              signs.slice(i + 1).forEach((b) => {
                const near = Math.hypot(a.x - b.x, a.y - b.y) / (a.r + b.r);
                if (a.id !== b.id && near < 0.86) wrong.push(`${foe} v ${you}, ${by} sends ${sent}, ${blocked} blocked: ${a.id} on ${b.id} ${near.toFixed(2)}`);
              });
            });
          }
        }
      }
    }
    expect(wrong).toEqual([]);
  });
});

// Each one of ten that was sent had the whole hall laid out anew, nine times in two seconds (the critic, 2026-12-23).
it('while a crowd sets out, only those who are sent move, each of them once', () => {
  const at = hallFor(1728, 894), zone = (board: Clankers) => (who: 'you' | 'foe') => board[who].robots, all = hall(9, 3, 'foe', 7, 0);
  const steps = [0, 1, 2, 3, 4, 5, 6, 7].map((n) => ({ kind: n ? 'send' : 'end', by: 'foe', board: { ...all, phase: 'attacking', attack: n ? { by: 'foe', lanes: all.attack!.lanes.slice(0, n) } : null } as unknown as Clankers }));
  const home = placesOf(at, steps[0].board, zone(all)), goes = placesOf(at, all, zone(all));
  for (let n = 1; n < 7; n++) {
    const { board } = steps[n], now = settingOut(at, board, sending(steps, n)!, zone(all)), sent = board.attack!.lanes.map((l) => l.attacker);
    for (const [id, spot] of now) expect(spot).toEqual((sent.includes(id) ? goes : home).get(id));
  }
  expect(sending([...steps, { kind: 'fight', by: 'foe', board: all }], 7)).toBeNull(); // and with the last of them the hall is laid out
});

// Yours changed places as their third or fourth set out, and again as the workshop fell (the critic, 2026-12-23).
it('who is attacked stays where he is, however many come, and nobody changes places when one steps into the way', () => {
  for (const [w, h] of [[1728, 894], [1280, 680], [390, 800], [360, 596]]) {
    const at = hallFor(w, h);
    for (const you of [1, 2, 3, 5, 8]) for (const foe of [1, 3, 7, 11]) {
      const zone = (board: Clankers) => (who: 'you' | 'foe') => board[who].robots, all = hall(foe, you, 'foe', foe, 0), home = placesOf(at, { ...all, attack: null }, zone(all));
      const mine = all.you.robots, places = (lanes: Lane[]) => placesOf(at, { ...all, attack: { by: 'foe', lanes } } as unknown as Clankers, zone(all));
      for (let sent = 1; sent <= foe; sent++) for (const id of mine) expect(places(all.attack!.lanes.slice(0, sent)).get(id)).toMatchObject({ x: home.get(id)!.x, y: home.get(id)!.y });
      for (const blocker of mine) {
        const then = places(all.attack!.lanes.map((lane, i) => (i ? lane : { ...lane, blocker }))), rest = mine.filter((id) => id !== blocker);
        rest.forEach((a, i) => rest.slice(i + 1).forEach((b) => {
          const far = (p: string, q: string) => Math.hypot(home.get(p)!.x - then.get(q)!.x, home.get(p)!.y - then.get(q)!.y);
          expect(far(a, a) + far(b, b)).toBeLessThan(far(a, b) + far(b, a) + 1.5); // no two of them walk to each other's side
        }));
      }
    }
  }
});

// The fourth sent three to other places, the fifth all of them, and a gun welded on put its robot behind the plain ones (played by hand, 2026-12-23).
it('who has a place keeps it: only a fourth, an eighth and a fifteenth make the others close up, and nobody changes places with another', () => {
  for (const [w, h, full] of [[1728, 894, [3, 7]], [1280, 680, [3, 7]], [390, 800, [3, 4, 8, 12]], [360, 596, [3, 4, 8, 12]]] as const) {
    const at = hallFor(w, h), all = hall(1, 14, 'you', 0, 0), far = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.y - b.y);
    const stood = (board: Clankers, was?: Homes) => { const zone = (who: 'you' | 'foe') => board[who].robots, homes = homesOf(at, board, zone, was); return { homes, places: placesOf(at, board, zone, homes) }; };
    const of = (ids: string[]): Clankers => ({ ...all, you: { ...all.you, robots: ids } });
    let last = stood(of(['you0']));
    for (let n = 2; n <= 14; n++) {
      const ids = all.you.robots.slice(0, n), old = ids.slice(0, -1), heavier = { ...of(ids), cards: { ...all.cards, you1: { ...all.cards.you1, mounts: 5 } } }, now = stood(heavier, last.homes);
      if (!full.includes(n - 1 as never)) for (const id of old) expect(now.places.get(id)).toMatchObject({ x: last.places.get(id)!.x, y: last.places.get(id)!.y });
      old.forEach((a, i) => old.slice(i + 1).forEach((b) => {
        const [a0, b0, a1, b1] = [last.places.get(a)!, last.places.get(b)!, now.places.get(a)!, now.places.get(b)!];
        expect(far(a0, a1) + far(b0, b1)).toBeLessThan(far(a0, b1) + far(b0, a1) + 1.5);
      }));
      last = now;
    }
    const fewer = stood(of(all.you.robots.filter((id) => id !== 'you3')), last.homes); // and where one has fallen, there is a gap
    for (const [id, spot] of fewer.places) expect(spot).toMatchObject({ x: last.places.get(id)!.x, y: last.places.get(id)!.y });
    expect(stood(of(all.you.robots), last.homes).homes).toBe(last.homes);
  }
});

// The attack still names who has fallen in it, and the page threw for want of a place at home (a match played by the machine, 2026-12-23).
it('when one falls in the middle of a fight, everybody else fights on where he stands', () => {
  for (const [w, h] of [[1728, 894], [390, 800]]) for (const sent of [2, 3, 5, 8]) for (const blocked of [0, 1, 2]) {
    const at = hallFor(w, h), all = hall(sent + 1, 4, 'foe', sent, blocked), zone = (board: Clankers) => (who: 'you' | 'foe') => board[who].robots, homes = homesOf(at, all, zone(all)), before = placesOf(at, all, zone(all), homes);
    for (const fallen of ['foe0', 'foe1', ...(blocked ? ['you0'] : [])]) {
      const then = { ...all, foe: { ...all.foe, robots: all.foe.robots.filter((id) => id !== fallen) }, you: { ...all.you, robots: all.you.robots.filter((id) => id !== fallen) } } as Clankers;
      const after = placesOf(at, then, zone(then), homesOf(at, then, zone(then), homes));
      for (const id of [...then.foe.robots, ...then.you.robots]) expect(after.get(id)).toMatchObject({ x: before.get(id)!.x, y: before.get(id)!.y });
      expect(placesOf(at, then, zone(then), homesOf(at, { ...then, attack: null }, zone(then))).size).toBeGreaterThan(sent);
    }
  }
});

it('a crowd that attacks goes straight ahead from where it stands, and those that stay home are no toys', () => {
  for (const [w, h] of [[1728, 894], [1280, 680], [390, 800]]) for (let n = 3; n <= 12; n++) for (let sent = 1; sent <= n; sent++) {
    const at = hallFor(w, h), board = hall(n, 2, 'foe', sent, 0), zone = (who: 'you' | 'foe') => board[who].robots, home = placesOf(at, { ...board, attack: null }, zone), goes = placesOf(at, board, zone);
    const ahead = board.attack!.lanes.map(({ attacker: id }) => (goes.get(id)!.x - home.get(id)!.x) / at.w);
    expect(Math.min(...ahead)).toBeGreaterThan(at.phone ? -0.2 : -0.065);
    expect(ahead.reduce((a, b) => a + b, 0) / sent).toBeGreaterThan(-0.01);
    for (const id of board.foe.robots.slice(sent)) expect(goes.get(id)!.h).toBeGreaterThan(at.phone ? 40 : 68);
  }
});

// Nine came, one was stopped, and one of the others walked 650 units across the hall for the place that was left (2026-12-23).
it('when one of a crowd is stopped, the others move up a little, and nobody crosses the hall', () => {
  const at = hallFor(1728, 894), zone = (board: Clankers) => (who: 'you' | 'foe') => board[who].robots;
  for (const [sent, waits] of [[6, 0], [6, 2], [9, 0], [9, 2], [11, 0], [11, 2]]) {
    const all = hall(sent + waits, 3, 'foe', sent, 0), homes = homesOf(at, all, zone(all)), stood = placesOf(at, all, zone(all), homes);
    for (let stopped = 0; stopped < sent; stopped++) {
      const board = { ...all, attack: { by: 'foe', lanes: all.attack!.lanes.map((lane, i) => (i === stopped ? { ...lane, blocker: 'you0' } : lane)) } } as Clankers, then = placesOf(at, board, zone(board), homes);
      const ways = all.foe.robots.filter((id) => id !== `foe${stopped}`).map((id) => Math.hypot(then.get(id)!.x - stood.get(id)!.x, then.get(id)!.y - stood.get(id)!.y));
      expect(Math.max(...ways), `${sent} of ${sent + waits} come, the ${stopped + 1}th is stopped`).toBeLessThan(380);
    }
  }
});

// The uppermost of three or four stood before the number of its own workshop on a phone, its gun's "3 2" beside its life (the critic, 2026-12-23).
it('on a phone none of up to four robots stands before the number of its own workshop', () => {
  for (const [w, h] of [[390, 800], [360, 596]]) for (let n = 1; n <= 4; n++) for (const who of ['you', 'foe'] as const) {
    const at = hallFor(w, h), board = hall(who === 'foe' ? n : 2, who === 'you' ? n : 2, 'you', 0, 0), places = placesOf(at, board, (side) => board[side].robots), number = coreAt(at, who);
    for (const id of board[who].robots) {
      const spot = places.get(id)!, { w: wide, h: tall } = sizeOf(board.cards[id], spot), beside = Math.abs(spot.x - number.x) - wide / 2 > 19, below = spot.y - tall > number.y + 19;
      expect(beside || below, `${w}: ${id} of ${n}`).toBe(true);
    }
  }
});

it('after a fight those who struck go home first, one after another, then those in their way, then the rest', () => {
  for (const [w, h] of [[1728, 894], [390, 800]]) for (const quick of [1, 0.6]) {
    const at = hallFor(w, h), all = hall(5, 6, 'you', 4, 2), zone = (who: 'you' | 'foe') => all[who].robots, ways = homeward(at, placesOf(at, all, zone), placesOf(at, { ...all, attack: null }, zone), all.attack!, quick);
    const waits = (ids: string[]) => ids.map((id) => ways.get(id)!.wait), struck = waits(['you0', 'you1', 'you2', 'you3']), stopped = waits(['foe0', 'foe1']);
    expect(ways.size).toBe(11);
    expect(new Set(struck).size).toBe(4);
    expect(Math.min(...struck)).toBe(0);
    expect(Math.min(...stopped, ...waits(['you4', 'you5', 'foe2']))).toBeGreaterThan(Math.max(...struck));
    expect(Math.max(...[...ways.values()].map((way) => way.wait + way.ms))).toBeLessThan(900);
  }
});

// Ten that struck were ankle high, and on a phone 45 px (the critic, 2026-12-23).
it('whoever strikes is as large while it strikes as one that stands in front, and inside the hall', () => {
  for (const [w, h] of [[1728, 894], [1280, 680], [390, 800]]) {
    const at = hallFor(w, h), high = (sent: number, target: string, shoots = false) => {
      const board = hall(sent, 2, 'foe', sent, 0), places = placesOf(at, board, (who) => board[who].robots), cores = { you: { x: at.w - 90 * (at.phone ? 0.5 : 1), y: at.wall }, foe: { x: 90, y: at.wall } };
      return board.foe.robots.map((id) => {
        const met = meets(at, { ...board, you: { ...board.you, core: 'core' } }, places, cores, id, target, shoots).get(id)!, spot = grownSpot(places.get(id)!, met), { w: wide, h: tall } = sizeOf(board.cards[id], spot);
        expect(spot.x - wide / 2).toBeGreaterThan(-1);
        expect(spot.x + wide / 2).toBeLessThan(at.w + 1);
        expect(spot.y).toBeLessThanOrEqual(at.bench);
        expect(met.grown).toBeGreaterThanOrEqual(1);
        return tall;
      });
    };
    for (const target of ['core', 'you0']) {
      const few = Math.min(...high(1, target)), crowd = high(10, target);
      expect(Math.min(...crowd)).toBeGreaterThan(few * 0.6);
      expect(Math.min(...crowd) * at.s).toBeGreaterThan(at.phone ? 60 : 130);
    }
  }
});

// Three pairs were six robots shoulder to shoulder, and on a phone the one in the way was smaller than those beside it (the critic, 2026-12-23).
it('of two that fight nobody stands between them, round every pair there is floor, and who stops one is no smaller than those who stand by', () => {
  for (const [w, h] of [[1728, 894], [1280, 680], [390, 800], [360, 596]]) for (const by of ['you', 'foe'] as const) for (const sent of [1, 2, 3, 4, 5, 9]) for (let pairs = 1; pairs <= Math.min(sent, 4); pairs++) {
    const at = hallFor(w, h), n = Math.max(3, pairs), board = by === 'foe' ? hall(sent, n, by, sent, pairs) : hall(n, sent, by, sent, pairs), places = placesOf(at, board, (who) => board[who].robots), what = `${w}: ${by} sends ${sent}, ${pairs} stopped`;
    const box = (id: string) => { const s = places.get(id)!, z = sizeOf(board.cards[id], s); return { l: s.x - z.w / 2, r: s.x + z.w / 2, t: s.y - z.h, b: s.y + s.r, large: Math.sqrt(z.w * z.h) }; };
    const apart = (a: string, b: string) => { const [p, q] = [box(a), box(b)]; return Math.max(p.l - q.r, q.l - p.r, p.t - q.b, q.t - p.b); };
    const met = board.attack!.lanes.filter((lane) => lane.blocker).map((lane) => [lane.attacker, lane.blocker!]), fights = met.flat();
    for (const [a, b] of met) expect(Math.abs(Math.max(box(a).l, box(b).l) - Math.min(box(a).r, box(b).r)), what).toBeLessThan(at.phone ? 32 : 40);
    met.forEach((pair, i) => met.slice(i + 1).forEach((next) => pair.forEach((a) => next.forEach((b) => expect(apart(a, b), `${what}: ${a} and ${b}`).toBeGreaterThan(at.phone ? 2 : 24)))));
    for (const id of board[by === 'you' ? 'foe' : 'you'].robots) if (!fights.includes(id)) for (const [, b] of met) expect(box(b).large, `${what}: ${b} beside ${id}`).toBeGreaterThan(box(id).large * 0.85);
  }
});
