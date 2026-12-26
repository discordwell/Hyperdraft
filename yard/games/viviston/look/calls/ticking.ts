// A Missile in Our Side: it stands in her by the bow, and its fuse still burns. It is pulled out, pushed further in where the rack is, or held where it is and grown round.
import { AT } from '../../client/signals/moments.ts';
import { mix, rings, soft } from '../../client/signals/scene.ts';
import { lies } from '../stand.ts';
import { inked } from '../dress.ts';
import { bowed, type Call, hung, placed, scrap } from './call.ts';

/** In its own dots, its nose to the left: so much of it is in her, there a hand has it, and there its fuse burns. */
const MISSILE = { w: 1006, h: 101, into: 232, hand: 640, tail: 984, k: 0.6, turn: -1.14 } as const, HALF = MISSILE.h / 2;
export const ticking: Call = {
  pictures: () => (inked ? ['missile', 'fire'] : ['missile']), wound: [0, 0.62],
  desk: { mid: [1130, 548], unit: 1, her: lies, words: 440, answers: { pull: { at: [1370, 80, 286], thing: [1034, 254, 420, 84, -65] }, round: { at: [1370, 388, 286], thing: [1050, 478, 170, 150, 0] }, move: { at: [560, 176, 376], right: true } } },
  phone: { mid: [540, 290], unit: 0.42, words: 300, answers: { pull: { at: [640, 46, 190], thing: [454, 130, 190, 50, -65] }, round: { at: [640, 192, 196], thing: [474, 240, 80, 70, 0] }, move: { at: [330, 108, 190], right: true } } },
  at({ mid, unit, now, of }, t, moved) {
    const sits = of('rib:0') ?? mid, k = MISSILE.k * unit, still = placed(sits, MISSILE.turn, k, [MISSILE.into, HALF]), held = still(MISSILE.hand, HALF), away = moved?.id === 'pull' || moved?.id === 'move' ? moved : null;
    // It only goes along its own line, in or out.
    const [cx, cy] = [Math.cos(MISSILE.turn), Math.sin(MISSILE.turn)], far = away === null ? 0 : (away.at.x - held.x) * cx + (away.at.y - held.y) * cy, nose = { x: sits.x + far * cx, y: sits.y + far * cy }, on = placed(nose, MISSILE.turn, k, [MISSILE.into, HALF]), tail = on(MISSILE.tail, HALF), out = (d: number) => ({ x: held.x + d * unit * cx, y: held.y + d * unit * cy });
    // Three times it flares and ticks; then it goes on burning, quietly.
    const beat = AT.ticks.reduce((a: number, at) => Math.max(a, t < at ? 0 : 1 - soft(at, at + 240, t)), 0), burns = soft(AT.flares, AT.flares + 160, t) * Math.max(beat, t > 1200 ? 0.5 + 0.3 * Math.sin(now * 2.6) ** 4 + 0.06 * Math.sin(now * 31) : 0.35);
    const grip = { r: HALF * k, ms: 620, rests: 200, heavy: 110, faces: MISSILE.turn + Math.PI / 2, /* the hand that is there already takes it */ by: 0 } as const;
    return {
      deeds: { pull: { takes: 'thing', from: held, to: out(240), ...grip, heard: 'flesh', line: [-64 * unit, 320 * unit] }, move: { takes: 'thing', from: held, to: out(-64), ...grip, heard: 'flesh' }, round: { takes: 'hand', to: { x: sits.x - 46 * unit, y: sits.y - 26 * unit }, on: { x: sits.x, y: sits.y, r: 60 * unit, is: 'wound' }, by: 0, rests: 260 } },
      // A hand goes to it, and stops short of the light.
      hands: moved !== null ? [] : [{ near: tail.x - 130 * unit, does: (own, rest) => {
        const go = soft(120, 620, t), start = 13 * unit * AT.ticks.reduce((a: number, at) => a + rings(at, 260, t, 0.5), 0), there = { x: tail.x - 150 * unit - start, y: tail.y + 70 * unit + 0.5 * start };
        return { ...own, size: own.size * mix(1, 1.36, go), palm: bowed(rest.palm, there, go, 40 * unit), lit: go > 0.02 ? 1 : 0, tremble: 0.3 * soft(500, 800, t) };
      } }],
      draw(g, art, _web, near) {
        const im = art('missile'), [c, s] = scrap(MISSILE.w, MISSILE.h), shown = Math.max(near('pull'), near('move')), inHer = MISSILE.into - far / k;
        s.drawImage(im, 0, 0);
        // Where it goes in there is no edge: it goes down into the dark of the wound.
        if (inHer > 0) { const gone = s.createLinearGradient(inHer - 26, 0, inHer + 46, 0); gone.addColorStop(0, 'rgba(0,0,0,1)'); gone.addColorStop(1, 'rgba(0,0,0,0)'); s.globalCompositeOperation = 'destination-out'; s.fillStyle = gone; s.fillRect(0, 0, inHer + 46, MISSILE.h); }
        hung(g, nose, MISSILE.turn, k, [MISSILE.into, HALF], () => {
          g.filter = `brightness(${(1.12 + 0.2 * shown).toFixed(2)})`; g.drawImage(c, 0, 0, MISSILE.w, MISSILE.h, 0, 0, MISSILE.w, MISSILE.h); g.filter = 'none';
          // Its own light, on its end and round it.
          const [x, y] = [MISSILE.tail, HALF]; if (inked) { g.filter = 'none'; g.globalAlpha = Math.min(1, burns); g.drawImage(art('fire'), x - 8, y - 34, 92 * (0.8 + 0.3 * burns), 68); g.globalAlpha = 1; return; }
          g.globalCompositeOperation = 'lighter';
          for (const [r, much] of [[210, 0.34], [74, 0.8]] as const) { const glow = g.createRadialGradient(x, y, 0, x, y, r); glow.addColorStop(0, `rgba(255,150,86,${(much * burns).toFixed(3)})`); glow.addColorStop(1, 'rgba(255,90,50,0)'); g.fillStyle = glow; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
          g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(255,226,190,${(0.95 * burns).toFixed(3)})`; g.beginPath(); g.ellipse(x + 10, y, 5, 26, 0, 0, 7); g.fill();
        });
      },
    };
  },
};
