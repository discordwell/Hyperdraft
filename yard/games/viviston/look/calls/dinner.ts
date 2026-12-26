// A Bitaxi Captain: a Shrike has come down with its two blades open round a raised hand of hers, and does not close them. Its flame goes out, and the garden behind its glass lights up (asked for so, 2026-12-24).
import { AT } from '../../client/signals/moments.ts';
import { comes, mix, rings, soft } from '../../client/signals/scene.ts';
import type { P } from '../ships.ts';
import { lies } from '../stand.ts';
import { inked } from '../dress.ts';
import { bowed, type Call, hung, placed } from './call.ts';

/** In dots of the ship: here her hand is, between its points; its round glass; its two engines; and where a hand has its hull, half as thick as it is there. `EDGE`: the shears it gives, laid along the lower blade, in dots of their own. */
type Shrike = { readonly picture: string; readonly k: number; readonly turn: number; readonly between: P; readonly glass: P; readonly round: number; readonly fires: readonly P[]; readonly hull: P; readonly thick: number; readonly edge: P };
const SHRIKE: Shrike = inked
  ? { picture: 'shrike-ink', k: 0.62, turn: -0.42, between: [300, 194], glass: [742, 178], round: 44, fires: [[862, 178]], hull: [930, 330], thick: 26, edge: [430, 372] }
  : { picture: 'shrike', k: 0.68, turn: -0.48, between: [250, 84], glass: [921, 82], round: 62, fires: [[1096, 59], [1096, 104]], hull: [1000, 84], thick: 58, edge: [560, 190] };
const EDGE = { k: 0.62, hold: [110, 200] } as const;
export const dinner: Call = {
  pictures: () => [SHRIKE.picture, 'loose-shears', 'fire-blue'],
  desk: { mid: [812, 356], unit: 1, her: lies, words: 520, answers: { pudding: { at: [96, 214, 400], thing: [1168, 100, 96, 96, 0] }, silver: { at: [1290, 316, 360], thing: [930, 262, 210, 90, -27.5] }, maps: { at: [1376, 150, 266], thing: [1246, 66, 130, 80, -27.5] } } },
  phone: { mid: [410, 164], unit: 0.42, words: 270, answers: { pudding: { at: [16, 111, 200], thing: [558, 54, 42, 42, 0] }, silver: { at: [592, 146, 210], thing: [462, 122, 90, 40, -27.5] }, maps: { at: [664, 60, 170], thing: [590, 40, 54, 34, -27.5] } } },
  at({ mid, unit, now }, t, moved) {
    // It falls on her as the Shrikes do, and stands: only its points tremble.
    const q = comes(0, AT.stands, t), k = SHRIKE.k * unit, off = moved?.id === 'silver' ? moved : null, way = { x: Math.cos(SHRIKE.turn), y: Math.sin(SHRIKE.turn) }, back = 620 * (1 - q) - 14 * rings(AT.stands, 520, t, 1.5) + 5 * Math.sin(now * 0.7);
    const at = { x: mid.x + way.x * back * unit, y: mid.y + way.y * back * unit }, turn = SHRIKE.turn + 0.012 * Math.sin(now * 0.43), on = placed(at, turn, k, SHRIKE.between), glass = on(...SHRIKE.glass), hull = on(...SHRIKE.hull), edge = on(...SHRIKE.edge), r = SHRIKE.thick * k;
    const burns = q * (1 - soft(AT.dark - 160, AT.dark, t)), lit = soft(AT.window, AT.window + 320, t);
    return {
      // Her hand was on its way up to it, and stays where it is, between the blades.
      hands: [{ near: mid.x - 330 * unit, does: (own, rest) => {
        const go = soft(60, AT.stands + 40, t), there = { x: mid.x + 2 * unit, y: mid.y - 4 * unit + 2 * Math.sin(now * 0.9) * unit };
        return { ...own, size: own.size * mix(1, 1.2, go), palm: bowed(rest.palm, there, go, 20 * unit), spread: 0.8 * go, lit: go > 0.02 ? 1 : 0, tremble: 0.25 * go * (1 - lit) };
      } }],
      deeds: {
        pudding: { takes: 'hand', to: { x: glass.x - 8 * unit, y: glass.y + 26 * unit }, ms: 700, rests: 640 },
        silver: { takes: 'thing', from: edge, r: 9 * k, to: { x: edge.x + 60 * unit, y: edge.y + 118 * unit }, ms: 760, rests: 360, heavy: 130, heard: 'iron' },
        maps: { takes: 'hand', to: { x: hull.x + 4 * unit, y: hull.y + r + 24 * unit }, on: { ...hull, r, is: 'ship', hull: 'over' }, ms: 560, rests: 460 },
      },
      draw(g, art, _web, near) {
        const dark = mix(0.16, 0.86, soft(0, AT.stands, t)), shines = (more: number): string => `brightness(${(dark * (1 + more)).toFixed(2)})`, fire = art('fire-blue');
        hung(g, at, turn, k, SHRIKE.between, () => {
          if (burns > 0.01) SHRIKE.fires.forEach(([x, y], i) => { const long = 260 * burns * (1 + 0.1 * Math.sin(now * 29 + i)); g.drawImage(fire, x - 6, y - 26, long, 52); });
        });
        // A second pair of shears hangs under the lower blade, points forward.
        g.filter = shines(0.35 * near('silver')); hung(g, off?.at ?? edge, turn - Math.PI / 2 + 0.05 + 0.5 * (off?.go ?? 0), EDGE.k * k, EDGE.hold as P, () => g.drawImage(art('loose-shears'), 0, 0));
        hung(g, at, turn, k, SHRIKE.between, () => {
          g.filter = shines(0.18 * near('maps')); g.drawImage(art(SHRIKE.picture), 0, 0); g.filter = 'none';
          // Somebody is at home: the round glass lights up from inside.
          const [x, y] = SHRIKE.glass, much = lit * (0.62 + 0.06 * Math.sin(now * 1.3) + 0.3 * near('pudding')); if (much < 0.01) return;
          if (inked) { g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgba(250,196,72,${much.toFixed(3)})`; g.beginPath(); g.ellipse(x, y, SHRIKE.round, 0.8 * SHRIKE.round, 0, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; return; }
          g.globalCompositeOperation = 'lighter';
          for (const [far, of] of [[SHRIKE.round, 0.62], [230, 0.3]] as const) { const glow = g.createRadialGradient(x, y, 0, x, y, far); glow.addColorStop(0, `rgba(214,255,160,${(of * much).toFixed(3)})`); glow.addColorStop(far === SHRIKE.round ? 0.92 : 0.3, `rgba(150,226,110,${(0.5 * of * much).toFixed(3)})`); glow.addColorStop(1, 'rgba(90,170,80,0)'); g.fillStyle = glow; g.beginPath(); g.arc(x, y, far, 0, 7); g.fill(); }
          g.globalCompositeOperation = 'source-over';
        });
      },
    };
  },
};
