/// <reference path="../../../../packages/shell/node_modules/vite/client.d.ts" />
// The Gatehouse Clock (docs/yard/only-skating/bosses.md): a black gate tower with one pale dial as large as its head, as it is
// painted (final/vigil/pieces/town_clock.webp). The dial has a single thick hand, and the
// hour's number in the middle of it. In a lit niche under the dial hangs the bell, and beside it stands the iron man who
// strikes it: the later the hour, the higher his hammer. Nobody else is in it. What the hand and the hammer do is asked
// of them by the fight (spot-play.ts `hour`, `bell`).

import * as T from 'three';
import { DARK, STRIKES_LIT, RUNS } from '../boss-comes.ts';
import { FALLS_MS } from '../hour-at.ts';
import { asked } from '../spot-play.ts';
import { DIE } from './below/names.ts';
import { glow } from './citykit.ts';
import { canvas, group, type XY } from './materials.ts';
import { letters } from './museum.ts';
import type { Shaken } from './dust.ts';
import { fetchPainted, pane } from './painted.ts';
import type { Move } from './poses.ts';

/** In its own units it is this high and wide, from the foot of its step to the top of its battlements: a unit is a px of the tower as it was put together. */
const TALL = 1208, WIDE = 728;
/** Its dial: where its middle is, up from the ground and to the right of the tower's, and how far it reaches; `hub`: the plate the hour is on. */
const DIAL = { x: 47, y: 844, r: 264, hub: 102 } as const;
/** Its bell: the hook it hangs from. */
const HOOK: XY = [326-WIDE/2, TALL-894];
/** The iron man: where the middle of his hem stands, how large he is in the tower's units to a px of his own painting, and where the middle of his hem and the brass pin of his arm are in that. */
const MAN = { at: [64, 60] as XY, size: .2, hem: [500, 1431] as XY, pin: [594, 470] as XY } as const;
/** The pieces on the sheet, and for the man's the corner and size of what was taken from his painting. */
const SHEET = { url: Object.values(import.meta.glob<string>('../../../../../art-runs/yard-only-skating/final/vigil/pieces/town_clock.webp', { query: '?url', import: 'default', eager: true }))[0]!, side: 1024 } as const;
type Cut = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
const CUT = {
  tower: { x: 4, y: 4, w: 582, h: 966 }, bell: { x: 900, y: 4, w: 78, h: 94, from: [278, 882, 97, 118] },
  body: { x: 610, y: 4, w: 208, h: 338, from: [110, 150, 800, 1300] }, arm: { x: 610, y: 370, w: 146, h: 172, from: [90, 15, 560, 660] },
  spade: { x: 780, y: 370, w: 126, h: 182, from: [270, 0, 484, 700] }, hub: { x: 610, y: 570, w: 206, h: 206 },
} as const satisfies Readonly<Record<string, Cut & { readonly from?: readonly [number, number, number, number] }>>;
/** Fetches how it is painted: with the square it stands in. */
export const fetchClock = (): Promise<void> => fetchPainted(SHEET.url);

/** How long the hand takes over an hour, and how far past it it goes before it stands, in hours. */
const TICK = .26, PAST = .3;
/** How far down it is on its way back to one (hour-at.ts), at a share of that: it lets go, falls, and swings once under one. */
const FALLS = FALLS_MS/1000;
const fallen = (u: number): number => u < .62 ? (u/.62)**2 : 1+.06*Math.sin((u-.62)/.38*Math.PI*2)*(1-u);
/** The bell's own moment over its time, 0 to 1: the hammer goes back a little, comes down, and is on the bell at `ON` (beats.tsx has it heard then). */
export const ON = .22;
/** How far his arm is turned on its pin, in radians from how he is painted: at one, before twelve, and with the hammer on the bell. */
const ARM = { one: 1.02, twelve: -.03, bell: 1.62 } as const;
/**
 * As he strikes he comes out of his niche to the front of the step, bell and all, so that his hammer finds it: so much larger,
 * from where he stands, and lit by it, since in there he is iron before iron and 60 px high on a desk (somebody new to the
 * game, 2026-12-24: grey on grey).
 */
const OUT = { size: .8, foot: [34, 58] as XY, x: -20, y: -34, light: 1.5, /** Over his moment: the number is with her at 1, and only then does he go back in. */ back: [1, 1.7] as XY } as const;
/** The hour a picture of it shows, with no fight to ask: the one its fight begins at, which its sign on the map says beside it. */
const RESTS_AT = 1;

/**
 * How he is before he is lit (boss-comes.ts): his hand on twelve, no number, his lamp low, and of his stones only so much of
 * their light. It comes on from the dial, and its edge runs down him so wide, in his units, to so far from the dial. `rings`:
 * how long the bell's own moment is then, s.
 */
