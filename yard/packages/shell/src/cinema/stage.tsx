import { useLayoutEffect, useRef, useState } from "react";
import { type Cinema, unavailable, world } from "./scene.tsx";
import type { StageProps, StageProbe } from "../game.ts";
import { StandardStage } from "../stage/Stage.tsx";
import { StageDriver } from "../stage/driver.ts";
import { levelOf } from "../stage/level.ts";
/** One unit of a figure's model, and how far over its feet the model's middle stands, as shares of its height. */
const UNIT = .92, MIDDLE = .53;
/** How long a shown page waits for graphics the browser took away, and the most one frame of the wait counts, in ms. */
const AWAY_MS = 4000, FRAME_MS = 100;

export function makeStage(style:Cinema) {
  return function CinemaStage(props:StageProps) {
  const latest = useRef(props);
  latest.current = props;
  const canvas = useRef<HTMLCanvasElement>(null);
  const flash = useRef<HTMLDivElement>(null);
  const [failed,fail] = useState(unavailable);
  const update = useRef<() => void>(() => {});
  const {rect,backdrop} = props.scene;
  useLayoutEffect(() => {
    const surface = canvas.current;
    if (failed || !surface) return;
    const {clock,replay,table} = latest.current;
    const driver = new StageDriver(clock,replay,{poses:table.poses,looks:table.looks,pictured:()=>true,
      plays:(who,name)=>scene.plays(who,name),
      drawn:who=>{ const {low,high} = scene.body(who); return {unit:UNIT,foot:MIDDLE+low*UNIT,tall:(high-low)*UNIT}; }});
    const director = driver.director;
    director.enters = true;
    let scene:ReturnType<typeof world>;
    try { scene = world(surface,style,backdrop); }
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
      scene.size(current.scale,current.form ?? "desk");
      // A blow built up to lights the whole stage and pushes it in for a moment.
      let jolt = 0;
      const figures = [...director.rigs.values()].map(rig => {
        if (Number.isNaN(rig.born)) rig.born = stamp;
        const pose = director.sampleOf(rig,stamp,{now:stamp,reduced,idles:idle,level,scale:width/1440});
        const rise = (pose.body?.rise ?? 0) * rig.height;
        // A move of its own is drawn as that move; a figure without it leans into the shell's stand-in for it.
        const move = director.actAt(rig,stamp);
        const act = move && scene.plays(rig.who,move.name) ? move : null;
        const lean = act ? 0 : pose.pose === "attack" ? .45 : pose.pose === "play" ? .32 : 0;
        const attack = reduced ? 0 : Math.min(1, Math.abs(rig.lunge.at(stamp))/(rig.height*.62) + lean);
        let hit = pose.flash ? 1 : 0, guard = 0, force = 0;
        for (const effect of director.fx) {
          if (reduced || effect.who !== rig.who || stamp < effect.t0) continue;
          const power = (effect.t1-stamp)/(effect.t1-effect.t0);
          if (effect.kind === "impact") {
            hit = Math.max(hit,power);
            force = Math.max(force,effect.force ?? 0);
            jolt = Math.max(jolt,(effect.force ?? 0) * power);
          }
          if (effect.kind === "guard") guard = Math.max(guard,power);
        }
        const size = rig.height * UNIT;
        const left = (pose.x-width/2+director.punchAt(stamp))*unit;
        const up = (height/2-pose.y+rig.height*MIDDLE+rise-director.punchDownAt(stamp))*unit;
        const group = scene.place(rig.who,rig.art,left,up,size*unit,time,attack,hit,guard,pose.alpha,rig.dark ? .18 : pose.value,act,director.awayAt(rig,stamp),force);
        group.scale.x *= pose.sx;
        group.scale.y *= pose.sy;
        if (rig.kind === "down") { group.scale.y *= .52; group.position.y -= size * unit * .24; }
        group.rotation.z = -pose.rotation-pose.skew*.45;
        const [across,aloft] = scene.stands(rig.who);
        const x = pose.x+across*size, y = pose.y-aloft*size;
        return {id:rig.who,pose:pose.pose,x,y,skew:pose.skew,rotation:pose.rotation,rise,flash:pose.flash,alpha:pose.alpha,
          box:{x:x-size*.5,y:y-size,w:size,h:size},...(act ? {act:{name:act.name,at:act.at}} : {})};
      });
      if (flash.current) flash.current.style.opacity = String(.62 * jolt * jolt);
      scene.draw(time,jolt);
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
    // A phone takes the page's graphics away while another app is in front, and gives them back as the page returns: three
    // asks for them (its renderer's own `webglcontextlost`) and builds the scene on them again. The painted stage takes
    // over only where they stay away. Regression (the kit, 2026-12-22): one loss put the painted stage in this one's place
    // for the rest of the run, though the browser had given the graphics back within the second.
    let away = -1, seen = clock.now();
    const lost = () => { away = 0; };
    const back = () => { away = -1; draw(); };
    surface.addEventListener("webglcontextlost",lost);
    surface.addEventListener("webglcontextrestored",back);
    replay.setReach((who,target) => director.reachMs(who,target));
    replay.setGoing((who,how,kill) => director.goingMs(who,how,kill));
    replay.setPlaced(() => director.placed(driver.time.now()));
    const unsubscribe = replay.subscribe(cue => { driver.onCue(cue); draw(); });
    update.current();
    latest.current.onApi({ready:async () => {},probe:()=>facts,draw});
    clock.loop(() => {
      if (!active) return false;
      // Frames shown without the graphics, and not the time the page stood behind another app.
      const now = clock.now();
      if (away >= 0 && (away += Math.min(now - seen,FRAME_MS)) > AWAY_MS) { fail(true); return false; }
      seen = now;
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
      surface.removeEventListener("webglcontextrestored",back);
      unsubscribe();
      replay.setReach(null);
      replay.setGoing(null);
      replay.setPlaced(null);
      latest.current.onApi(null);
      update.current = () => {};
      scene.destroy();
    };
  },[failed,backdrop]);
  useLayoutEffect(() => { update.current(); },[props.scene,props.scale,props.form]);
  if (failed) return <StandardStage {...props} />;
  return <div data-region="stage" aria-hidden="true" style={{position:"absolute",left:rect.x,top:rect.y,width:rect.w,height:rect.h,overflow:"hidden"}}>
    <canvas ref={canvas} data-cinema="fight" data-coast={backdrop} style={{display:"block",width:"100%",height:"100%"}} />
    <div ref={flash} style={{position:"absolute",inset:0,opacity:0,background:"radial-gradient(ellipse at 62% 62%,#fff6da,#ffd98a88 45%,transparent 80%)"}} />
    <div style={{position:"absolute",inset:0,background:"linear-gradient(to top,#071529a0,transparent 12%),radial-gradient(ellipse at center,transparent 57%,#01071666)"}} />
  </div>;
}
}
