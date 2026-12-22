import { readFileSync, writeFileSync } from 'node:fs';
import { test } from 'vitest';
import { hallFor, placesOf, sizeOf, coreSpot, yardOf } from './layout';
import { bolted, partsOf } from './Machine';
import type { Clankers, Robot } from './types';

const HALLS: [string, number, number][] = [['desk', 1728, 894], ['laptop', 1440, 860], ['phone', 390, 800]];
type Box = { l: number; t: number; r: number; b: number };
const area = (x: Box) => Math.max(0, x.r - x.l) * Math.max(0, x.b - x.t);
const cut = (a: Box, b: Box): Box => ({ l: Math.max(a.l, b.l), t: Math.max(a.t, b.t), r: Math.min(a.r, b.r), b: Math.min(a.b, b.b) });

test('measure', () => {
  const boards = JSON.parse(readFileSync('/tmp/clk2/boards.json', 'utf8')) as { match: number; n: number; decks: string[]; board: Clankers }[];
  const lines: string[] = [];
  for (const [name, w, h] of HALLS) {
    const hall = hallFor(w, h);
    const by: Record<string, { n: number; sums: number; figs: number; half: number; hs: number[]; worst: [number, string][] }> = {};
    for (const { board, match, n } of boards) {
      if (board.phase === 'mulligan' || board.phase === 'over') continue;
      const zone = (who: 'you' | 'foe') => board[who].robots;
      const places = placesOf(hall, board, zone);
      const all = [...board.foe.robots.map((id) => ['foe', id]), ...board.you.robots.map((id) => ['you', id])].map(([who, id]) => {
        const spot = places.get(id)!, robot = board.cards[id] as Robot, { w: rw, h: rh } = sizeOf(robot, spot);
        const l = spot.x - rw / 2, t = spot.y - rh, parts = partsOf(board, robot);
        const fig: Box = { l: l + rw * 0.14, r: l + rw * 0.86, t: t + rh * 0.08, b: spot.y - rh * 0.04 };
        const boxes: Box[] = [fig, ...bolted(robot, parts, rw, rh, who === 'you' ? -1 : 1).map((p) => ({ l: l + p.x - p.w * 0.4, r: l + p.x + p.w * 0.4, t: t + p.y - p.h * 0.35, b: t + p.y + p.h * 0.35 }))];
        const cy = spot.y - (hall.phone ? 3 : 6);
        const disc = (d: number): Box => ({ l: spot.x + d * spot.spread * spot.r - spot.r, r: spot.x + d * spot.spread * spot.r + spot.r, t: cy - spot.r, b: cy + spot.r });
        return { id, who, spot, boxes, fig, robot, discs: [disc(-1), disc(1)] };
      });
      const { attack } = board, sent = attack ? attack.lanes.length : 0;
      const key = attack ? `${sent > 5 ? '6+' : sent} lanes` : `none, ${Math.max(board.you.robots.length, board.foe.robots.length) > 5 ? '6+' : Math.max(board.you.robots.length, board.foe.robots.length)} robots`;
      const at = (by[key] ??= { n: 0, sums: 0, figs: 0, half: 0, hs: [], worst: [] });
      at.n++;
      let sums = 0, figs = 0, who = '';
      for (const a of all) {
        at.hs.push(a.spot.h);
        for (const b of all) {
          if (a === b) continue;
          for (const da of a.discs) for (const db of b.discs) sums = Math.max(sums, area(cut(da, db)) / area(da));
          if (b.spot.y > a.spot.y || (b.spot.y === a.spot.y && all.indexOf(b) > all.indexOf(a))) {
            const c = Math.max(...b.boxes.map((x) => area(cut(a.fig, x)) / area(a.fig)));
            if (c > figs) [figs, who] = [c, `${a.robot.name}(${a.robot.parts.length}) under ${b.robot.name}(${b.robot.parts.length})`];
          }
        }
        for (const s of ['you', 'foe'] as const) {
          const c = coreSpot(hall, s), rr = hall.phone ? 19 : 43, d: Box = { l: c.x - rr, r: c.x + rr, t: c.y - rr, b: c.y + rr };
          for (const da of a.discs) { const k = area(cut(da, d)) / area(da); if (k > sums) sums = k; }
        }
      }
      if (sums > 0.12) at.sums++;
      if (figs > 0.3) at.figs++;
      if (figs > 0.5) at.half++;
      at.worst.push([Math.max(sums * 1.5, figs), `m${match} n${n} sums ${sums.toFixed(2)} figs ${figs.toFixed(2)} ${who} (${board.foe.robots.length} v ${board.you.robots.length}, ${board.phase})`]);
    }
    lines.push(`\n== ${name}`);
    for (const [key, v] of Object.entries(by).sort()) {
      const hs = v.hs.sort((a, b) => a - b);
      lines.push(`${key.padEnd(16)} ${String(v.n).padStart(4)} boards  numbers on numbers ${(100 * v.sums / v.n).toFixed(0)}%  a figure >30% hidden ${(100 * v.figs / v.n).toFixed(0)}%  >50% ${(100 * v.half / v.n).toFixed(0)}%  height median ${(hs[hs.length >> 1] ?? 0).toFixed(0)} least ${(hs[0] ?? 0).toFixed(0)}`);
      v.worst.sort((a, b) => b[0] - a[0]).slice(0, 2).forEach(([, t]) => lines.push(`     ${t}`));
    }
  }
  void yardOf;
  writeFileSync('/tmp/clk2/measure.txt', lines.join('\n'));
  console.log(lines.join('\n'));
});