const UNLIT = { light: .075, lamp: .3, edge: 190, far: 1040, rings: 1.15 } as const;
/** Lights a pane from the dial on, `at`: where its middle is, and how high it is; `front`: how far from the dial the light has come. */
const lights = (m: T.ShaderMaterial, y: number, h: number, front: T.IUniform<number>): void => {
  m.fragmentShader = `uniform float front; ${m.fragmentShader.replace('c=l.rgb*light', `c=l.rgb*light*mix(${UNLIT.light.toFixed(3)},1.,1.-smoothstep(front-${UNLIT.edge.toFixed(1)},front,abs(${y.toFixed(1)}+(st.y-.5)*${h.toFixed(1)}-${DIAL.y.toFixed(1)})))`)}`; m.uniforms['front'] = front;
};

/** Brings a pane's light up by `lit`, in the warm of the lamp behind it. */
const warmed = (m: T.ShaderMaterial, lit: T.IUniform<number>): void => {
  m.fragmentShader = `uniform float lit; ${m.fragmentShader.replace('c=l.rgb*light', 'c=l.rgb*light*(1.+lit*vec3(1.,.72,.42))')}`; m.uniforms['lit'] = lit;
};

const smooth = (a: number, b: number, n: number): number => { const f = Math.min(1, Math.max(0, (n-a)/(b-a))); return f*f*(3-2*f); };

/** The corners it can come to lie on, and how far leaning over to its right by an angle has to lift it for the lowest of them to be on the road. */
const CORNERS: readonly XY[] = [[-233, 0], [231, 0], [176, 330], [329, 566], [339, 1105], [336, TALL-16]];
const lifts = (angle: number): number => Math.max(...CORNERS.map(([x, y]) => x*Math.sin(angle)-y*Math.cos(angle)));

