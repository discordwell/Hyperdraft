// Her Highness, who has never once touched the ground. The owner, 31 December 2026: "daemon princess (they are very strong and
// everyone loves them and they never mess up their ballet moves)". So nothing she does goes wrong: she waits for her great
// leap in the middle of it, a blow that strikes her becomes a spin out of which she comes with both arms up, and she dies like
// a swan. What she has taken of Scuff's Block lies under her toe as slabs; a landing knocks them out from under her, and she
// stays up there for a moment all the same. And her one arm, which comes out of Velvet before she does (`withArm`).

import * as T from 'three';
import type { Cast } from '../../../../../packages/shell/src/cinema/scene.tsx';
import type { Told } from '../../../../../packages/shell/src/stage/director.ts';
import { HELD, moveMood } from '../../blows.ts';
import { BOWS, COMES_OUT, FROM, OFF, UP, WORN } from '../../her-entrance.ts';
import { DRAWN_SHARE, FEET_DROP } from '../../shape.tsx';
import { heardNow } from '../../touches.ts';
import { goes, wayOf } from '../goes.ts';
import { inPrint } from '../painted.ts';
import { BOSS_GOES } from '../plays.ts';
import { fileOf } from './files.ts';
import { HER_THINGS } from './house-cuts.ts';
import { pane, type Held } from './pane.ts';
import type { Cut, Sheet } from './sheets.ts';

/** Until when she is out of her collar, and when she is where she means to stand, in shares of it; how high over the ground that collar is, and how high she goes from there, in her heights. */
const OUT = { up: .27, there: .74, collar: .42, leaps: .3 } as const;
/** So much Block a slab: the first little lies there as one, and a wall of it is never higher than the last. Which of the five pieces of kerb lies there, from the ground up; how thick they are, in her heights, and how much longer than they are painted. */
const SLABS = [1, 45, 110] as const, KERBS = [3, 1, 2] as const, THICK = .062, LONG = 1.6, WIDE = .5;
/** Clear air under her, in her heights, and how fast she sinks back to it once nothing lies there, s. */
const AIR = .03, SINKS = .9, RISES = .34;
/** How long a blow keeps her spinning, s, and how often round; and for how long after it both her arms are up. */
const SPIN = { s: .44, turns: 2, up: .5 } as const;
/** How long the last blow stays a skateboard's graphic, ms (foes.ts has the same); when she begins to sink, and when she lies, and how far to the side by then, in her heights: where she stood Velvet stands next. */
const GRAPHIC = 1300, STILL = 600, SWAN = { sinks: 420, lies: 1250, aside: .46 } as const;
/** How high her leap carries her, and how high she spins home from it, in her heights. */
const LEAPS = { high: .34, home: .16 } as const;
/** How high she hangs there in the middle of it while she waits for the turn to end. */
const HANGS = .27;

const soft = (n: number): number => { const u = Math.min(1, Math.max(0, n)); return u*u*(3-2*u); };
const GROUND = FEET_DROP-.53/DRAWN_SHARE;
const LEAP = moveMood('Grand Jeté'), REACH = moveMood('Arabesque'), TURNS = moveMood('Pirouette');
type Move = typeof LEAP | typeof REACH | typeof TURNS | null;
/** As she waits for it, and as it meets Scuff. */
const POSES: Readonly<Record<string, readonly [waits: string, lands: string]>> = { [LEAP]: ['draws', 'draws'], [REACH]: ['takes', 'takes'], [TURNS]: ['stands', 'lands'] };

