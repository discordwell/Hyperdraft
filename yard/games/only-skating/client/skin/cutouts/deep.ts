// The Deep End as he fights there with his cart (`a3-deep`): there turns out to be more of it. Its wall is one tall painting
// that goes down in steps, and every ride takes her a step further: it goes up past her, the day over the rim is gone, and
// the mark in tiles on the step she is on says how much everything counts. His cart hangs over her all the way down.

import * as T from 'three';
import { downFrom } from '../../../mechanics/line/deep-pool.ts';
import { SPOTS } from '../../spots.ts';
import { SAND_CART } from '../../hung-at.ts';
import { painted } from '../painted.ts';
import { file } from './files.ts';
import { pane } from './pane.ts';
import { grains, type paintedPlace } from './place.ts';
import { poolPictures, poolWorld } from './pool.ts';
import { SHEETS } from './sheets.ts';

const { hero, floor, perches: [his] } = SPOTS.deep;
/** The wall, px, and at which share down it each step's foot lies; of how many heights of the stage it is wide, or as much more as the stage is. */
const WALL = { wide: 1024, high: 1536, feet: [.273, .413, .555, .7, .843, .991], size: 2.72 } as const;
/** The last two steps are all but dark and alike: whoever goes on goes from the one to the other again. */
const LAST = WALL.feet.length-1;
/** Where the cart hangs. */
const CART = { x: .2, y: .27, size: .00086 } as const;
const over = (t: number, a: number, b: number): number => { const s = Math.min(1, Math.max(0, (t-a)/(b-a))); return s*s*(3-2*s); };

/** The step's number in tiles, drawn anew as she goes further. */
function mark(): { readonly mesh: T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial>; write(n: number): void } {
  const canvas = document.createElement('canvas'); canvas.width = 320; canvas.height = 224;
  const map = new T.CanvasTexture(canvas), mesh = new T.Mesh(new T.PlaneGeometry(1, .7), new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }));
  mesh.frustumCulled = false; mesh.renderOrder = 4;
  let wrote = 0;
  return { mesh, write(n) {
    if (n === wrote) return;
    wrote = n;
    const c = canvas.getContext('2d'); if (c === null) return;
    c.clearRect(0, 0, 320, 224); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#8b98ab'; c.fillRect(6, 6, 308, 212);
    c.font = '190px "League Gothic", "Arial Narrow", Impact, sans-serif'; c.fillStyle = '#3a4a66'; c.fillText(`×${n}`, 160, 122, 280);
    // Laid in small tiles: joints over all of it, some of them another shade, a few gone.
    c.strokeStyle = 'rgba(214,208,198,.6)'; c.lineWidth = 2.4;
    for (let i = 0; i <= 14; i++) { c.beginPath(); c.moveTo(6+i*22, 6); c.lineTo(6+i*22, 218); c.stroke(); }
    for (let i = 0; i <= 10; i++) { c.beginPath(); c.moveTo(6, 6+i*21.2); c.lineTo(314, 6+i*21.2); c.stroke(); }
    for (let i = 0; i < 16; i++) { c.fillStyle = i%3 === 0 ? 'rgba(206,198,186,.95)' : 'rgba(40,48,62,.16)'; c.fillRect(7+((i*53)%14)*22, 7+((i*31)%10)*21.2, 20, 19); }
    map.needsUpdate = true;
  } };
}

