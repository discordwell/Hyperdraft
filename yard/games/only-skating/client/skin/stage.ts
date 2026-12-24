import { oldestRail } from './world.ts';
import * as T from 'three';
import { heights } from './pictures.ts';
import { sitter, type Sitter } from './sitter.ts';
import { inTheLight } from './studio-light.ts';
import { step as defaultStep, type Step } from './palette.ts';
import type { TrickMark } from './ui.ts';
import type { Move } from './poses.ts';

export function stage(w: number, h: number, step: Step = defaultStep) {
  const aspect = w/h, sky = new T.Scene(), actors = new T.Scene();
  const sea = new T.PerspectiveCamera(53.13, aspect, .05, 250);
  sea.position.z = 5;
  const eye = new T.OrthographicCamera(-2.5*aspect, 2.5*aspect, 2.5, -2.5, .01, 50);
  eye.position.z = 10;
  /** Who sits for this picture: each has his body where the picture has put his joints as it is taken (`expose`). */
  const sitters: Sitter[] = [];
  function sits(key: string, rank = 0, close = true, gods: readonly TrickMark[] = [], eyesClosed = false): Sitter {
    const actor = sitter(key, rank, step, close, gods, eyesClosed);
    sitters.push(actor); actors.add(actor.root); return actor;
  }
  function place(key: string, x: number, feet: number, size: number, action: Move = 'idle', time = 0, rank = 0, close = true, gods: readonly TrickMark[] = []) {
    const actor = sits(key, rank, close, gods); actor.pose(action, time);
    actor.root.scale.setScalar(size); actor.root.position.set(x, feet+size/2, 0); return actor.root;
  }
  return { w, h, step, aspect, sky, actors, sea, eye, sitters, sits, place };
}
export type Stage = ReturnType<typeof stage>;

/** Stands the camera back from a scene's people, `up` by that much and `along` it: under 1 it steps up to them. The page trims a scene's picture to a wide strip, about an eighth off its top and foot, and no head may be lost to it. */
export function standBack(s: Stage, by: number, up: number, along = 0) {
  s.eye.zoom = 1/by; s.eye.position.set(along, up, s.eye.position.z); s.eye.updateProjectionMatrix();
}

// One lineup unit always projects to 810 pixels. Derive one window
// from the union of an id's poses. Neither the pivot nor the ground follows
// a swinging weapon, a falling body or an airborne deck.
export const portraitDensity = 810;
type Window = { width: number; height: number; x: number; baseline: number };
const windows = new Map<string, Window>();
function seat(model: T.Group) {
  const rest = oldestRail(model, 323);
  rest.position.set(.021,-.139,-.077);
  rest.scale.set(.00245,.00298,.0028);
  return rest;
}
export function portraitWindow(key: string, moves: readonly Move[]): Window {
  // As he is seen: in his body out of a file, where he has one.
  const actor = sitter(key,0,defaultStep,true);
  const limits = new T.Box3(), size = heights[key]!;
  actor.root.scale.setScalar(size);
  actor.root.position.y = size / 2;
  for (const move of moves) {
    actor.pose(move, 0);
    actor.settle();
    const rail = move === 'sit' ? seat(actor.root) : null;
    // One drawn in code settles nothing: his size is not yet in where his parts are (a picture of half of him, 2026-12-24).
    actor.root.updateMatrixWorld(true);
    actor.root.traverseVisible(o => { if (o instanceof T.Mesh) limits.expandByObject(o, true); });
    rail?.removeFromParent();
  }
  const round = (n: number) => Math.ceil(n / 16) * 16;
  const width = Math.max(900, round((limits.max.x - limits.min.x)*portraitDensity + 128));
  const pad = 70 + Math.ceil(Math.max(0, -limits.min.y)*portraitDensity);
  const height = Math.max(1200, round(limits.max.y*portraitDensity + pad + 76));
  const frame = { width, height, x: (limits.min.x + limits.max.x)/2, baseline: height-pad };
  windows.set(key, frame);
  return frame;
}
export function portrait(stage: Stage, key: string, move: Move) {
  const view = windows.get(key)!;
  const unit = 5 / view.height;
  const root = stage.place(key, -view.x*portraitDensity*unit, (view.height/2-view.baseline)*unit,
    heights[key]!*portraitDensity*unit, move);
  if (move === 'sit') seat(root);
}

function release(scene: T.Scene) {
  scene.traverse(o => {
    if (o instanceof T.Mesh || o instanceof T.Sprite) {
      if (o instanceof T.Mesh) o.geometry.dispose();
      const m = o.material;
      m.dispose();
      if (m.map) m.map.dispose();
      if (m.uniforms) for (const u of Object.values(m.uniforms) as T.IUniform[]) if (u.value instanceof T.Texture) u.value.dispose();
    }
  });
}

// The game uses the direct path. The print only scatters highlights, adds
// a little silver grain and shades the outer corners. No second lighting rig.
export function expose(renderer: T.WebGLRenderer, s: Stage, mask = false, cutout = false, direct = false) {
  const { w, h, actors, sky, sea, eye } = s;
  renderer.setSize(w, h, false);
  renderer.autoClear = false;
  renderer.setClearColor(0, cutout ? 0 : 1);
  for (const who of s.sitters) who.settle();
  if (mask) {
    renderer.clear();
    actors.overrideMaterial = new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide });
    renderer.render(actors, eye); actors.overrideMaterial.dispose();
  } else {
    const film = direct ? null : new T.WebGLRenderTarget(w, h, { samples: 4 });
    // Bodies out of files stand in a lamp's light, behind (the first picture of the run) as before.
    const rim = 0xff4f9e, far = inTheLight(renderer, sky, { rim, turn: sea.quaternion });
    renderer.setRenderTarget(film); renderer.clear();
    renderer.render(sky, sea); far.destroy();
    const lamps = inTheLight(renderer, actors, { rim, turn: eye.quaternion });
    renderer.setRenderTarget(film);
    renderer.clearDepth(); renderer.render(actors, eye); lamps.destroy();
    if (film) {
      renderer.setRenderTarget(null);
      const pass = new T.ShaderMaterial({
        uniforms: { tex: { value: film.texture }, res: { value: new T.Vector2(w,h) }, cut: { value: +cutout } },
        vertexShader: 'varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}',
        fragmentShader: `
          varying vec2 p;
          uniform sampler2D tex;
          uniform vec2 res;
          uniform float cut;
          void main(){
            vec4 src=texture2D(tex,p);
            if(src.a<.01){gl_FragColor=vec4(0.);return;}
            vec3 glow=vec3(0.);
            vec2 q=vec2(.61,.79);
            for(int i=0;i<16;i++){
              float r=(float(i)+.5)/16.;
              q=mat2(-.737,-.676,.676,-.737)*q;
              vec3 light=texture2D(tex,p+(.001+.024*r*r)*q*res.y/res).rgb;
              glow+=max(light-.64,0.)*(1.-.64*r);
            }
            float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
            vec3 c=(src.rgb/src.a+glow*.092)*(1.-(1.-cut)*.54*dot(p-.5,p-.5));
            c+=(.035-.022*cut)*(noise-.5);
            gl_FragColor=vec4(c*src.a,src.a);
          }`
      });
      const plane = new T.Mesh(new T.PlaneGeometry(2, 2), pass);
      renderer.clear(); renderer.render(plane, eye); pass.dispose(); plane.geometry.dispose(); film.dispose();
    }
  }
  release(actors); release(sky);
}
