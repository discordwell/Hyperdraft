import { useLayoutEffect, useRef, useState } from "react";
import * as THREE from "three";
import type { StageProps, StageProbe } from "../../../packages/shell/src/game.ts";
import { StandardStage } from "../../../packages/shell/src/stage/Stage.tsx";
import { StageDriver } from "../../../packages/shell/src/stage/driver.ts";
import { sample } from "../../../packages/shell/src/stage/rig.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { makePip } from "./skin/pip.ts";
import { makeFoe } from "./skin/foes.ts";
import { makeCoast } from "./skin/coast.ts";

function release(group: THREE.Object3D) {
  const resources = new Set<{ dispose(): void }>();
  group.traverse(node => {
    if (!(node instanceof THREE.Mesh || node instanceof THREE.Sprite || node instanceof THREE.Points || node instanceof THREE.Line)) return;
    if (!(node instanceof THREE.Sprite)) resources.add(node.geometry);
    for (const material of [node.material].flat()) {
      resources.add(material);
      for (const value of Object.values(material)) if (value instanceof THREE.Texture) resources.add(value);
      if (material instanceof THREE.ShaderMaterial) for (const uniform of Object.values(material.uniforms)) {
        if (uniform.value instanceof THREE.Texture) resources.add(uniform.value);
      }
    }
  });
  resources.forEach(resource => resource.dispose());
  group.removeFromParent();
}

function glow() {
  const image = document.createElement("canvas");
  image.width = image.height = 128;
  const ctx = image.getContext("2d")!;
  const gradient = ctx.createRadialGradient(64,64,0,64,64,64);
  gradient.addColorStop(0,"white");
  gradient.addColorStop(.14,"#ffffff88");
  gradient.addColorStop(.52,"#ffffff23");
  gradient.addColorStop(1,"#ffffff00");
  ctx.fillStyle = gradient;
  ctx.fillRect(0,0,128,128);
  return new THREE.CanvasTexture(image);
}

function actor(key: string) {
  const hero = key === "hero";
  const model = hero ? makePip() : makeFoe(key.replace(/^enemy\//, ""));
  const group = new THREE.Group();
  const map = glow();
  const flare = (color: number) => {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent:true, blending: THREE.AdditiveBlending, depthWrite:false }));
    group.add(sprite);
    return sprite;
  };
  const halo = flare(hero ? 0xffb347 : 0x66ccff);
  halo.position.z = -.55;
  const streak = flare(hero ? 0xffbc5b : 0x91f4ff);
  const flash = flare(0xffdfae);
  flash.position.z = .6;
  const arc = new THREE.Mesh(new THREE.RingGeometry(.55,.565,80), new THREE.MeshBasicMaterial({color:0xffedc5, transparent:true, blending:THREE.AdditiveBlending, depthWrite:false}));
  arc.position.z = .58;
  group.add(model.root, arc);
  const particles = new THREE.BufferGeometry();
  const coords = new THREE.BufferAttribute(new Float32Array(48 * 3),3);
  particles.setAttribute("position",coords);
  const sparks = new THREE.Points(particles, new THREE.PointsMaterial({map, color:0xffbe55, size:18, sizeAttenuation:false, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending}));
  sparks.frustumCulled = false;
  group.add(sparks);
  function animate(time:number, attack:number, hit:number, guard:number, alpha:number) {
    const direction = hero ? 1 : -1;
    model.animate(time, attack, hit);
    model.root.position.y = .025 * Math.sin(time * (hero ? 3.6 : 2.2));
    halo.scale.setScalar(1.8 + .07 * Math.sin(time * 3));
    halo.material.opacity = (.42 + attack * .55) * alpha;
    streak.position.set(-direction * .45,0,-.45);
    streak.scale.set(2.2,.35,1);
    streak.material.opacity = attack * alpha;
    const power = Math.max(hit,guard);
    flash.material.opacity = power;
    flash.scale.setScalar(1 + power);
    arc.material.color.setHex(guard > 0 ? 0x92fffd : 0xffc254);
    arc.material.opacity = power;
    arc.scale.setScalar(.55 + (1 - power) * .92);
    sparks.visible = power > 0 || attack > 0;
    if (sparks.visible) {
      sparks.material.opacity = Math.max(power, attack) * alpha;
      for (let index = 0; index < coords.count; index++) {
        const angle = index * 2.4;
        const spread = (.24 + (1 - power) * .65) * (1 + .35 * Math.sin(index * 73));
        const trail = (index / coords.count + time * 2) % 1;
        coords.setXYZ(index, power ? Math.cos(angle)*spread : -direction * trail * 1.2, power ? Math.sin(angle)*spread : .25*Math.sin(angle+trail), power ? .61 : -.2);
      }
      coords.needsUpdate = true;
    }
  }
  return { group, animate, key };
}

