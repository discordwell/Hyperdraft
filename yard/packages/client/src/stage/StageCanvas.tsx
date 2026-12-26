// The stage (SPEC §5.9): a Pixi canvas behind the whole encounter screen (the
// maintainer's ruling, 2026-12-03: the background is shown whole, behind the
// whole screen), fed the scene on every render and the timeline's cues as they
// land. Pixi runs only on the encounter screen; without WebGL the DOM fallback
// draws.

import { hitOf } from "../encounter/intent.ts";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CardFaceView, CardId, EnemyId } from "@yard/core";
import { needsTarget } from "@yard/core";
import type { Store } from "../shared/app/store.ts";
import { useStore } from "../shared/app/context.tsx";
import { STAGE } from "../shared/app/parts.ts";
import { useLater } from "../shared/app/later.tsx";
import { isReady } from "../shared/assets/ready.ts";
import { resolveAsset } from "../shared/assets/resolve.ts";
import { tinyOf } from "../shared/assets/tiny.ts";
import { SoftPlace } from "./SoftPlace.tsx";
import type { Form, Rect } from "../shared/layout/screens.ts";
import type { AugiePose } from "../shared/theme/poses.ts";
import { THING_OF, playPose } from "../shared/theme/poses.ts";
import type { StageApp } from "./app.ts";
import type { DirectorEnv } from "./director.ts";
import { StageFallback } from "./fallback.tsx";
import { stageFit } from "./fit.ts";
import { faceOf } from "../shared/app/face.ts";
import { gestureOf } from "./gestures.ts";
import { stageReach, stageStands, wayIn } from "./reach.ts";
import { stageResolution } from "./resolution.ts";
import { motionLevel } from "./level.ts";
import type { StageScene } from "./scene.ts";
import { unmade } from "./unmade.ts";

/** What the director reads from the game: the poses of §8.2 and whether an act is an attack. */
export function stageEnv(store: Store): Omit<DirectorEnv, "hasArt"> {
  return {
    playPose(card): AugiePose {
      const face = faceOf(store, card);
      const def = face === null ? undefined : store.game.content.cards[face.card as CardId];
      if (def === undefined) return "book";
      const aimed = def.type !== "junk" && needsTarget(face?.upgraded === true ? def.upgraded : def.base);
      return playPose(def, aimed);
    },
    playTarget(card): number | null {
      return store.replayTarget(card);
    },
    guards(card): boolean {
      const face = faceOf(store, card);
      const def = face === null ? undefined : store.game.content.cards[face.card as CardId];
      if (def === undefined || def.type === "attack" || def.type === "junk") return false;
      // A Block card: Block is the first thing it does, or the first thing either way of a Paired choice (Duck, Bolt Hole).
      const first = (face?.upgraded === true ? def.upgraded : def.base).effect[0];
      return first !== undefined && (first.op === "block" || (first.op === "if" && [...first.then, ...first.else].some((op) => op.op === "block")));
    },
    gesture(card) {
      const def = store.game.content.cards[(faceOf(store, card)?.card ?? "") as CardId];
      return def === undefined ? null : gestureOf(def);
    },
    strikesWith(card) {
      return THING_OF[faceOf(store, card)?.card ?? ""] ?? null;
    },
    attackOf(uid) {
      const intent = store.getSnapshot().intents.get(`e${uid}`);
      if (intent === undefined || intent === null) return null;
      const hit = hitOf(intent);
      if (hit === null || intent.hesitate || intent.nothing !== null) return null;
      // How the hit is done (core's `how`), so a gunman stays at its slot and a bottle flies (notes/motion-design.md 4.6).
      const how = intent.parts.find((p) => p.part === "hit")?.how ?? null;
      return { how, hits: hit.hits };
    },
    howOf(uid) {
      // Every action that hits has its `how` and no other does (content lint): one kind of `how` is how the kind hits.
      const id = store.getSnapshot().knownEnemies.get(uid)?.enemy;
      const def = id === undefined ? undefined : store.game.content.enemies[id as EnemyId];
      const hows = new Set((def?.pattern.actions ?? []).flatMap((a) => (a.how === undefined ? [] : [a.how])));
      return hows.size === 1 ? [...hows][0]! : null;
    },
  };
}