/** `tips`: how far over it is, in radians, at each moment of its end (cast.ts). */
export function clockRig(tips: (u: number) => number) {
  const root = new T.Group(), hull = new T.Group(); root.add(hull);
  root.name = 'enemy/town_clock';
  hull.position.y = -.5; hull.scale.setScalar(1/TALL);
  let order = 2;
  const front = { value: 1e4 };
  /** A piece in the order they are laid on: all of it is in one plane, so each lies on the one before. `up`: how high what it hangs from is. */
  const card = (p: T.Object3D, cut: Cut, w: number, h: number, x: number, y: number, up = 0): T.ShaderMaterial => {
    const k = (n: number): string => (n/SHEET.side).toFixed(5);
    const s = pane(p, SHEET.url, w, h, [x, y, order], { value: 0 }, `p=p*vec2(${k(cut.w)},${k(cut.h)})+vec2(${k(cut.x)},${k(SHEET.side-cut.y-cut.h)});`);
    lights(s.material, up+y, h, front); s.renderOrder = ++order; return s.material;
  };

  card(hull, CUT.tower, WIDE, TALL, 0, TALL/2);
  const lamp = glow(hull, 420, 420, [30, 250, 3], '1.,.55,.18', 's=.34*pow(max(0.,1.-length(q)),1.8);');
  // What goes out from the bell as it is struck goes out behind him.
  const waves = [0, .1, .2].map((after) => { const m = new T.MeshBasicMaterial({ color: 0xffd79a, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending }), g = new T.Mesh(new T.RingGeometry(.9, 1, 48), m); g.position.set(HOOK[0], HOOK[1]-64, order+after); g.renderOrder = order; g.visible = false; hull.add(g); return { after, g, m }; });
  // The bell and its striker come out together, from the foot of the niche.
  const works = group(hull, OUT.foot[0], OUT.foot[1], 0), lit = { value: 0 };
  const bell = group(works, HOOK[0]-OUT.foot[0], HOOK[1]-OUT.foot[1], 0);
  { const [x, y, w, h] = CUT.bell.from; warmed(card(bell, CUT.bell, w, h, x+w/2-WIDE/2-HOOK[0], TALL-y-h/2-HOOK[1], HOOK[1]), lit); }

  // ---- the iron man, and his arm with the hammer on its pin ----
  const man = group(works, MAN.at[0]-OUT.foot[0], MAN.at[1]-OUT.foot[1], 0), arm = group(man, (MAN.pin[0]-MAN.hem[0])*MAN.size, (MAN.hem[1]-MAN.pin[1])*MAN.size, 0);
  const his = (p: T.Object3D, cut: typeof CUT.body | typeof CUT.arm, [ox, oy]: XY): void => { const [x, y, w, h] = cut.from; warmed(card(p, cut, w*MAN.size, h*MAN.size, (x+w/2-ox)*MAN.size, (oy-y-h/2)*MAN.size, MAN.at[1]), lit); };
  his(man, CUT.body, MAN.hem); his(arm, CUT.arm, MAN.pin);

  // ---- the hand, the plate over its tail, and the hour on it ----
  const face = group(hull, DIAL.x, DIAL.y, 0), hand = group(face), R = DIAL.r;
  const dark = new T.Mesh(new T.CircleGeometry(R+4, 48), new T.MeshBasicMaterial({ color: 0x07080b, transparent: true, opacity: 0, depthWrite: false })); dark.renderOrder = ++order; dark.visible = false; face.add(dark);
  { const [, , w, h] = CUT.spade.from; card(hand, CUT.spade, w*.24, h*.29, 0, R*.96-h*.29/2, DIAL.y); }
  card(face, CUT.hub, DIAL.hub*2, DIAL.hub*2, 0, 0, DIAL.y);
  const hour = canvas(256, 256), map = new T.CanvasTexture(hour.canvas); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
  const number = new T.Mesh(new T.PlaneGeometry(DIAL.hub*2.1, DIAL.hub*2.1), new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false })); number.position.z = order; number.renderOrder = ++order; face.add(number);
  let told = '';
  const tell = (n: number): void => {
    const font = typeof document.fonts?.check === 'function' && document.fonts.check('100px "League Gothic"'), as = `${n}${font}`;
    if (as === told) return;
    told = as; hour.clearRect(0, 0, 256, 256); hour.textAlign = 'center'; hour.textBaseline = 'middle'; letters(hour, `${n}`, 128, 141, 224, 220, '#f6ecd2'); map.needsUpdate = true;
  };
  // Its light is on its own face and a little of the stone round it, so that it is the lightest thing there.
  const shines = glow(face, R*2.7, R*2.7, [0, 0, 2.5], '1.,.9,.7', 'float d=length(q); s=.1*(1.-smoothstep(.62,.8,d))+.1*pow(max(0.,1.-d),1.4);');

  // ---- how it moves ----
  /** Whether he waits to be lit, since when he is, s, and how far his hammer is on its way to the bell that does it, 0 to 1. */
  let unlit = false, litAt = -9, lifted = 0;
  let at = RESTS_AT, from = RESTS_AT, to = RESTS_AT, since = 0, rung: object | null = null, rang = 0, gone = false, fell: object | null = null, down = -9;
  /** Where the hand is, in hours since it began: with a trick it goes on, past twelve to one by the top; a landing that shakes it loose has it drop back to one, the way it came. */
  const hands = (t: number): number => {
    const a = asked.get('hour'), now = ((Math.round(to)-1)%12+12)%12+1, loose = asked.get('falls');
    if (loose !== undefined && loose !== fell) {
      fell = loose;
      if (t > 0) { down = t; from = at; to = Math.round(to)-now+1; }
    }
    const want = a !== undefined && 'at' in a ? Math.round(a.at*12) : RESTS_AT;
    if (t-down < FALLS) { at = from+(to-from)*fallen((t-down)/FALLS); return Math.max(1, Math.min(12, Math.round(at-to)+1)); }
    if (want !== now) { from = at; to = Math.round(to)+((want-now)%12+12)%12; since = t; }
    const u = t === 0 ? 1 : Math.min(1, Math.max(0, t-since)/TICK);
    at = from+(to-from)*smooth(0, .55, u)+(u < 1 ? PAST*Math.sin(Math.max(0, (u-.45)/.55)*Math.PI) : 0);
    return ((Math.round(to)-1)%12+12)%12+1;
  };
  /** How far the bell's moment is, or null with none. */
  const ringing = (t: number): number | null => {
    if (unlit) return lifted > 0 ? ON*lifted : null;
    const lit = (t-litAt)/UNLIT.rings+ON;
    if (t > 0 && lit < 2.2) return lit;
    const b = asked.get('bell');
    if (b === undefined || 'at' in b || t === 0) return null;
    if (b !== rung) { rung = b; rang = t; }
    const u = (t-rang)/b.seconds;
    return u < 2.2 ? u : null;
  };
  /** How far it is into the strike: under 0 as the hammer goes back, 1 with it on the bell. */
  const blowAt = (ring: number | null): number => ring === null || ring > 1 ? 0 : ring < ON*.6 ? -.16*smooth(0, ON*.6, ring) : ring < ON ? -.16+1.16*((ring-ON*.6)/(ON*.4))**2 : 1-smooth(ON+.06, .8, ring);
  const put = (t: number, kick: number, h: number, u: number, still?: number): void => {
    const n = still ?? hands(t), ring = u > 0 ? null : ringing(t), litFor = t-litAt;
    // The light is on his face at once, and runs down all of him from there.
    const ran = t === 0 || litFor < 0 ? 1e3 : litFor*1000;
    front.value = unlit ? -1 : ran < RUNS.face ? (DIAL.r+UNLIT.edge)*ran/RUNS.face : DIAL.r+UNLIT.edge+(UNLIT.far-DIAL.r)*Math.min(1, (ran-RUNS.face)/(RUNS.down-RUNS.face));
    // The landing that shakes the hand loose shakes all of it.
    const over = tips(u), since = Math.min(t-down, litFor < 0 ? 9 : litFor), lean = h*-.05+.012*kick+(since < .8 ? .022*Math.exp(-since*5)*Math.sin(since*38) : 0);
    hull.rotation.set(0, 0, lean*(1-Math.min(1, u*4))-over);
    hull.position.y = -.5+lifts(over)/TALL; hull.position.x = -.34*Math.sin(over);
    // As it goes its hand runs away with it, and its light is out once it is down.
    const runs = u === 0 ? 0 : u*u*34;
    hand.rotation.z = -((still ?? at)+runs)/12*Math.PI*2; tell(u === 0 ? n : ((n-1+Math.floor(runs))%12)+1);
    dark.visible = u > .5; (dark.material as T.MeshBasicMaterial).opacity = Math.min(.86, Math.max(0, (u-.55)*3)); shines.on = unlit ? 0 : (1-Math.min(1, Math.max(0, u-.4)*3))*(1+1.6*Math.exp(-ran/160)); number.visible = !unlit;
    // The later the hour, the higher he has his hammer: at one it hangs by the bell, before twelve it is over his hat.
    const round = (((still ?? at)-1)%12+12)%12, late = round > 11 ? 11*(12-round) : round;
    const raised = ARM.one+(ARM.twelve-ARM.one)*late/11, blow = blowAt(ring), out = ring === null ? 0 : smooth(0, ON*.6, ring)*(1-smooth(...OUT.back, ring));
    arm.rotation.z = blow < 0 ? raised+blow : raised+(ARM.bell-raised)*blow+.012*Math.sin(t*1.3)*(1-blow);
    works.scale.set(1+OUT.size*out, 1+OUT.size*out, 1); works.position.set(OUT.foot[0]+OUT.x*out, OUT.foot[1]+OUT.y*out, 0); lit.value = OUT.light*out;
    bell.rotation.z = ring === null || ring < ON ? 0 : -.42*Math.exp(-(ring-ON)*2.3)*Math.cos((ring-ON)*15);
    lamp.on = (.5+.08*Math.sin(t*7.3))*(unlit ? UNLIT.lamp+.9*lifted : 1)+(ring === null || ring < ON || unlit ? 0 : 1.8*Math.exp(-(ring-ON)*5));
    for (const { after, g, m } of waves) { const f = ring === null ? -1 : (ring-ON-after)/.62; g.visible = f > 0 && f < 1; if (!g.visible) continue; g.scale.setScalar(85+1160*f); g.position.x = works.position.x+(HOOK[0]-OUT.foot[0])*works.scale.x; g.position.y = works.position.y+(HOOK[1]-64-OUT.foot[1])*works.scale.y; m.opacity = .85*(1-f)**1.4; }
  };
  // A picture of it is cut out, so nothing shines past its stones.
  const pose = (move: Move, t: number, _a = 0, h = +(move === 'hit')): void => { shines.mesh.visible = lamp.mesh.visible = false; put(t, 0, h, +(move === 'defeat'), move === 'attack' ? 11 : RESTS_AT); };
  const animate = (t: number, a: number, h: number, act?: { readonly name: string; readonly at: number } | null, told?: { readonly mood?: Readonly<Record<string, number>> | undefined } | null): void => {
    if (act?.name === DIE) { gone = true; put(t, 0, 1-act.at, act.at); return; }
    const was = unlit;
    unlit = told?.mood?.[DARK] === 1; lifted = unlit && act?.name === STRIKES_LIT ? act.at : 0;
    if (unlit) { put(t, 0, 0, 0, 12); return; }
    // Struck: from twelve the hand knocks on to one.
    if (was && t > 0) { litAt = since = t; at = from = 12; to = 13; }
    put(t, gone ? 0 : a, gone ? 0 : h, +gone);
  };
  animate(0, 0, 0);
  // What it is measured by: the tower, and nothing that goes out from it.
  const rest = new T.Box3(new T.Vector3(-.3, -.5, -.05), new T.Vector3(.3, .5, .05));
  // What the blow that lights him shakes loose: off the ledge under his dial.
  return { root, rest, pose, animate, plays: (name: string) => name === DIE || name === STRIKES_LIT, shakes: [{ at: -.13, up: .44, size: .34 }, { at: .16, up: .44, size: .3 }, { at: .02, up: 0, size: .5 }] as readonly Shaken[] };
}