function world(canvas:HTMLCanvasElement, act:number) {
  const renderer = new THREE.WebGLRenderer({canvas, antialias:true, powerPreference:"high-performance"});
  renderer.autoClear = false;
  const sky = new THREE.Scene();
  const scenery = makeCoast(act);
  sky.add(scenery.root);
  const actors = new THREE.Scene();
  const seaCamera = new THREE.PerspectiveCamera(53.13,1,.05,250);
  const camera = new THREE.OrthographicCamera(-1,1,1,-1,.01,50);
  seaCamera.position.z = 5;
  camera.position.z = 10;
  const lamp = new THREE.PointLight(0xffad46, 3, 7);
  actors.add(lamp);
  for (const scene of [sky,actors]) {
    const rim = new THREE.DirectionalLight(0x7fdcff, 3.1);
    rim.position.set(2,4,-3);
    const key = new THREE.DirectionalLight(0xffe1b2, 2.1);
    key.position.set(-3,5,4);
    scene.add(new THREE.HemisphereLight(0xb9dfff,0x65426a,1.15),rim,key);
  }
  const dust = new THREE.BufferGeometry();
  const positions = new THREE.BufferAttribute(new Float32Array(128 * 3),3);
  dust.setAttribute("position",positions);
  const motes = new THREE.Points(dust, new THREE.PointsMaterial({map:glow(),size:12,sizeAttenuation:false,transparent:true,depthWrite:false,color:0xffcb6a,blending:THREE.AdditiveBlending}));
  motes.frustumCulled = false;
  actors.add(motes);
  const cast = new Map<string,ReturnType<typeof actor>>();
  let width = 0, height = 0;
  function size() {
    const ratio = Math.min(1.6,devicePixelRatio || 1);
    const nextWidth = Math.max(1,Math.round(canvas.clientWidth * ratio));
    const nextHeight = Math.max(1,Math.round(canvas.clientHeight * ratio));
    if (width === nextWidth && height === nextHeight) return;
    width = nextWidth;
    height = nextHeight;
    renderer.setSize(width,height,false);
    seaCamera.aspect = width / height;
    seaCamera.updateProjectionMatrix();
    camera.top = 2.5;
    camera.bottom = -2.5;
    camera.right = 2.5 * seaCamera.aspect;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
  }
  const seen = new Set<string>();
  function place(id:string, key:string, left:number, up:number, scale:number, time:number, attack:number, hit:number, guard:number, alpha:number) {
    seen.add(id);
    let figure = cast.get(id);
    if (figure?.key !== key) {
      if (figure) release(figure.group);
      figure = actor(key);
      actors.add(figure.group);
      cast.set(id,figure);
    }
    const group = figure.group;
    group.position.set(left,up,attack * .75);
    group.visible = alpha > .01;
    group.scale.setScalar(scale * Math.sqrt(Math.max(0,alpha)));
    figure.animate(time,attack,hit,guard,alpha);
    if (key === "hero") {
      lamp.position.set(left + scale * .36, up - scale * .08, 1.25);
      lamp.intensity = 2.4 + .34 * Math.sin(time * 7) + attack * 9;
    }
    return group;
  }
  function draw(time:number) {
    for (const [id,figure] of cast) if (!seen.has(id)) {
      release(figure.group);
      cast.delete(id);
    }
    seen.clear();
    scenery.animate(time);
    for (let index = 0; index < positions.count; index++) {
      const phase = index * 33.113;
      positions.setXYZ(index, Math.sin(phase) * camera.right + .17*Math.sin(phase+time), ((index*.613 + time*(.05+index%5*.016))%5)-2.5, Math.cos(phase)*2);
    }
    positions.needsUpdate = true;
    renderer.clear();
    renderer.render(sky,seaCamera);
    renderer.clearDepth();
    renderer.render(actors,camera);
  }
  return {size,place,draw, camera, destroy() { release(actors); release(sky); renderer.dispose(); }};
}

const unavailable = () => typeof location === "undefined" || new URLSearchParams(location.search).has("nowebgl") || typeof WebGL2RenderingContext === "undefined";

export function Harbour({ still }: {still:boolean}) {
  const surface = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const canvas = surface.current;
    if (!canvas || unavailable()) return;
    let frame = 0;
    let scene:ReturnType<typeof world>;
    try { scene = world(canvas,1); } catch { return; }
    const draw = (ms:number) => {
      scene.size();
      const time = still ? 0 : ms/1000;
      const hero = scene.place("hero","hero",scene.camera.right*.49,.02,2.55,time,0,0,0,1);
      hero.rotation.y = -.52 + Math.sin(time*.6)*.11;
      scene.draw(time);
    };
    let previous = -100;
    function tick(ms:number) {
      if (ms - previous >= 32) { draw(ms); previous = ms; }
      if (!still) frame = requestAnimationFrame(tick);
    }
    tick(0);
    const resize = new ResizeObserver(() => draw(previous));
    resize.observe(canvas);
    return () => { cancelAnimationFrame(frame); resize.disconnect(); scene.destroy(); };
  },[still]);
  return <canvas ref={surface} aria-hidden="true" style={{width:"100%",height:"100%",display:"block"}} />;
}

