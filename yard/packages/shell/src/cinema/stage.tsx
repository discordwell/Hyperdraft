import { useLayoutEffect, useRef, useState } from "react";
import type { Vector3 } from "three";
import { stageGaveUp, stageThrew } from "./available.ts";
import { madeAhead } from "./ahead.ts";
import { type Easel, keptEasel } from "./easel.ts";
import { type Cinema, litAt, type Shot as Flown, unavailable, world } from "./scene.tsx";
import type { NextScene, Rect, Shot, StageProps, StageProbe, Theatre, Travelled } from "../game.ts";
import { StandardStage } from "../stage/Stage.tsx";
import { StageDriver } from "../stage/driver.ts";
import type { Rig } from "../stage/director.ts";
import { ease } from "../stage/motion.ts";
import { levelOf } from "../stage/level.ts";
import { graphicsOf } from "../stage/graphics.ts";
import { frameEnd } from "../stage/frame-end.ts";
import { Told } from "../stage/told.ts";
import { FLASH_LIGHT } from "./skin.ts";
import { ATTR } from "../page.ts";
/** One unit of a figure's model, and how far over its feet the model's middle stands, as shares of its height. */
const UNIT = .92, MIDDLE = .53;
/**
 * How many of its own breaths' phases (rig.ts) a figure is ahead of the page's time: two alike beat their wings, blink and
 * sway each in its own time.
 */
const OWN_TIME = 3;
/** How fast what is alive in a quiet scene (`StageScene.quiet`) goes on, and the least between two of its pictures, ms. */
const QUIET = {pace:.5, every:80};
/** How long after a move of its own a figure in a quiet scene still has to come to stand, ms: longer than a model's own way home. */
const SETTLES = 400;
/** Whoever takes a picture of the stage waits so long for what those who stand there are still waiting for (scene.tsx `Cast.comes`), ms: a file that never comes does not hold it for ever. */
const COMES_MS = 25_000;
/** A cut (`StageScene.shot`) goes on coming nearer by this share of it, over so long, ms. */
const NEARS = {by:.06, over:3600};

const same = (a:Shot, b:Shot): boolean => a.part.x === b.part.x && a.part.y === b.part.y && a.part.h === b.part.h && a.who.join() === b.who.join();
/** A cut's part, `k` of its way nearer: about its own middle. */
const nearer = ({x,y,w,h}:Rect, k:number): Rect => { const off = NEARS.by*k; return {x:x+w*off/2,y:y+h*off/2,w:w*(1-off),h:h*(1-off)}; };
/** One on its way behind the row (`Cinema.clears`): how far behind it, how much of its light and size it loses, how far up the ground (in fifths of the picture's height, the same for a low one, whose back would else be lost behind his fellow's), and how fast it goes over to that, ms. */
const BEHIND = {far:1.6, dark:.46, small:.09, up:.36, over:150};
/** One on its way past others to whom it strikes comes nearer than the row: as far down the ground, and as much larger. */
const NEARER = {down:.2, large:.05};
/** How far before the row one that strikes goes, and who stands over one he has struck down: what he holds over them is before them, not behind their knees. */
const BEFORE = 1.6;
/** Whoever goes down where he stood comes to lie further up the ground, behind whoever stands or steps in there: so far up the floor, so far on a thing raised on it or on the floor before one (`narrow`), and one who takes all of the ground himself (`Fall.deep`; both in fifths of the picture's height), and so far behind. All of him is on the ground after this share of his fall. */
const LIES = {up:.22, narrow:.05, far:1.2, lands:.3};
/** Whoever has ended the fight and rolls on is out of the blow in so long, ms, and what lit it with him. */
const ROLLS = 260;
/** Whoever stands further right in the row stands nearer to the one who plays, by this much of the way between them, so that of two who stand close one is all before the other. */
const ROW = .25;
/** How far each line of a crowd (`StageFigure.line`) stands behind the one before it: more than one of them is deep. */
const LINE = 1.4;