export function highness(key: string, url: string, sheet: Sheet): Cast {
  const cuts = sheet.cuts as Readonly<Record<string, Cut>>, root = new T.Group(), base = new T.Group(), up = new T.Group(), her = pane(url, sheet);
  root.name = key; base.scale.setScalar(1/DRAWN_SHARE); base.position.y = GROUND; root.add(base); base.add(up); up.add(her.mesh);
  her.uniforms.grounded.value = 0;
  // The end of what she strikes with is her foot or her hand, for the stage's light (goes.ts reads it by this name).
  const weapon = new T.Group(), end = new T.Mesh(new T.BufferGeometry().setFromPoints([new T.Vector3(0, .001, 0)])); weapon.name = 'weapon'; weapon.visible = false; weapon.add(end); up.add(weapon);
  // What tells that there is air under her: her shadow stays on the ground.
  const shade = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { dark: { value: .5 } }, vertexShader: 'varying vec2 st; void main(){ st=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float dark; varying vec2 st; void main(){ float r=dot(st,st); gl_FragColor=vec4(.03,.025,.03,dark*(1.-smoothstep(.15,1.,r))); }' }));
  shade.frustumCulled = false; shade.renderOrder = -3; shade.scale.set(.52, .05, 1); shade.position.y = .004; base.add(shade);
  const things = fileOf('her-things'), stone = (n: number) => { const p = pane(things!, HER_THINGS, [.94, .92, .9]); p.uniforms.grounded.value = 0; p.mesh.renderOrder = -1-n*.1; p.mesh.visible = false; base.add(p.mesh); return p; };
  const slabs = things === null ? [] : SLABS.map((_, i) => ({ whole: stone(i), broken: stone(i), came: -9, went: -9, lies: false }));

  let move: Move = null, worn = 0, stands = 0, lifted = AIR, was = 0, struck = -9, hits = 0, over = false, lay: number | null = null, taps = -1;
  /** How high she has to be for her foot to meet Scuff in the middle, and how high she was as it did. */
  let high = .32, flown = false;
  const meets = (told: Told | null | undefined): number => { const s = told?.swing; if (s?.tall === undefined) return high; const [, , , tall, , fy, tip] = cutOf('draws'); return high = Math.max(0, (s.rises ?? 0)+s.tall*.46-(fy-tip*tall)/sheet.unit); };
  /** A pose nobody has painted yet is the one nearest to it. */
  const posed = (pose: string): string => (her.has(pose) ? pose : 'stands');
  const show = (pose: string, held: Held = {}): void => her.show(posed(pose), held);
  /** Round on her toe: what is painted is her from the front of a turn, and she is seen from each side in it. */
  const spins = (turns: number, held: Held = {}): void => { const c = Math.cos(turns*Math.PI*2); show('hit', { ...held, wide: (held.high ?? 1)*(.24+.76*Math.abs(c)), flip: c < 0 }); };
  const waits = (told: Told | null | undefined): string => { const now = Object.keys(POSES).find((m) => told?.mood?.[m] === 1); return now === undefined ? 'stands' : POSES[now]![0]; };
  const cutOf = (pose: string): Cut => cuts[posed(pose)]!;

  const at = new T.Vector3(), size = new T.Vector3(); let left = 0;
  /** The slabs as the Block under her comes and goes, and how high she is over it. What breaks stays where it lay, wherever she is by then. */
  function stonework(time: number, now: number): void {
    const wants = now <= 0 ? 0 : SLABS.filter((from) => now >= from).length, still = time <= 0;
    slabs.forEach((s, i) => { if ((i < wants) !== s.lies) { s.lies = i < wants; if (s.lies) s.came = still ? -9 : time+.07*i; else s.went = still ? -9 : time+.03*i; } });
    stands = wants;
    base.getWorldPosition(at); base.getWorldScale(size); const here = size.x > 0 ? at.x/size.x : 0; if (worn > 0 && now > 0) left = here; const behind = left-here;
    worn = now;
    const to = AIR+THICK*stands, dt = Math.min(.1, Math.max(0, time-was)); was = time;
    // Knocked out from under her, she is where she was, and comes down when she likes.
    lifted = still || slabs.length === 0 ? to : to > lifted ? Math.min(to, lifted+THICK*SLABS.length*dt/RISES) : Math.max(to, lifted-THICK*SLABS.length*dt/SINKS*soft((time-Math.max(...slabs.map((s) => s.went))-.35)/.4));
    slabs.forEach(({ whole, broken, came, went, lies }, i) => {
      const name = `slab${KERBS[i]}`, [, , , h] = HER_THINGS.cuts[name as keyof typeof HER_THINGS.cuts], high = THICK/(h/HER_THINGS.unit), k = high*LONG, t = still ? 1 : Math.min(1, Math.max(0, (time-came)/.3)), y = THICK*i, aside = .035*Math.sin(i*2.4+1);
      whole.mesh.visible = lies && t > 0;
      // It comes over from where Scuff had it up, flat along the ground, and under her.
      if (whole.mesh.visible) { whole.uniforms.time.value = time; whole.show(name, { at: [aside-1.5*(1-soft(t)), y+.12*Math.sin(t*Math.PI)], wide: k, high, turn: .5*(1-t)*(i%2 ? 1 : -1), about: [0, THICK/2] }); }
      const gone = time-went; broken.mesh.visible = !still && !lies && gone >= 0 && gone < .7;
      if (broken.mesh.visible) { (broken.mesh.material as T.ShaderMaterial).opacity = 1-soft((gone-.4)/.3); broken.show(`broken${KERBS[i]}`, { at: [behind+aside+gone*(.5+.2*i), Math.max(0, y+gone*(.55+.12*i)-1.9*gone*gone)], wide: k*(1+gone*.7), high, turn: -gone*(2.2+i*.5), about: [0, THICK/2] }); }
    });
    shade.scale.set(.52-.5*Math.min(.3, lifted), .05, 1); (shade.material as T.ShaderMaterial).uniforms['dark']!.value = stands > 0 ? .62 : .46;
  }

  const inner: Cast['animate'] = (time, _attack, hit, act, told) => {
    her.uniforms.time.value = time;
    const swing = told?.swing, steps = told?.steps, felled = told?.felled ?? null, ends = act?.name === 'defeat';
    if (felled === null && !ends) lay = null; else if (time === 0) lay ??= performance.now();
    // The owner, 31 December 2026: "when you beat the last enemy, if the whole style transitioned briefly to the skate graphic colorful version!"
    inPrint(ends ? act.at*BOSS_GOES.ms < GRAPHIC : time === 0 && lay !== null && performance.now()-lay < STILL);
    stonework(time, ends || over || felled ? 0 : told?.mood?.[WORN] ?? worn);
    const bobs = time > 0 ? .007*Math.sin(time*1.7) : 0;
    up.position.y = lifted+bobs;
    const shown = Object.keys(POSES).find((m) => told?.mood?.[m] === 1);
    if (shown !== undefined) move = shown as Move;
    if (act?.name === COMES_OUT.pose) {
      // Small and spinning up out of the collar, until it is plain how large she is; across in one leap; and both arms up.
      const u = act.at, far_ = soft((u-OUT.up)/(OUT.there-OUT.up)), x = -(told?.mood?.[FROM] ?? 0)*(1-far_), tall = .16+.84*soft(u/OUT.up);
      up.position.y = AIR+(OUT.collar+.12*soft(u/OUT.up))*(1-far_)+OUT.leaps*Math.sin(far_*Math.PI);
      if (u < OUT.up) spins(u*9, { at: [x, 0], high: tall });
      else if (u < OUT.there) show('draws', { at: [x, 0], turn: .16*(far_-.5), about: [0, .4] });
      else if (u < .9) spins((u-OUT.there)*12, { at: [x, 0] });
      else show('stands', { over: .04*Math.sin((u-.9)*50)*(1-u)*6 });
      return;
    }
    if (ends || felled || over) {
      over = ends || over;
      const ms = ends ? act.at*BOSS_GOES.ms : over ? 9999 : felled!.ms;
      // Until that is painted she goes over all of a piece, arms up.
      if (!her.has('lies') && ms >= SWAN.sinks) { show('stands', { turn: -1.44*soft((ms-SWAN.sinks)/(SWAN.lies-SWAN.sinks))**2, about: [.1, .03] }); up.position.y = AIR; }
      else if (ms < SWAN.sinks) spins(ms/170, { high: 1+.05*soft(ms/SWAN.sinks) });
      // Her arms go as a swan's wings do, slower each time, and then she has it perfectly still.
      else if (ms < SWAN.lies) { const u = (ms-SWAN.sinks)/(SWAN.lies-SWAN.sinks); show('kneels', { at: [-SWAN.aside*soft(u), 0], gives: .03*Math.sin(u*Math.PI*5)*(1-u), over: .03*Math.sin(u*Math.PI*3)*(1-u) }); up.position.y = AIR+(lifted-AIR)*(1-soft(u*2)); }
      else { show('lies', { at: [-SWAN.aside, 0] }); up.position.y = AIR; }
      return;
    }
    // Whoever lies there does not take her bow from her.
    if ((told?.over ?? 0) > 0 || told?.mood?.[BOWS] === 1) { const u = time > 0 && told?.over !== undefined ? soft(told.over*1.4) : 1; if (u < .5) show('stands', { gives: .12*u }); else show('second', { gives: .02*Math.sin(time*1.1) }); up.position.y = AIR; return; }
    if (swing) {
      const along = steps ? steps.at/Math.max(1, steps.of) : null, [, lands] = POSES[move ?? TURNS]!, far = swing.at >= .8 || (swing.at > .5 && swing.held !== undefined);
      if (move === LEAP) {
        // One leap takes her all the way: up, level, and down on Scuff with her foot first.
        flown ||= along !== null;
        const far_ = along ?? (flown ? 1 : 0), from = HANGS; up.position.y = lifted*(1-far_)+AIR*far_+bobs+from+(meets(told)-from)*soft(far_)+LEAPS.high*Math.sin(far_*Math.PI)*.7;
        show('draws', { turn: .2*(far_-.5), about: [0, .4], wide: 1+(far ? .05*Math.sin(Math.min(1, (swing.at-.8)/.2)*Math.PI) : 0) });
      } else if (!far || (swing.again && swing.at < .78)) {
        if (move === REACH) show(swing.at < .3 ? waits(told) : 'takes', { over: -.06*soft(swing.at*2) });
        else spins((time*3.1)%1);
      } else show(swing.left < .35 ? 'stands' : lands, { over: move === REACH ? -.09 : -.04, wide: 1+.05*Math.sin(Math.min(1, (swing.at-.8)/.2)*Math.PI) });
      tapping(steps);
      const [, , w, tall, fx, fy, tip] = cutOf(lands); weapon.position.set(-fx/sheet.unit+.02*w/sheet.unit, (fy-tip*tall)/sheet.unit, 0);
      return;
    }
    flown = false;
    if (steps) {
      const u = steps.at/Math.max(1, steps.of);
      // Home from the leap as from nothing at all: spinning, high over the ground. Else on the tips of her toes.
      if (move === LEAP && steps.way > 0 && !steps.off) { up.position.y += high*(1-soft(u))+LEAPS.home*Math.sin(u*Math.PI); spins(u*2.5); }
      else { up.position.y += .012*Math.abs(Math.sin(steps.at*Math.PI*2)); show(move === TURNS ? 'hit' : 'stands', { over: -.03*steps.way }); if (move === TURNS) spins(steps.at*.7); }
      tapping(steps);
      return;
    }
    taps = -1;
    // Only the bar knows that it was a blow.
    if (hit > hits+.2 && time-struck > .3) struck = time;
    hits = hit;
    const since = time-struck;
    if (time > 0 && since < SPIN.s) { const u = since/SPIN.s; spins(SPIN.turns*(1-(1-u)**2), { high: 1+.03*Math.sin(u*Math.PI) }); up.position.y += .05*Math.sin(u*Math.PI); return; }
    if (time > 0 && since < SPIN.s+SPIN.up) { show('stands', { over: .05*Math.exp(-(since-SPIN.s)*9)*Math.sin((since-SPIN.s)*24) }); return; }
    if (hit > .3 && time <= 0) { show('hit'); return; }
    const rests = waits(told), sways = time > 0 ? Math.sin(time*1.3) : 0;
    // In the middle of her leap she hangs there and waits for the turn to end.
    if (rests === 'draws') up.position.y += HANGS+.016*sways;
    show(rests, { over: .006*sways });
  };
  /** The block in her shoe on the boards, two to a stride: not in the air. */
  function tapping(steps: Told['steps']): void {
    if (!steps || (move === LEAP)) { taps = -1; return; }
    const n = Math.floor(steps.at*2);
    if (n !== taps) { taps = n; heardNow([{ sound: 'her.toe', rate: n%2 ? 1.06 : 1, gain: steps.way > 0 ? -5 : 0 }]); }
  }
  inner(0, 0, 0, null, null);
  const half = WIDE/2/DRAWN_SHARE;
  const reach = (): number => { const [, , , , fx] = cutOf(POSES[move ?? TURNS]![1]); return Math.max(.4, fx/sheet.unit/DRAWN_SHARE-.06); };
  return {
    root, ...goes(wayOf(key)!, key, root, inner), reach, trails: false, planted: true, strikes: true, answers: true,
    footing: { low: GROUND, feet: [[-half, half]] },
    plays: (name: string) => name === 'defeat' || name === COMES_OUT.pose,
    falls: { knocks: [{ at: SWAN.lies-120, hard: .25 }] },
    lies: () => 0,
  };
}