export function Crossing(props:StageProps) {
  const latest = useRef(props);
  latest.current = props;
  const canvas = useRef<HTMLCanvasElement>(null);
  const [failed,fail] = useState(unavailable);
  const update = useRef<() => void>(() => {});
  const {rect,backdrop} = props.scene;
  useLayoutEffect(() => {
    const surface = canvas.current;
    if (failed || !surface) return;
    const {clock,replay,table} = latest.current;
    const driver = new StageDriver(clock,replay,{poses:table.poses,looks:table.looks,pictured:()=>true});
    const director = driver.director;
    director.enters = true;
    let scene:ReturnType<typeof world>;
    try { scene = world(surface,Number(backdrop.match(/moth_(\d)/)?.[1] ?? 1)); }
    catch (error) { console.warn("Using illustrated stage",error); fail(true); return; }
    let active = true, presented = "", renders = 0, previous = -100;
    let facts:StageProbe;
    function draw() {
      const current = latest.current;
      const level = levelOf(current.motion());
      const reduced = level === "off";
      const idle = !current.frozen && !reduced;
      const stamp = driver.time.now();
      const time = idle ? stamp/1000 : 0;
      const { w:width,h:height } = current.scene.rect;
      const unit = 5 / height;
      director.level = reduced ? "light" : level;
      director.prune(stamp);
      scene.size();
      const figures = [...director.rigs.values()].map(rig => {
        if (Number.isNaN(rig.born)) rig.born = stamp;
        const pose = sample(rig,stamp,{now:stamp,reduced,idles:idle,level,scale:width/1440});
        const rise = (pose.body?.rise ?? 0) * rig.height;
        const attack = reduced ? 0 : Math.min(1, Math.abs(rig.lunge.at(stamp))/(rig.height*.62) + (pose.pose === "attack" ? .45 : pose.pose === "play" ? .32 : 0));
        let hit = pose.flash ? 1 : 0, guard = 0;
        for (const effect of director.fx) {
          if (reduced || effect.who !== rig.who || stamp < effect.t0) continue;
          const power = (effect.t1-stamp)/(effect.t1-effect.t0);
          if (effect.kind === "impact") hit = Math.max(hit,power);
          if (effect.kind === "guard") guard = Math.max(guard,power);
        }
        const size = rig.height * .92;
        const left = (pose.x-width/2+director.punchAt(stamp))*unit;
        const up = (height/2-pose.y+rig.height*.53+rise-director.punchDownAt(stamp))*unit;
        const group = scene.place(rig.who,rig.art,left,up,size*unit,time,attack,hit,guard,pose.alpha);
        group.scale.x *= pose.sx;
        group.scale.y *= pose.sy;
        group.rotation.z = -pose.rotation-pose.skew*.45;
        return {id:rig.who,pose:pose.pose,x:pose.x,y:pose.y,skew:pose.skew,rotation:pose.rotation,rise,flash:pose.flash,alpha:pose.alpha,
          box:{x:pose.x-size*.5,y:pose.y-size,w:size,h:size}};
      });
      scene.draw(time);
      facts = {t:stamp,acting:director.lit(),figures,moving:director.moving(stamp),renders:++renders};
      const ids = director.present(stamp);
      if (presented !== ids.join("|")) { presented = ids.join("|"); current.onPresent(ids); }
    }
    update.current = () => {
      const current = latest.current;
      driver.place(current.scene,levelOf(current.motion()) === "off",replay.progress() !== null);
      if (current.frozen && !current.holding?.()) director.snap();
      draw();
    };
    const lost = () => fail(true);
    surface.addEventListener("webglcontextlost",lost);
    replay.setReach((who,target) => director.reachMs(who,target));
    replay.setGoing((who,how,kill) => director.goingMs(who,how,kill));
    replay.setPlaced(() => director.placed(driver.time.now()));
    const unsubscribe = replay.subscribe(cue => { driver.onCue(cue); draw(); });
    update.current();
    latest.current.onApi({ready:async () => {},probe:()=>facts,draw});
    clock.loop(() => {
      if (!active) return false;
      const moving = facts.moving || director.moving(driver.time.now());
      if (moving || (!latest.current.frozen && levelOf(latest.current.motion()) !== "off" && clock.now()-previous >= 32)) {
        draw();
        previous = clock.now();
      }
      return true;
    });
    return () => {
      active = false;
      surface.removeEventListener("webglcontextlost",lost);
      unsubscribe();
      replay.setReach(null);
      replay.setGoing(null);
      replay.setPlaced(null);
      latest.current.onApi(null);
      update.current = () => {};
      scene.destroy();
    };
  },[failed,backdrop]);
  useLayoutEffect(() => { update.current(); },[props.scene,props.scale]);
  if (failed) return <StandardStage {...props} />;
  return <div data-region="stage" aria-hidden="true" style={{position:"absolute",left:rect.x,top:rect.y,width:rect.w,height:rect.h,overflow:"hidden"}}>
    <canvas ref={canvas} data-coast={backdrop} style={{display:"block",width:"100%",height:"100%"}} />
    <div style={{position:"absolute",inset:0,background:"linear-gradient(to top,#071529a0,transparent 12%),radial-gradient(ellipse at center,transparent 57%,#01071666)"}} />
  </div>;
}
