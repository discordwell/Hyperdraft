// The app (SPEC §3.4, §5.4, §6.10, §6.12): fits the design box to the window, routes to the page the game's model says
// (game.ts `Views.route`) or the shell's own title and new-run pages before a run, draws the stage behind the fight
// from `views.stage`, lays the panel, the drawer, the tooltip layer and the live region over the page, routes keys, and
// turns a press during a replay the player did not start into a skip, so it never lands on a new control. It writes
// what the page is on `<body>` (page.ts: the page kind, the panel over it, the pending choice, busy and inert).

import type { ReactNode } from "react";
import { useEffect, useMemo, useRef } from "react";
import type { DesignBox, GameShape, PageKind, Route, ShellState, StageScene, View, Views } from "../game.ts";
import { ATTR } from "../page.ts";
import type { BoxResult } from "../layout/screens.ts";
import { boxFor } from "../layout/screens.ts";
import { useGlide } from "../ui/glide.ts";
import { LiveRegion } from "../ui/LiveRegion.tsx";
import { TipLayer } from "../ui/Tip.tsx";
import { Settings } from "../ui/Settings.tsx";
import { Drawer } from "../ui/Drawer.tsx";
import { FxLayer } from "../stage/fx/FxLayer.tsx";
import { levelOf } from "../stage/level.ts";
import { PresenceContext } from "../ui/presence.ts";
import { useParts, useSnap, useStore } from "./context.tsx";
import type { Snapshot, Store } from "./store.ts";
import { SETTINGS_DRAWER, sendOf } from "./store.ts";
import { useViewport } from "./viewport.ts";
import { BUILD_COMMIT, pageTitle } from "./variant.ts";
import { NewRun } from "./NewRun.tsx";
import { Title } from "./Title.tsx";

/** The design box for the window, laid out in the frame the window changes (viewport.ts; BRIEF 5.13). */
function useBox(): BoxResult {
  const v = useViewport();
  return useMemo(() => boxFor({ w: v.w, h: v.h }), [v.w, v.h]);
}

/** Whether the system asks for reduced motion (read once). */
let reducedBySystem: boolean | null = null;
export function systemReduced(): boolean {
  reducedBySystem ??= globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
  return reducedBySystem;
}

/** The kind of page a route draws (page.ts `PageKind`). */
export function pageKindOf(shell: ShellState, route: Route): PageKind {
  if (shell.screen !== "game") return shell.screen;
  return route.view;
}

/** The route the shell draws now: the game's, once a run is open. */
function routeOf<G extends GameShape>(views: Views<G>, snap: Snapshot<G>): Route {
  return snap.shell.screen === "game" ? views.route(snap.model, snap.shell) : { view: "run" };
}

/** The game's view a route names; an unknown service draws the run layer. */
function viewOf<G extends GameShape>(views: Views<G>, route: Route): View<G> {
  switch (route.view) {
    case "service":
      return views.services[route.service] ?? views.run;
    case "rest":
      return views.rest ?? views.run;
    default:
      return views[route.view];
  }
}

/** The page the shell presents, in the design box. Exported so tests can render it to markup. */
export function Page(props: { readonly box: DesignBox }) {
  const store = useStore();
  const snap = useSnap();
  const { views } = store.game;
  const send = useMemo(() => sendOf(store), [store]);
  const T = views.title;
  const N = views.newRun;
  if (snap.shell.screen === "title") return T === undefined ? <Title /> : <T box={props.box} model={snap.model} send={send} />;
  if (snap.shell.screen === "newRun") return N === undefined ? <NewRun /> : <N box={props.box} model={snap.model} send={send} />;
  const V = viewOf(views, routeOf(views, snap));
  return <V box={props.box} model={snap.model} send={send} />;
}