/** Which figure the mouse is on, or null. A finger points at none: what it tapped last stays under it for the browser. */
const pointedAt = ():string | null => matchMedia("(hover: hover)").matches ? document.querySelector(`[${ATTR.points}]:hover`)?.getAttribute(ATTR.points) ?? null : null;

/** Draws a scene as it opens: everybody in his place, and nobody has moved yet. */
function opens(on:ReturnType<typeof world>, {scene:{rect,figures,below = 0,mood,scenery},scale,form}:NextScene): void {
  const unit = 5/rect.h;
  on.size(scale,form,rect.h/(rect.h+below),[rect.w,rect.h+below]);
  for (const {id,art,feet,height} of figures) on.place(id,art,(feet.x-rect.w/2)*unit,(rect.h/2-feet.y+height*MIDDLE)*unit,height*UNIT*unit,0,0,0,0,1);
  on.draw(0,0,[0,0],mood,scenery);
}

export function makeStage(style:Cinema): Theatre {
  const easels = keptEasel(style);
  const next = madeAhead(easels,(on,backdrop) => world(on,style,backdrop),opens);
  return Object.assign(CinemaStage,{ahead:(coming:NextScene | null) => unavailable() ? Promise.resolve() : next.ahead(coming)});
  function CinemaStage(props:StageProps) {
  const latest = useRef(props);
  latest.current = props;
  const whole = useRef<HTMLDivElement>(null);
  const flash = useRef<HTMLDivElement>(null);
  const [failed,fail] = useState(unavailable);
  const update = useRef<() => void>(() => {});
  // Who was alive in the quiet picture it drew last (`StageScene.quiet`): with the next one in another place, they stand there.
  const alive = useRef<readonly string[]>([]);
  const {rect,backdrop} = props.scene;
  useLayoutEffect(() => {
    const frame = whole.current;
    if (failed || !frame) return;
    const {clock,replay,table} = latest.current;
    const driver = new StageDriver(clock,replay,{poses:table.poses,looks:table.looks,pictured:()=>true,
      plays:(who,name)=>scene.plays(who,name),
      gait:who=>{ const rig = director.rigs.get(who); return rig === undefined ? null : scene.gait(who,rig.art); },
      falls:(who,back)=>scene.falls(who,back),
      stays:who=>scene.stays(who),
      lain:who=>{ const rig = director.rigs.get(who), lain = rig === undefined ? null : scene.lain(who); return lain === null ? null : [lain[0]*UNIT*rig!.height,lain[1]*UNIT*rig!.height]; },
      rises:who=>scene.rises(who),
      strikes:who=>scene.strikes(who),
      manned:who=>scene.manned(who),
      apart:who=>scene.apart(who)*(director.rigs.get(who)?.height??0),
      answers:who=>scene.answers(who),
      watches:who=>scene.watches(who),
      front:(who,pose,using=null,by=null,to)=>{ const rig = director.rigs.get(who), reach = rig !== undefined && pose.startsWith("attack") ? scene.reach(who,rig.art,using,by,to) : null; return rig === undefined || reach === null ? null : reach*UNIT*rig.height; },
      drawn:who=>{ const {low,high} = scene.body(who); return {unit:UNIT,foot:MIDDLE+low*UNIT,tall:(high-low)*UNIT}; },
      renamed:(was,who)=>scene.rename(was,who)});
    const director = driver.director;
    director.enters = true;
    // As on the painted stage (stage/app.ts): one that stands on more pages than the fight goes on from one to the next.
    // Regression (filmed, 2026-12-24): no dark is drawn here, and yet whoever stands elsewhere on the next page was set down
    // there a moment after it had turned, for all to see.
    director.dips = (table.pages ?? []).length === 0;
    director.there = alive.current;
    driver.stands = latest.current.stands?.() === true;
    let scene:ReturnType<typeof world>, on:Easel;
    try {
      const made = next.take(backdrop);
      on = made?.on ?? easels.take();
      Object.assign(on.canvas.dataset,{cinema:"fight",coast:backdrop});
      // For the check of the picture's size (gfx/resize.ts): the most a game asks for under this place's lamp.
      const {widest} = litAt(style,backdrop) ?? {};
      if (widest === undefined) delete on.canvas.dataset["widest"]; else on.canvas.dataset["widest"] = String(widest);
      frame.prepend(on.canvas);
      scene = made?.scene ?? world(on,style,backdrop);
    } catch (error) { stageThrew(error); fail(true); stageGaveUp(); return; }
    const told = new Told(clock,ids => latest.current.onPresent(ids));
    let active = true, renders = 0, previous = -100;
    // How far each is out of the row, -1 all of the way behind it to 1 all of the way before it, and when that was so.
    const lanes = new Map<string,{part:number;at:number}>();
    function laneOf(rig:Rig,stamp:number) {
      const was = lanes.get(rig.who) ?? {part:0,at:stamp};
      const step = Math.max(0,stamp-was.at)/BEHIND.over, to = director.lane(rig,stamp,BEHIND.over);
      const part = was.part+Math.max(-step,Math.min(step,to-was.part));
      lanes.set(rig.who,{part,at:stamp});
      return part;
    }
    // Where each shot under way left its gun, kept from the frame it did.
    const left = new WeakMap<object,readonly [number,number]>();
    function shotsAt(stamp:number):Flown[] {
      return director.fx.flatMap(fx => {
        if ((fx.kind !== "shot" && fx.kind !== "sent") || stamp < fx.t0 || stamp >= fx.t1) return [];
        const from = left.get(fx) ?? (fx.kind === "sent" ? scene.handOf(fx.who) : scene.mouthOf(fx.who)), rig = director.rigs.get(fx.who);
        if (from === null || rig === undefined) return [];
        left.set(fx,from);
        const under = director.rigs.get(fx.to ?? fx.who) ?? rig, ground = (r:Rig):number => (latest.current.scene.rect.h/2-director.standsOn(r))*5/latest.current.scene.rect.h;
        return [{...(fx.kind === "sent" ? {sent:{what:fx.what,...(fx.falls === undefined ? {} : {falls:fx.falls}),ground:[ground(rig),ground(under)] as const}} : {}),art:rig.art,tall:(fx.kind === "sent" ? under : rig).height*5/latest.current.scene.rect.h,from,to:fx.to === null ? null : scene.chestOf(fx.to),ms:stamp-fx.t0,flight:fx.lands-fx.t0,lasts:fx.t1-fx.t0}];
      });
    }
    // Where each blow under way landed: what struck ends there on the first frame of it, and its light stays there.
    const landed = new WeakMap<object,Vector3|null>();
    function landedAt({who,took}:Rig):Vector3|null {
      if (took === null || took.by === null) return null;
      let at = landed.get(took);
      // What was sent over is on whom it was sent to, however near to that one its sender's own blow ends; and with motion off everybody strikes from where he stands.
      if (at === undefined) landed.set(took,at = director.reduced || director.fx.some(fx => fx.kind === "sent" && fx.who === took.by && fx.to === who) ? null : scene.metAt(took.by,who));
      return at;
    }
    /** Whether better stands ready for one by now (scene.tsx `Cast.stale`) and he is between two movements of his own, or `starts` one now. */
    const due = (rig:Rig, stamp:number, starts = false) => scene.stale(rig.who) && director.between(rig,stamp,starts);
    /** Whoever is due stands in that from here. */
    function renew(stamp:number, starts:readonly string[] = []) {
      for (const rig of director.rigs.values()) if (due(rig,stamp,starts.includes(rig.who))) {
        scene.renew(rig.who);
        director.renewed(rig,stamp);
      }
    }
    // When the scene fell quiet, in stage time: what holds still in it stands as it was then.
    let since:number | null = null;
    // When each figure stands still in it: as it fell, or once the move of its own it was in is played out and it is home.
    const stands = new Map<string,number>();
    let facts:StageProbe;
    let travelled:Travelled | null = null;
    // The cut the picture stands in, when it was made, and what of the stage it came nearer to before (`travelled`).
    let cut:{ readonly shot:Shot; readonly t0:number; readonly from:Rect|undefined } | null = null;
    // When the last picture was drawn, for what turns to the lens.
    let turned = 0;
    const nearing = () => cut !== null && driver.time.now()-cut.t0 < (cut.shot.over ?? NEARS.over);
    /** How far the picture has come by `stamp` on its way to a part of it (`Shot.over`), and how far that part has come nearer since. */
    const came = ({shot,t0}:NonNullable<typeof cut>, stamp:number, still:boolean) => {
      const ms = stamp-t0, over = still ? 0 : shot.over ?? 0;
      return {on:over === 0 ? 1 : ease.inOut(Math.min(1,ms/over)),near:still || shot.over !== undefined ? 0 : Math.min(1,ms/NEARS.over)};
    };
    /** The part of the stage a cut shows at `stamp`: where one on its way to another part sets out from. */
    const showsAt = (now:NonNullable<typeof cut>, stamp:number, whole:Rect, still:boolean):Rect => {
      const {on,near} = came(now,stamp,still), to = nearer(now.shot.part,near), was = now.from ?? whole, way = (a:number, b:number) => a+(b-a)*on;
      return {x:way(was.x,to.x),y:way(was.y,to.y),w:way(was.w,to.w),h:way(was.h,to.h)};
    };
    /** What goes along with a picture as it is drawn (game.ts `StageApi.drawn`). */
    const after = new Set<(on:number) => void>();
    function draw() {
      end.drew();
      const current = latest.current;
      const level = levelOf(current.motion());
      const reduced = level === "off";
      const idle = !current.frozen && !reduced;
      const stamp = driver.time.now();
      renew(stamp);
      const {quiet} = current.scene;
      alive.current = quiet?.alive ?? [];
      since = quiet === undefined ? null : since ?? stamp;
      if (since === null) stands.clear();
      const held = since ?? stamp, slow = held + (stamp-held)*QUIET.pace;
      const time = idle ? held/1000 : 0;
      const { w:width,h:height } = current.scene.rect;
      const unit = 5 / height;
      const shot = current.scene.shot ?? null;
      if (shot === null) cut = null;
      director.level = reduced ? "light" : level;
      director.prune(stamp);
      const below = current.scene.below ?? 0;
      if (shot !== null && (cut === null || !same(cut.shot,shot))) cut = {shot,t0:renders === 0 ? stamp-(shot.over ?? 0) : stamp,from:travelled !== null ? {x:travelled.x,y:0,w:width/travelled.nearer,h:(height+below)/travelled.nearer} : cut !== null && shot.over !== undefined ? showsAt(cut,stamp,{x:0,y:0,w:width,h:height+below},reduced) : undefined};
      scene.size(current.scale,current.form ?? "desk",height/(height+below));
      const way = cut === null ? null : came(cut,stamp,reduced);
      scene.look(cut === null || way === null ? null : nearer(cut.shot.part,way.near),width,height,way?.on,below,cut?.shot.stands ? 0 : undefined,cut?.from);
      // A blow built up to pushes the whole stage in for a moment, and lights it (director.ts `glowAt`).
      let jolt = 0;
      // The one the mouse is on looks into the lens (page.ts `ATTR.points`), and none while a step plays or a cut stands.
      const pointed = idle && shot === null && quiet === undefined && replay.progress() === null ? pointedAt() : null;
      const passed = Math.min(100,Math.max(0,stamp-turned));
      turned = stamp;
      const figures = [...director.rigs.values()].map(rig => {
        if (Number.isNaN(rig.born)) rig.born = stamp;
        if (since !== null) stands.set(rig.who,Math.max(stands.get(rig.who) ?? since,director.playedOut(rig,stamp)+SETTLES));
        const now = quiet?.end?.includes(rig.who) ? stamp : quiet?.alive.includes(rig.who) ? slow : Math.min(stamp,stands.get(rig.who) ?? stamp);
        const pose = director.sampleOf(rig,stamp,{now,reduced,idles:idle,level,scale:width/1440});
        // One who has rolled to a stop after the last blow stands still on the ground; and one that breathes by itself does so with its feet on it.
        const rise = rig.rolls === null && !scene.planted(rig.who) ? (pose.body?.rise ?? 0) * rig.height : 0;
        // A move of its own is drawn as that move; a figure without it leans into the shell's stand-in for it. One that
        // comes in by such a move (game.ts `OwnMove`) is built as it is first placed, already in it.
        const move = director.actAt(rig,stamp);
        const act = move && (scene.plays(rig.who,move.name) || !scene.built(rig.who)) ? move : null;
        const lean = act ? 0 : pose.pose === "attack" ? .45 : pose.pose === "play" ? .32 : 0;
        const attack = reduced ? 0 : Math.min(1, Math.abs(rig.lunge.at(stamp))/(rig.height*.62) + lean) * (rig.rolls === null ? 1 : Math.min(1,Math.max(0,1-(stamp-rig.rolls)/ROLLS)));
        // The blow it took last, held on it whole as long as the blow is.
        const blow = director.bentAt(rig,stamp);
        const force = blow.light > 0 ? rig.took?.force ?? 0 : 0;
        // Block that stopped it whole answers with its own ring, and with none of the blow's light.
        const braced = blow.bend > 0 && blow.light === 0;
        const hit = Math.max(pose.flash && !braced ? 1 : 0,blow.light);
        jolt = Math.max(jolt,force * blow.light);
        let guard = 0;
        for (const effect of director.fx) {
          if (reduced || effect.who !== rig.who || stamp < effect.t0) continue;
          const power = (effect.t1-stamp)/(effect.t1-effect.t0);
          if (effect.kind === "jolt") jolt = Math.max(jolt,effect.force * power);
          if (effect.kind === "guard") guard = Math.max(guard,power);
        }
        const size = rig.height * UNIT;
        const left = (pose.x-width/2+director.punchAt(stamp))*unit;
        // It is drawn about its middle, and stretches and is squashed from its feet. Regression (filmed, 2026-12-24): one that settled its weight or landed left the floor with its feet; and men who ran into a cage lower than they are, still on their way to that size, waded there to the knees.
        const up = (height/2-pose.y+rig.height*MIDDLE*pose.sy+rise-director.punchDownAt(stamp))*unit;
        scene.lens(rig.who,rig.who === pointed && act === null,passed);
        // One who goes down lies further up the ground he stood on, all of him over it.
        const lies = director.liesOn(rig,stamp), further = lies === null ? 0 : (lies.narrow || scene.deep(rig.who) ? LIES.narrow : LIES.up)*lies.down;
        const lane = style.clears ? laneOf(rig,stamp) : 0, past = ease.inOut(Math.max(0,-lane)), before = ease.inOut(Math.max(0,lane));
        const does = director.toldOf(rig,stamp);
        const group = scene.place(rig.who,rig.art,left,up,size*unit,idle ? (now+rig.seed.phase*OWN_TIME)/1000 : 0,attack,hit,guard,shot === null || (shot.over ?? 0) > 0 || shot.who.includes(rig.who) ? pose.alpha : 0,(rig.dark ? .18 : pose.value)*(1-BEHIND.dark*past),act,director.awayAt(rig,stamp),force,does,blow.bend,director.heads(rig,stamp));
        if (style.clears) {
          group.position.z = past > 0 ? -BEHIND.far : BEFORE*Math.max(does?.over ?? 0,rig.rolls === null ? Math.min(1,group.position.z*4) : 1) + ROW*Math.max(0,rig.slot.final()-width/2)*unit - LIES.far*(lies?.down ?? 0) - LINE*rig.line;
          group.position.y += BEHIND.up*past-NEARER.down*before;
          group.scale.multiplyScalar(1-BEHIND.small*past+NEARER.large*before);
        }
        scene.lifted(rig.who,Math.max(0,pose.ground-pose.y)*unit);
        group.scale.x *= pose.sx;
        group.scale.y *= pose.sy;
        group.rotation.z = -pose.rotation-pose.skew*.45;
        // The model turns about its middle; one that went over turns about its feet.
        if (pose.low) {
          const middle = rig.height*MIDDLE*unit;
          group.position.x += Math.sin(pose.rotation)*middle;
          group.position.y -= (1-Math.cos(pose.rotation))*middle;
        }
        if (lies !== null) {
          group.position.y += further;
          scene.lies(rig.who,(height/2-lies.y-director.punchDownAt(stamp))*unit+further,Math.min(1,lies.down/LIES.lands),lies.down === 1);
        }
        const [across,aloft] = scene.stands(rig.who);
        const x = pose.x+across*size, y = pose.y-aloft*size;
        return {id:rig.who,pose:pose.pose,x,y,place:pose.x,skew:pose.skew,rotation:pose.rotation,rise,flash:pose.flash,alpha:pose.alpha,
          box:{x:x-size*.5,y:y-size,w:size,h:size},...(act ? {act:{name:act.name,at:act.at}} : {})};
      });
      for (const rig of director.rigs.values()) scene.lightAt(rig.who,director.bentAt(rig,stamp).light > 0 ? landedAt(rig) : null);
      if (flash.current) flash.current.style.opacity = String(.62 * director.glowAt(stamp) ** 2);
      scene.shots?.draw(reduced ? [] : shotsAt(stamp));
      const [right,down] = director.quakeAt(stamp);
      // It comes nearer as one with what lies on it, and grows over what the page had under it. A cut goes on from there (`cut.from`), so
      // under one it lies on the stage no more, though the step that brought it nearer plays on for a while.
      const gone = shot === null ? director.travelledAt(stamp) : null;
      travelled = gone && {...gone,from:{x:current.scene.rect.x,y:current.scene.rect.y}};
      if (whole.current) whole.current.style.transform = gone ? `scale(${gone.nearer})` : "";
      scene.draw(time,jolt,[right/width,down/height],current.scene.mood,current.scene.scenery,(gone?.x ?? 0)*unit);
      facts = {t:stamp,acting:director.lit(),figures,moving:director.moving(stamp),renders:++renders};
      told.carry(director.away(stamp,who => { const f = figures.find(x => x.id === who); return f === undefined ? 0 : f.x-f.place; }),latest.current.onAway);
      told.tell(director.present(stamp));
      for (const does of after) does(way?.on ?? 1);
    }
    update.current = () => {
      const current = latest.current;
      director.travels = current.scene.travels ?? null;
      director.ground = current.scene.ground ?? null;
      // Nobody comes into a scene it begins on quiet, or in a fight long under way; one that falls quiet later plays out what was under way.
      driver.place(current.scene,levelOf(current.motion()) === "off",replay.progress() !== null || replay.lingers?.() === true,current.under,current.clears,current.jump ?? null);
      if (current.frozen && !current.holding?.()) director.snap();
      draw();
    };
    // Outside React's own calls a throw reaches no boundary: the painted stage takes this one's place from here.
    const drawn = () => {
      if (!active) return;
      try { draw(); }
      catch (error) { active = false; stageThrew(error); fail(true); stageGaveUp(); }
    };
    const end = frameEnd(drawn);
    // The painted stage takes over only where the graphics the browser took stay away. Regression (the kit, 2026-12-22):
    // one loss put the painted stage in this one's place for the rest of the run, though the browser had given the
    // graphics back within the second.
    const graphics = graphicsOf(on.canvas,clock,drawn);
    replay.setReach((who,target) => director.reachMs(who,target));
    replay.setGoing((who,how,kill) => director.goingMs(who,how,kill));
    replay.setPlaced(() => {
      const stamp = driver.time.now();
      return director.placed(stamp) && (levelOf(latest.current.motion()) === "off" || told.shown(director.present(stamp)));
    });
    const unsubscribe = replay.subscribe(cue => {
      // Before it is laid out: how far a blow goes and how long a way takes is reckoned by who stands there.
      renew(driver.time.now(),cue.beats.flatMap(beat => beat.beat === "pose" || beat.beat === "attack" ? [beat.who] : []));
      driver.onCue(cue);
      end.ask();
    });
    update.current();
    latest.current.onApi({ready:async () => { await Promise.race([Promise.all(scene.coming()),new Promise(on => setTimeout(on,COMES_MS))]); draw(); },probe:()=>{ end.settle(); return facts; },draw,travelled:()=>travelled,drawn:(does)=>{ after.add(does); return () => { after.delete(does); }; },endOf:(who)=>{ const at = scene.endOf(who), {w,h} = latest.current.scene.rect; return at && {x:w/2+at[0]*h/5,y:h/2-at[1]*h/5}; },drawnAt:(who)=>{ const f = facts.figures.find((x)=>x.id===who); const comes = director.comes(who); return f?.box ? {x:f.x,y:f.y,w:f.box.w,strays:director.strays(who,driver.time.now()),thrown:director.thrown(who),...(comes === null ? {} : {comes})} : null; }});
    clock.loop(() => {
      if (!active) return false;
      if (graphics.gone()) { fail(true); return false; }
      const stamp = driver.time.now();
      // A stage where nothing moves (motion off, a still scene) is drawn again for whoever's file is here by now.
      const moving = facts.moving || director.moving(stamp) || nearing() || [...director.rigs.values()].some(rig => due(rig,stamp));
      const {quiet} = latest.current.scene;
      const full = quiet === undefined || (quiet.end?.length ?? 0) > 0 || [...stands.values()].some(at => stamp < at), lives = full || quiet.alive.length > 0;
      if (moving || (lives && !latest.current.frozen && levelOf(latest.current.motion()) !== "off" && clock.now()-previous >= (full ? 32 : QUIET.every))) {
        end.ask();
        previous = clock.now();
      }
      return active;
    });
    return () => {
      active = false;
      graphics.stop();
      unsubscribe();
      replay.setReach(null);
      replay.setGoing(null);
      replay.setPlaced(null);
      latest.current.onApi(null);
      told.carry(new Map(),latest.current.onAway);
      update.current = () => {};
      scene.destroy();
      easels.back(on,latest.current.form === "phone",scene.own());
    };
  },[failed,backdrop]);
  useLayoutEffect(() => { update.current(); },[props.scene,props.scale,props.form,props.under,props.clears,props.jump]);
  if (failed) return <StandardStage {...props} />;
  return <div ref={whole} data-region="stage" aria-hidden="true" style={{position:"absolute",left:rect.x,top:rect.y,width:rect.w,height:rect.h+(props.scene.below ?? 0),overflow:"hidden",transformOrigin:"0 0"}}>
    <div ref={flash} style={{position:"absolute",inset:0,opacity:0,background:FLASH_LIGHT}} />
    <div style={{position:"absolute",inset:0,background:style.dusk ?? "linear-gradient(to top,#071529a0,transparent 12%),radial-gradient(ellipse at center,transparent 57%,#01071666)"}} />
  </div>;
}
}
