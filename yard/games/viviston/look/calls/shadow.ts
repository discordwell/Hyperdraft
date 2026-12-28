// The Shadow of a Hand: a searchlight of the city lights up a supply ship and the cloud of ice behind it. One hand of hers comes up into that light, and what falls on the cloud is a hand as large as a fleet; the ship leaves its cargo and goes.
import type { Spot } from '../../client/fight/arms-types.ts';
import { AT } from '../../client/signals/moments.ts';
import { comes, mix, soft } from '../../client/signals/scene.ts';
import { lies } from '../stand.ts';
import type { P } from '../ships.ts';
import { inked } from '../dress.ts';
import { bowed, type Call, type G, hung } from './call.ts';
import { SEARCHLIGHT, searchlight } from './searchlight.ts';

/** In the pixels of the widest page, from the middle of the cloud: how wide and high that is, where the light comes from, where the ship lies on it, and where her hand comes up. The picture of the hand that is the shadow: where its palm is, in its own dots. */
const CLOUD = { wide: 470, high: 190, light: [620, 210], ship: [-150, 44], hand: [330, 128] } as const, SHIP = (inked ? { k: 0.24, mid: [950, 200], parts: ['haul-ink'], fires: [] } : { k: 0.36, mid: [594, 112], parts: ['ship-2', 'beak-2', 'jaw-2'], fires: [80, 125] }) as { readonly k: number; readonly mid: P; readonly parts: readonly string[]; readonly fires: readonly number[] }, BOX = { wide: 62, high: 27 } as const, SHADE = { picture: 'bare-open', palm: [330, 270], turn: -1.36, small: 0.2, large: 0.62 } as const;
/** The cloud in ink: so many round heads of it, each from its middle and how large, in halves of its width and height. */
const HEADS = [[-0.72, 0.18, 0.3], [-0.42, -0.34, 0.42], [0, -0.52, 0.5], [0.4, -0.3, 0.44], [0.74, 0.16, 0.3], [0.36, 0.5, 0.4], [-0.08, 0.6, 0.46], [-0.48, 0.48, 0.36]] as const;
function round(g: G, at: Spot, wide: number, high: number, more = 0): void {
  g.beginPath(); g.ellipse(at.x, at.y, 0.74 * wide + more, 0.66 * high + more, 0, 0, 7); for (const [x, y, r] of HEADS) { g.moveTo(at.x + x * wide + r * wide * 0.62 + more, at.y + y * high); g.ellipse(at.x + x * wide, at.y + y * high, r * wide * 0.62 + more, r * high + more, 0, 0, 7); }
}
function puffs(g: G, at: Spot, wide: number, high: number, seen: number): void {
  const all = (more: number): void => { round(g, at, wide, high, more); g.fill(); };
  g.save(); g.globalAlpha = seen; g.fillStyle = '#5b6b78'; all(1.6); g.fillStyle = '#f7f1e2'; all(0); g.restore();
}
export const shadow: Call = {
  pictures: () => [...SEARCHLIGHT, ...SHIP.parts, 'fire', SHADE.picture, 'box-0', 'box-1', 'box-2', 'box-4'],
  desk: { mid: [1090, 196], unit: 1, her: lies, answers: { scare: { at: [96, 246, 400], thing: [1330, 230, 180, 150, 0] }, bask: { at: [96, 372, 400] } } },
  phone: { mid: [566, 92], unit: 0.44, answers: { scare: { at: [16, 127, 204], thing: [672, 108, 80, 66, 0] }, bask: { at: [16, 194, 204] } } },
  at({ mid, unit, now }, t, moved) {
    const lit = comes(0, AT.there, t), go = soft(AT.there - 200, AT.there + 500, t), more = moved?.id === 'scare' ? moved.go : 0, flees = moved?.id === 'scare' && moved.done > 0 ? soft(0, 520, moved.done) : 0;
    const on = (x: number, y: number): Spot => ({ x: mid.x + x * unit, y: mid.y + y * unit }), held = on(CLOUD.hand[0], CLOUD.hand[1]), into = on(CLOUD.hand[0] - 26, CLOUD.hand[1] - 50), light = on(...CLOUD.light);
    return {
      hands: [{ near: held.x - 60 * unit, does: (own, rest) => ({ ...own, size: own.size * mix(1, 1.4, go), palm: bowed(rest.palm, { x: held.x, y: held.y + 4 * Math.sin(now * 0.9) * unit }, go, 30 * unit), lit: go > 0.02 ? 1 : 0 }) }],
      deeds: { scare: { takes: 'hand', to: into, by: 0, ms: 420, rests: 620 } },
      behind(g, art, near) {
        const c = on(0, 0), [wide, high] = [CLOUD.wide * unit, CLOUD.high * unit];
        // In ink the cloud is white and round and has a drawn edge, and no beam is seen.
        if (inked) puffs(g, c, wide, high, lit);
        // The searchlight stands where one sees at once whose light it is.
        if (inked) searchlight(g, art, on(498, -34), 180 * unit, 0.03 * Math.sin(now * 0.4), lit, 0, lit);
        // The light, from low on the right, and the cloud it falls on.
        if (!inked) { g.save(); g.globalCompositeOperation = 'lighter';
        const beam = g.createLinearGradient(light.x, light.y, c.x, c.y); beam.addColorStop(0, `rgba(255,240,204,${(0.3 * lit).toFixed(3)})`); beam.addColorStop(1, 'rgba(255,236,196,0)'); g.fillStyle = beam; g.beginPath(); g.moveTo(light.x, light.y); g.lineTo(c.x - 0.1 * wide, c.y - 0.98 * high); g.lineTo(c.x + 0.1 * wide, c.y + 0.98 * high); g.fill();
        g.translate(c.x, c.y); g.scale(1, high / wide); const cloud = g.createRadialGradient(0.12 * wide, 0, 0, 0, 0, wide); cloud.addColorStop(0, `rgba(255,243,214,${(0.82 * lit).toFixed(3)})`); cloud.addColorStop(0.55, `rgba(214,200,196,${(0.6 * lit).toFixed(3)})`); cloud.addColorStop(1, 'rgba(120,96,130,0)'); g.fillStyle = cloud; g.beginPath(); g.arc(0, 0, wide, 0, 2 * Math.PI); g.fill(); g.restore(); }
        // Her shadow on it: the nearer her hand is to the light, the larger.
        g.save(); if (inked) { round(g, c, wide, high); g.clip(); }
        g.filter = inked ? `brightness(0) invert(.42) sepia(.2) hue-rotate(190deg) opacity(${(0.8 * go).toFixed(2)})` : `brightness(0) blur(${(5 * unit).toFixed(1)}px) opacity(${(0.86 * go).toFixed(2)})`; hung(g, on(-20 - 20 * more, 70 - 6 * near('scare')), SHADE.turn + 0.02 * Math.sin(now * 0.9), mix(SHADE.small, SHADE.large + 0.1 * more + 0.03 * near('scare'), go) * unit, SHADE.palm, () => g.drawImage(art(SHADE.picture), 0, 0)); g.restore();
        // The ship before it, and what it carries under its keel. It drops that as it goes.
        const at = on(CLOUD.ship[0] - 620 * flees, CLOUD.ship[1] - 70 * flees), fire = art('fire'); g.globalAlpha = 1 - 0.9 * soft(0.55, 1, flees); g.filter = inked ? 'none' : `brightness(${mix(0.12, 1, lit).toFixed(2)})`;
        hung(g, at, 0.04 * flees, SHIP.k * unit, SHIP.mid, () => { if (flees > 0) for (const y of SHIP.fires) g.drawImage(fire, 1162, y - 34, 260, 68); for (const name of SHIP.parts) g.drawImage(art(name), 0, 0); }); g.globalAlpha = 1;
        ['box-0', 'box-4', 'box-2', 'box-1'].forEach((name, i) => hung(g, on(CLOUD.ship[0] - 84 + 68 * i, CLOUD.ship[1] + 34 + 10 * flees * (i % 2 === 0 ? 1 : -1)), 0.12 * flees * (i - 1.5), unit, [0, 0], () => g.drawImage(art(name), -BOX.wide / 2, -BOX.high / 2, BOX.wide, BOX.high))); g.filter = 'none';
      },
      // For whoever lies in it, the same light comes down on to her back.
      draw(g, _art, _web, near) {
        const lies_ = near('bask'); if (inked || lies_ < 0.02) return; const at = on(-210, 430), wide = 620 * unit;
        g.save(); g.globalCompositeOperation = 'lighter'; g.translate(at.x, at.y); g.scale(1, 0.36); const warm = g.createRadialGradient(0, 0, 0, 0, 0, wide); warm.addColorStop(0, `rgba(255,214,150,${(0.34 * lies_).toFixed(3)})`); warm.addColorStop(1, 'rgba(255,190,120,0)'); g.fillStyle = warm; g.beginPath(); g.arc(0, 0, wide, 0, 2 * Math.PI); g.fill(); g.restore();
      },
    };
  },
};