/** The stage behind the fight, when the game's model stands one (`views.stage`) and the boot handed the stage in. */
function StageLayer(props: { readonly box: DesignBox; readonly scene: StageScene }) {
  const store = useStore();
  const snap = useSnap();
  const { Stage } = useParts();
  // A stage that goes says nothing more of who stands where.
  useEffect(() => () => store.setPresent(null), [store]);
  if (Stage === null) return null;
  const skin = store.skin;
  return (
    <div aria-hidden="true" style={{ position: "absolute", inset: 0, zIndex: "var(--z-stage)" }}>
      <Stage
        scene={props.scene}
        table={store.game.stage}
        art={store.game.art}
        tokens={skin.tokens.stage}
        clock={store.clock}
        replay={store.replayer}
        motion={() => store.getSnapshot().shell.settings.motion}
        labels={snap.shell.settings.labels}
        scale={props.box.scale}
        frozen={store.clock.frozen()}
        holding={() => store.holding}
        onApi={(api) => {
          store.stageApi = api;
        }}
        onPresent={(ids) => store.setPresent(ids)}
      />
    </div>
  );
}

/** The drawer open now: the shell's settings, or the game's by its name. */
function DrawerLayer(props: { readonly box: DesignBox; readonly name: string }) {
  const store = useStore();
  const snap = useSnap();
  const send = useMemo(() => sendOf(store), [store]);
  if (props.name === SETTINGS_DRAWER) return <Settings />;
  const V = store.game.views.drawers[props.name];
  if (V === undefined) return null;
  return (
    <Drawer title={(store.game.words.drawers[props.name] ?? props.name).toUpperCase()} kind={props.name}>
      <V box={props.box} model={snap.model} send={send} />
    </Drawer>
  );
}

/** Writes what the page is on <body> (page.ts ATTR), for the frames runner, the facts walker and the screen checks. */
function useBodyFacts(store: Store<GameShape>, snap: Snapshot<GameShape>, kind: PageKind, over: string | null): void {
  const pending = snap.obs === null ? null : store.game.facts.pending(snap.obs);
  useEffect(() => {
    const b = document.body;
    const set = (name: string, v: string | null) => (v === null ? b.removeAttribute(name) : b.setAttribute(name, v));
    set(ATTR.pageKind, kind);
    set(ATTR.pageOver, over);
    set(ATTR.pending, pending);
    set(ATTR.busy, String(snap.shell.busy));
    set(ATTR.inert, String(snap.shell.inert));
  }, [kind, over, pending, snap.shell.busy, snap.shell.inert]);
}

/**
 * The run's introduction (game.ts `Intro`): its words on one page over the run, pressed anywhere to go on. Its words
 * are story words; its one control moves the game on, as a panel's does.
 */
function IntroPanel(props: { readonly lines: readonly string[]; readonly onGo: () => void }) {
  return (
    <div
      data-region="intro"
      className="col"
      onClick={props.onGo}
      style={{ position: "absolute", inset: 0, alignItems: "center", justifyContent: "center", gap: 18, padding: "0 18%", background: "var(--ground)", color: "var(--paper)" }}
    >
      {props.lines.map((l, i) => (
        <p key={i} data-words="story" style={{ margin: 0, fontSize: "var(--fs-lg)", lineHeight: 1.45, textAlign: "center" }}>
          {l}
        </p>
      ))}
      <button type="button" data-control="intro-continue" data-move-on="intro" onClick={props.onGo}>
        CONTINUE
      </button>
    </div>
  );
}

/** No figure stands in its place yet. */
const NONE: ReadonlySet<string> = new Set();

