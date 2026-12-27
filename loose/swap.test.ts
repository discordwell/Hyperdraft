import { it } from 'vitest';
import { hallFor, homesOf, placesOf } from '~/wt/mend2-clankers/frontend/src/table/games/clankers/layout';
const BODIES = ['tinkerling', 'tungsten_walker', 'embankment', 'foundryman', 'counterweight_walker', 'scout_drone', 'heavy_assembly', 'loop_engine'];
function hall(foe: number, you: number, by: 'you' | 'foe', sent: number, blocked: number): any {
  const cards: any = {}; const side = (who: string, n: number) => Array.from({ length: n }, (_, i) => { cards[`${who}${i}`] = { art: `/x/${BODIES[(i * 3 + n) % 8]}.png`, mounts: i % 4 }; return `${who}${i}`; });
  const robots: any = { foe: side('foe', foe), you: side('you', you) }, other = by === 'you' ? 'foe' : 'you';
  const lanes = robots[by].slice(0, sent).map((attacker: string, i: number) => ({ attacker, blocker: i < blocked ? robots[other][i] : null }));
  return { cards, foe: { robots: robots.foe }, you: { robots: robots.you }, yard: ['p'], attack: { by, lanes } };
}
it('x', () => {
  for (const [w, h] of [[1728, 894], [1280, 680], [390, 800], [360, 596]]) for (const you of [1, 2, 3, 5, 8]) for (const foe of [1, 3, 7, 11]) {
    const at = hallFor(w, h), zone = (b: any) => (who: any) => b[who].robots, all = hall(foe, you, 'foe', foe, 0), home = placesOf(at, { ...all, attack: null }, zone(all)), mine = all.you.robots;
    for (const blocker of mine) { const then = placesOf(at, { ...all, attack: { by: 'foe', lanes: all.attack.lanes.map((l: any, i: number) => (i ? l : { ...l, blocker })) } }, zone(all)), rest = mine.filter((i: string) => i !== blocker);
      rest.forEach((a: string, i: number) => rest.slice(i + 1).forEach((b: string) => { const far = (p: string, q: string) => Math.hypot(home.get(p)!.x - then.get(q)!.x, home.get(p)!.y - then.get(q)!.y), d = far(a, a) + far(b, b) - far(a, b) - far(b, a);
        if (d > 1.4) console.log(w, `${foe}v${you}`, blocker, a, b, d.toFixed(1), [home.get(a), then.get(a), home.get(b), then.get(b)].map((s: any) => `${Math.round(s.x)},${Math.round(s.y)}`).join(' ')); })); }
  }
});