function world(): ReturnType<typeof paintedPlace> {
  const down = { at: 0, goal: 0, from: 0, time: -1 };
  let place: ReturnType<typeof paintedPlace> | null = null, wide = 2.56;
  const clock = { value: 0 };
  place = poolWorld(false, (root) => {
    const u = { map: painted(file('pool-deep')), top: { value: 0 }, part: { value: 1 }, dim: { value: 1 } };
    const wall = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 st; void main(){ st=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'uniform sampler2D map; uniform float top, part, dim; varying vec2 st; void main(){ vec4 l=texture2D(map,vec2(1.-abs(1.-mod(st.x,2.)),1.-(top+(1.-st.y)*part))); gl_FragColor=vec4(l.rgb*dim,1.); }' }));
    wall.frustumCulled = false; wall.renderOrder = 2; root.add(wall);
    const tiles = mark(); root.add(tiles.mesh);
    const put = (order: number, z: number) => { const p = pane(file('pool-sand'), SHEETS['pool-sand']); p.uniforms.grounded.value = 0; p.mesh.renderOrder = order; const g = new T.Group(); g.position.z = z; g.add(p.mesh); root.add(g); return { p, g }; };
    const full = put(24, 3.4), tipped = put(24, 3.4), heap = put(26, 3.5), pours = grains(clock), dust = pane(file('moves-act3-a'), SHEETS['moves-act3-a']), cloud = new T.Group();
    pours.renderOrder = 25; pours.frustumCulled = false; root.add(pours); dust.uniforms.grounded.value = 0; dust.mesh.renderOrder = 12; dust.mesh.visible = false; cloud.position.z = 2.6; cloud.add(dust.mesh); root.add(cloud);
    const stand = (g: T.Group, x: number, y: number, size: number): void => { const near = 5-g.position.z; g.position.x = (x-.5)*wide*near; g.position.y = (.5-y)*near; g.scale.setScalar(size*near); };
    /** Which share down the wall lies on the floor's line, so far down. */
    const footAt = (n: number): number => { const i = n <= LAST ? n : LAST-1+(n%1), a = Math.floor(i), b = Math.min(LAST, a+1); return WALL.feet[a]!+(WALL.feet[b]!-WALL.feet[a]!)*(i-a); };
    return {
      fit(a) { wide = a; stand(cloud, his!.x-.03, his!.y+.03, .001); },
      animate(time) {
        clock.value = time;
        const goal = Math.round(downFrom(Math.min(place!.done('deep'), .999)));
        if (goal !== down.goal) { down.from = goal > down.goal ? 0 : down.goal; down.goal = goal; }
        const step = Math.max(0, time-Math.max(0, down.time)); down.time = time;
        const left = down.goal-down.at; down.at = time === 0 || Math.abs(left) < .004 ? down.goal : down.at+left*(1-Math.exp(-step*5.2));
        // The wall, as wide as the stage and as much of it as is seen.
        const z = -1.4, near = 5-z, size = Math.max(WALL.size, wide*1.02), part = WALL.wide/WALL.high/size, foot = footAt(down.at);
        u.part.value = part; u.top.value = Math.min(1-part*.75, foot-floor*part); wall.scale.set(size*near, near, 1); wall.position.set(0, 0, z);
        // The mark goes up with its step; the next comes from under.
        const n = Math.round(down.at), off = down.at-n; tiles.write(n+1);
        const v = floor-.21-off*.143/part, dim = .42+.58*.7**down.at; tiles.mesh.material.color.setScalar(dim); tiles.mesh.material.opacity = Math.max(0, 1-Math.abs(off)*2.2);
        tiles.mesh.position.set((.385-.5)*wide*near, (.5-v)*near, z+.01); tiles.mesh.scale.setScalar(.27*near);
        // The cart: over with it, all of its sand on her, and level again.
        const ms = place!.done('cart')*SAND_CART.ms, on = SAND_CART.strikes, tilts = over(ms, 110, 330)*(1-over(ms, SAND_CART.ms-420, SAND_CART.ms)), sways = time === 0 ? 0 : (.012+.05*Math.min(1, Math.abs(left)))*Math.sin(time*2.1), big = Math.min(1.9, 1+.22*down.goal);
        full.g.visible = tilts < .5; tipped.g.visible = !full.g.visible;
        stand(full.g, CART.x, CART.y, CART.size); stand(tipped.g, CART.x+.03, CART.y, CART.size); full.p.show('full', { turn: sways+.4*tilts, about: [0, 260] }); tipped.p.show('tipped', { turn: sways-.25*(1-tilts), about: [0, 260] });
        const runs = ms > 200 && ms < 1840, lip = CART.y+.07, foot2 = hero.y-.02; pours.visible = runs; pours.position.set((CART.x-.003-.5)*wide*1.55, (.5-(lip+foot2)/2)*1.55, 3.45); pours.scale.set(.15*big*1.55, (foot2-lip)*1.55, 1);
        const lies = over(ms, on, 1520); heap.g.visible = lies > 0; stand(heap.g, hero.x+.02, hero.y+.006, .0006*big); heap.p.show('heap', { high: Math.max(.02, lies), wide: Math.max(.3, lies) });
        // What a landing does to the place, by how deep she comes up from.
        const boom = place!.done('boom'); dust.mesh.visible = down.from > 0 && boom > 0 && boom < 1; dust.show('dust'); dust.mesh.scale.setScalar((.5+.35*Math.min(4, down.from))*(.35+.75*Math.sqrt(boom))); (dust.mesh.material as T.Material).opacity = .95*(1-boom)**1.3;
      },
    };
  });
  return place;
}

export const deepPlace = { pictures: [...poolPictures, file('pool-deep'), file('moves-act3-a')], world };