/** Where in Velvet's own heights, as she hangs there, the collar is that the arm comes out of; how large it is as it is held and how far over to the left, how thick it is out for a blow, and how far before Scuff's middle the hand ends. */
const COLLAR = [.06, .9] as const, ARM = { high: .66, over: 1.12, thick: .4, short: .2 } as const;
/** Where its hand is on the picture of it stretched out, from where it comes out: to the left and up, in shares of its cut. */
const HAND = [.89, .44] as const;
/**
 * One arm, beautifully held, out of the collar of whoever hangs there: curved out over her as she waits, and at Scuff for a blow, so far as that is. Velvet has nothing to do with any of it.
 */
export function withArm(cast: Cast): Cast {
  const base = cast.root.children[0], url = fileOf('her-things');
  if (base === undefined || url === null || !('arm_up' in HER_THINGS.cuts)) return cast;
  const arm = pane(url, HER_THINGS as unknown as Sheet), cutOf = (pose: string): Cut => (HER_THINGS.cuts as unknown as Readonly<Record<string, Cut>>)[pose]!;
  arm.uniforms.grounded.value = 0; arm.mesh.renderOrder = -.5; arm.mesh.visible = false; base.add(arm.mesh);
  let since = Number.NaN;
  return {
    ...cast,
    animate(time, attack, hit, act, told) {
      const moved = cast.animate(time, attack, hit, act, told), held = told?.ready === HELD || told?.swing?.with === HELD, [x, y] = COLLAR;
      arm.mesh.visible = held && !told?.felled && act?.name !== 'defeat';
      if (!arm.mesh.visible) { since = Number.NaN; return moved; }
      if (Number.isNaN(since)) since = time;
      const swing = told?.swing, out = swing === undefined ? 0 : swing.at > .5 ? soft((swing.at-.5)/.3)*soft(swing.left*1.6) : 0, [, , w, h] = cutOf(out > .04 ? 'arm_out' : 'arm_up'), unit = HER_THINGS.unit;
      arm.uniforms.time.value = time;
      if (out > .04) {
        const far = Math.max(.5, x+(told?.mood?.[OFF] ?? 1.2)-ARM.short), down = y-(told?.mood?.[UP] ?? .4);
        // It is painted with its hand a little higher than where it comes out.
        const long = Math.hypot(far, down)*(.35+.65*out), thick = ARM.thick*Math.max(1, Math.min(1.9, far/1.5));
        arm.show('arm_out', { at: [x, y], wide: long/(w*HAND[0]/unit), high: thick/(h/unit), turn: Math.atan2(down, far)+Math.atan2(thick*HAND[1], long) });
      }
      else { const k = ARM.high/(h/unit), grows = time > 0 ? soft((time-since)/.5) : 1; arm.show('arm_up', { at: [x, y], wide: k*(.5+.5*grows), high: k*Math.max(.05, grows), over: .03*Math.sin(time*1.4), turn: ARM.over*grows-(swing === undefined ? 0 : .3*soft(swing.at*2)) }); }
      return moved;
    },
  };
}