export function App() {
  const store = useStore();
  const snap = useSnap();
  const { Stage } = useParts();
  const fit = useBox();
  const swallowClick = useRef(false);
  const box = useRef<HTMLDivElement>(null);
  const { views } = store.game;
  const s = snap.shell;
  const route = routeOf(views, snap);
  const kind = pageKindOf(s, route);
  const over = s.screen === "game" ? views.over(snap.model) : null;
  const Over = over?.view;
  const intro = s.screen === "game" && s.intro ? (store.game.words.intro ?? null) : null;
  const motionOn = s.settings.speed !== "instant" && s.settings.motion !== "reduced" && !(s.settings.motion === "system" && systemReduced());
  // A piece a new window size moves by a step glides there (glide.ts; the owner, 2026-12-06, BRIEF 5.13).
  useGlide(box, motionOn);
  // A drawer open is drawn over the page as a panel is: the page under it is not at rest, and its controls are covered.
  useBodyFacts(store, snap, kind, intro !== null ? "intro" : (over?.name ?? (s.drawer === null ? null : `drawer:${s.drawer}`)));

  // The page's title names a variant other than the default and the build's commit (BUILD.md V1).
  const variantName = s.screen === "game" ? (store.currentSession()?.variant() ?? null) : s.variant;
  const variant = store.game.engine.variants.find((v) => v.name === variantName) ?? null;
  useEffect(() => {
    document.title = pageTitle(store.game.words.title, variant, BUILD_COMMIT);
  }, [variant?.name]);

  useEffect(() => {
    const send = sendOf(store);
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.altKey) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const now = store.getSnapshot();
      // The shell's own keys come first: Space skips, Escape cancels, Ctrl+Z undoes.
      if (e.key === " ") {
        if (now.shell.busy) {
          store.skip();
          e.preventDefault();
        }
        return;
      }
      if (e.key === "Escape") {
        store.cancel();
        return;
      }
      // §6.10: during a replay the player did not start, keys only skip.
      if (store.interceptsInput()) return;
      if (e.ctrlKey) {
        if (e.key === "z") {
          store.undo();
          e.preventDefault();
        }
        return;
      }
      if (now.shell.screen !== "game" || now.shell.drawer !== null) return;
      if (views.keys(e, now.model, send)) e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [store]);

  if (!fit.ok)
    return (
      <div data-region="landscape" className="col" style={{ position: "absolute", inset: 0, alignItems: "center", justifyContent: "center", padding: 16 }}>
        Turn the device to landscape, or widen the window.
      </div>
    );
  const f = fit.box;
  const scene = s.screen === "game" && kind === "fight" ? views.stage(snap.model, f) : null;
  const send = sendOf(store);
  // Whose plates and intents are drawn: on a stage that moves, those its figures stand in their places for, none until
  // it says; with no stage, at motion off (every figure there from the first frame) and with no stage part, all.
  const present = scene === null || Stage === null || levelOf(s.settings.motion) === "off" ? null : (store.stagePresent() ?? NONE);
  const layers: ReactNode = (
    <>
      {scene !== null && <StageLayer box={f} scene={scene} />}
      <div style={{ position: "absolute", inset: 0 }}>
        <PresenceContext.Provider value={present}>
          <Page box={f} />
        </PresenceContext.Provider>
      </div>
      {/* Cards flying, numbers and stamps, over the page and under a panel or a drawer. */}
      {s.screen === "game" && (
        <div style={{ position: "absolute", inset: 0, zIndex: "var(--z-flight)", pointerEvents: "none" }}>
          <FxLayer fx={store.fx} glyphs={store.game.glyphs} />
        </div>
      )}
      {Over !== undefined && (
        <div style={{ position: "absolute", inset: 0, zIndex: "var(--z-flight)" }}>
          <Over box={f} model={snap.model} send={send} />
        </div>
      )}
      {intro !== null && (
        <div style={{ position: "absolute", inset: 0, zIndex: "var(--z-flight)" }}>
          <IntroPanel lines={intro.lines} onGo={() => store.closeIntro()} />
        </div>
      )}
      {s.drawer !== null && <DrawerLayer box={f} name={s.drawer} />}
      {/* One tooltip layer over every page. */}
      <TipLayer />
      <LiveRegion lines={s.announce} status={s.status} />
    </>
  );
  return (
    <div
      ref={box}
      data-region="app"
      style={{ position: "absolute", left: f.offset.x, top: f.offset.y, width: f.size.w, height: f.size.h, transform: `scale(${f.scale})`, transformOrigin: "0 0", overflow: "clip" }}
      onPointerDownCapture={(e) => {
        if (!store.interceptsInput()) return;
        e.preventDefault();
        e.stopPropagation();
        swallowClick.current = true;
        store.skip();
      }}
      onClickCapture={(e) => {
        if (!swallowClick.current) return;
        swallowClick.current = false;
        e.preventDefault();
        e.stopPropagation();
      }}
      onContextMenu={(e) => e.preventDefault()}
    >
      {layers}
    </div>
  );
}