/**
 * Under the test hooks, `window.__yardStage`: `probe()` reads what the stage shows (stage/app.ts StageProbe), `ready()`
 * waits for its images and the frame after them, `draw()` renders one frame now.
 */
const hooks = globalThis as { __yardStage?: { readonly session: number; readonly probe: () => unknown; readonly ready: () => Promise<void>; readonly draw: () => void; readonly covers: (points: readonly { readonly x: number; readonly y: number }[]) => Record<string, readonly boolean[]> } };

/** Whether the page runs with the test hooks (SPEC §14.2: `?hooks=1`), or with the stage's alone (`?hooks=stage`, gfx/line.ts). */
function hooked(): boolean {
  return typeof location !== "undefined" && ["1", "stage"].includes(new URLSearchParams(location.search).get("hooks") ?? "");
}

/** Whether the system asks for reduced motion (the setting's "system" follows it). */
function systemReduced(): boolean {
  return typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** A frozen page (`?hooks=1&frozen=1`, main.tsx): the stage holds its idles and the rain at rest. */
function frozenPage(): boolean {
  return hooked() && new URLSearchParams(location.search).has("frozen");
}

/** `form`: the design box's form; the phone's caps the buffer lower (resolution.ts). */
export function StageCanvas(props: { readonly rect: Rect; readonly scale: number; readonly form?: Form | undefined; readonly scene: StageScene }) {
  const store = useStore();
  const canvas = useRef<HTMLCanvasElement>(null);
  const street = useRef<HTMLCanvasElement>(null);
  const app = useRef<StageApp | null>(null);
  const [failed, setFailed] = useState(() => typeof location === "undefined" || new URLSearchParams(location.search).has("nowebgl"));
  // Capped (resolution.ts): the art holds no more, and a bigger buffer made a drag of a big window slow.
  const resolution = stageResolution(globalThis.devicePixelRatio || 1, props.scale, props.form ?? "desk");
  // The newest size and scene, for a stage that finishes starting after them.
  const latest = useRef({ x: props.rect.x, y: props.rect.y, w: props.rect.w, h: props.rect.h, resolution, scene: props.scene, form: props.form ?? "desk" });
  latest.current = { x: props.rect.x, y: props.rect.y, w: props.rect.w, h: props.rect.h, resolution, scene: props.scene, form: props.form ?? "desk" };

  // Where the stage's code has not come yet, the painting stands under the canvas first, and the code is asked for after
  // it: together they halve the line between them. A painting that is here already stands from the first frame until the stage
  // is made (filmed 2026-12-25: a fight waited for whole, app/hold.ts, came as a blur for two seconds more).
  const [painted] = useState(() => {
    const { plateKey, act } = props.scene, url = resolveAsset(plateKey, act)?.url ?? null;
    return tinyOf(plateKey, act) !== null && (STAGE.got() === null || (url !== null && isReady(url)));
  });
  const [here, setHere] = useState(false);
  const stage = useLater(STAGE, !failed && (here || !painted));

  useEffect(() => {
    if (failed || stage === null || canvas.current === null) return;
    const surface = street.current;
    const lost = () => setFailed(true);
    surface?.addEventListener("webglcontextlost", lost);
    // The session this stage draws (the canvas is keyed by it): the hooks wait for the stage of the session loaded.
    const session = store.getSnapshot().session;
    let cancelled = false;
    let unsubscribe = () => {};
    void stage.StageApp.create(canvas.current, { width: props.rect.w, height: props.rect.h, resolution }, { street: street.current, form: () => latest.current.form, clock: store.clock, timeline: store.timeline, env: stageEnv(store), onRowFit: (k) => stageFit(store).set(k), frozen: frozenPage(), level: () => motionLevel(store.getSnapshot().settings.motion, systemReduced()) }).then((a) => {
      if (cancelled) {
        a?.destroy();
        return;
      }
      if (a === null) {
        setFailed(true);
        return;
      }
      app.current = a;
      // How long each enemy steps out to strike and Augie dashes to his, so the store times an act and a play by them,
      // and where his hand is (stage/reach.ts).
      const onPage = <P extends { readonly x: number; readonly y: number }>(p: P | null): P | null => (p === null ? null : { ...p, x: latest.current.x + p.x, y: latest.current.y + p.y });
      stageReach(store).set({ step: (uid, on) => a.stepOut(uid, on), dash: (uid, after) => a.dash(uid, after), hand: () => onPage(a.hand()), chest: (who) => onPage(a.chest(who)), wall: (who, top, foot) => a.wall(who, top, foot, latest.current), hip: () => onPage(a.hip()), face: () => onPage(a.face()), struck: (who) => onPage(a.struck(who)), walks: () => a.walks(), strolls: () => a.strolls(), leaves: () => a.leaves(), foot: (who) => a.foot(who), enters: (uid) => a.enters(uid) });
      if (hooked()) hooks.__yardStage = { session, probe: () => a.probe(), ready: () => a.ready(), draw: () => a.draw1(), covers: (pts) => a.covers(pts) };
      const l = latest.current;
      a.layout(l.w, l.h, l.resolution, l.scene);
      const stops = [store.timeline.subscribe((d) => a.onCue(d)), store.timeline.onDrop(() => a.anew()), store.timeline.onBack(() => a.stepsBack())];
      unsubscribe = () => stops.forEach((stop) => stop());
      void a.ready().then(() => {
        if (cancelled) return;
        stageStands(store).set(true);
        if (wayIn(store).get() === "outside") wayIn(store).set("comes");
      });
    }).catch((e: unknown) => {
      // Built and then unable to stand its first scene: the plain picture is better than an empty canvas.
      unmade("stage for the fight", e);
      if (!cancelled) setFailed(true);
    });
    return () => {
      cancelled = true;
      surface?.removeEventListener("webglcontextlost", lost);
      unsubscribe();
      app.current?.destroy();
      app.current = null;
      stageFit(store).set(1);
      stageReach(store).set(null);
      stageStands(store).set(false);
      if (hooked() && hooks.__yardStage?.session === session) delete hooks.__yardStage;
    };
    // The app lives as long as the encounter screen; size changes go through layout below.
  }, [failed, stage]);

  // Before the browser paints, in the commit that laid the DOM out (the owner, 2026-12-06, BRIEF 5.13: resizing "just
  // kind of awkwardly pops in"): a passive effect ran after paint, so the old picture showed stretched over the new
  // box, then the figures walked to their new places. A new size is drawn here at once (StageApp.layout).
  useLayoutEffect(() => {
    app.current?.layout(props.rect.w, props.rect.h, resolution, props.scene);
  }, [props.rect.w, props.rect.h, resolution, props.scene]);

  return (
    <div data-region="backdrop" aria-hidden="true" style={{ position: "absolute", left: props.rect.x, top: props.rect.y, width: props.rect.w, height: props.rect.h, overflow: "hidden" }}>
      {failed ? <StageFallback scene={props.scene} /> : <>
        <SoftPlace place={props.scene} painted={painted} onHere={() => setHere(true)} />
        {/* Never seen itself: the stage takes its picture up each frame (app.ts `castFrom`). */}
        <canvas data-cinema="fight" ref={street} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", visibility: "hidden" }} />
        <canvas ref={canvas} style={{ position: "relative", width: props.rect.w, height: props.rect.h, display: "block" }} />
      </>}
    </div>
  );
}
