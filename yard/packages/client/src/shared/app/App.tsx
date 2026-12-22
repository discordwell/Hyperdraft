// The app shell (SPEC §3.4, §5.4, §6.10, §6.12): picks the screen the timeline
// presents, fits the design box to the window, routes keys, and turns a press
// during a replay the player did not start into a skip, so it never lands on a
// new control.

import { useEffect, useLayoutEffect, useMemo, useRef, useSyncExternalStore } from "react";
import type { Snapshot } from "./store.ts";
import { useSnap, useStore } from "./context.tsx";
import type { Ask, Frame, FormResult } from "../layout/screens.ts";
import { CLIENT_FORMS, frameOf } from "../layout/screens.ts";
import { FrameContext } from "../layout/phone.ts";
import { BoxContext } from "../../../../shell/src/app/box.ts";
import { useViewport } from "./viewport.ts";
import { inputKind, kindOfPointer } from "./input.ts";
import { swallowReleaseClick } from "../ui/click.ts";
import { TIP_PRESS_MS, TIP_SLOP, tips } from "../ui/Tip.tsx";
import { useGlide } from "../ui/glide.ts";
import { arrangerOf } from "../../encounter/scry.ts";
import { setSpotAct } from "../theme/css.ts";
import { plainLine } from "../ui/flags.ts";
import { LiveRegion } from "../ui/LiveRegion.tsx";
import { TipLayer } from "../ui/TipLayer.tsx";
import { EncounterScreen } from "../../encounter/EncounterScreen.tsx";
import { encounterKey, undoes } from "../../encounter/keys.ts";
import { Hub } from "../../run/hub/Hub.tsx";
import { Prologue } from "../../run/hub/Prologue.tsx";
import { Margin } from "../../run/hub/Margin.tsx";
import { Close } from "../../run/hub/Close.tsx";
import { Drawers } from "../../run/drawers/Drawers.tsx";
import { Fence } from "../../run/Fence.tsx";
import { ActCard, PanelCard } from "../../run/ActCard.tsx";
import { ActBeat, CutscenePlayer, HealBeat } from "../../run/Seam.tsx";
import { NewRun } from "../../run/NewRun.tsx";
import { Over } from "../../run/Over.tsx";
import { Reward } from "../../run/Reward.tsx";
import { Room9 } from "../../run/Room9.tsx";
import { PaidWork } from "../../run/PaidWork.tsx";
import { Study } from "../../run/Study.tsx";
import { Title } from "../../run/Title.tsx";
import { hubKey, runKey } from "../../run/keys.ts";
import { GuidedEnd } from "../../run/teach/GuidedEnd.tsx";
import { BUILD_COMMIT, pageTitle, variantShown } from "../../run/variant.ts";
import { skin } from "../theme/skin.ts";
import { WikiLayer } from "../wiki/Panel.tsx";
import { wantPages } from "../wiki/pages.ts";
import { wiki } from "../wiki/store.ts";
import { dragOf } from "../../encounter/drag.ts";

/**
 * The design box for the window, laid out in the frame the window changes (viewport.ts; the owner, 2026-12-06, BRIEF
 * 5.13: resizing "just kind of awkwardly pops in"): the desk's where it fits, else the phone's, inside the device's
 * safe-area insets (layout/screens.ts `frameOf`; the YARD kit).
 */
function useFrame(): FormResult {
  const v = useViewport();
  return useMemo(() => frameOf({ w: v.w, h: v.h }, CLIENT_FORMS, v.insets), [v.w, v.h, v.insets]);
}

/**
 * The last frame that fitted, by the page's store: while the window asks (a phone turned upright, a window made too
 * small), the page stays drawn in it under the ask, and comes back as it was the moment the window fits again.
 * Regression (the YARD kit, 2026-12-19; App.tsx before it): the ask was drawn in place of the whole page, so a phone
 * turned upright mid-fight unmounted the page, its open drawer and the stage, and turned back the figures walked in again.
 */
const lastFrame = new WeakMap<object, Frame>();

/** The frame the page is drawn in now, and the ask over it: the last frame that fitted while the window asks, or none before one ever has. */
export function framing(fit: FormResult, last: Frame | null): { readonly frame: Frame | null; readonly ask: Ask | null } {
  return fit.ok ? { frame: fit.frame, ask: null } : { frame: last, ask: fit.reason };
}

/** What each ask says: the desk's as it always was; to a phone, to turn it (the shell's words, app/App.tsx `ASK_WORDS`). */
export const ASK_WORDS: Readonly<Record<Ask, string>> = {
  landscape: "Turn the device to landscape, or widen the window.",
  turn: "Turn the phone.",
  small: "The window is too small. Make it bigger.",
};

/**
 * The ask (`[data-region=turn]` to turn the phone; `[data-region=landscape]` for a window too small), laid out as the
 * desk's always was. Over a page (`over`) it stands above it on the page's ground: the page under it is still drawn,
 * out of sight, inert. Alone (a first load that never fitted) it is the desk's ask as it was.
 */
export function AskLayer(props: { readonly ask: Ask; readonly over: boolean }) {
  return (
    <div data-region={props.ask === "turn" ? "turn" : "landscape"} data-ask={props.ask} role="alert" className="col" style={{ position: "absolute", inset: 0, alignItems: "center", justifyContent: "center", padding: 16, ...(props.over ? { zIndex: 1, background: "var(--ground)", color: "var(--paper)" } : {}) }}>
      {ASK_WORDS[props.ask]}
    </div>
  );
}

/** Whether the system asks for reduced motion (read once: run/parts.tsx `useAnim` reads it the same way). */
let reducedBySystem: boolean | null = null;
function systemReduced(): boolean {
  reducedBySystem ??= globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
  return reducedBySystem;
}

/** How long after the page first draws its wiki's file is read. */
const PAGES_AFTER_MS = 1000;

const DRAWER_KEYS: Readonly<Record<string, "draw" | "discard" | "deck" | "casebook" | "log">> = { d: "draw", x: "discard", k: "deck", c: "casebook", l: "log" };

/** The screen the timeline presents, in the design box. Exported so tests can render it to markup. */
export function Screen(props: { readonly frame: Frame }) {
  return screenNode(useSnap(), props.frame);
}

function screenNode(snap: Snapshot, frame: Frame) {
  if (snap.mode === "guided" && snap.screen !== "encounter") return <GuidedEnd />;
  switch (snap.screen) {
    case "title":
      return <Title />;
    case "newRun":
      return <NewRun />;
    case "encounter":
      return <EncounterScreen frame={frame} />;
    case "board":
      return <Hub frame={frame} />;
    case "reward":
      return <Reward frame={frame} />;
    case "fence":
      return <Fence frame={frame} />;
    case "study":
      return snap.shown?.screen.view === "study" && snap.shown.screen.paid === true ? <PaidWork frame={frame} /> : <Study frame={frame} />;
    case "room9":
      return <Room9 />;
    case "over":
      return <Over />;
  }
}

export function App() {
  const store = useStore();
  const snap = useSnap();
  const fit = useFrame();
  if (fit.ok) lastFrame.set(store, fit.frame);
  const { frame: framed, ask } = framing(fit, lastFrame.get(store) ?? null);
  // Keys go nowhere while the window asks: the page under the ask is out of sight.
  const asking = useRef(false);
  asking.current = ask !== null;
  const swallowClick = useRef(false);
  // The game's wiki open over the page leaves everything under it as it stood, out of reach until it closes.
  const wikiOpen = useSyncExternalStore(wiki.subscribe, wiki.isOpen, wiki.isOpen);
  useEffect(() => {
    if (wikiOpen) dragOf(store).set(null);
  }, [wikiOpen]);
  // Its pages are read once the first screen has drawn, so the first click on a word finds its page.
  useEffect(() => {
    const t = setTimeout(wantPages, PAGES_AFTER_MS);
    return () => clearTimeout(t);
  }, []);
  /** A finger's press during a replay the player did not start: a tap of it skips the replay, a hold does not. */
  const replayPress = useRef<{ readonly pointerId: number; readonly x: number; readonly y: number; readonly at: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  // The page's focus comes back with it: made inert under the ask, the page loses its focus (the browser takes it from
  // an inert element), so the control that held it is kept and given it again when the ask goes.
  const heldFocus = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => {
    if (ask !== null) {
      const at = document.activeElement;
      heldFocus.current = at instanceof HTMLElement && box.current?.contains(at) === true ? at : null;
      return;
    }
    const held = heldFocus.current;
    heldFocus.current = null;
    if (held !== null && held.isConnected && document.activeElement !== held) held.focus({ preventScroll: true });
  }, [ask !== null]);
  // A piece a new window size moves by a step glides there (glide.ts; the owner, 2026-12-06, BRIEF 5.13).
  useGlide(box, snap.settings.speed !== "instant" && snap.settings.motion !== "reduced" && !(snap.settings.motion === "system" && systemReduced()));

  useEffect(() => {
    document.body.dataset["screen"] = snap.screen;
    document.body.dataset["busy"] = String(snap.busy);
    document.body.dataset["inert"] = String(snap.inert);
    document.body.dataset["hub"] = snap.hub.at;
    // Rule 186: the seam's beat between two acts, while it stands (the specs follow it to the office's pin).
    if (snap.seam === null) delete document.body.dataset["seam"];
    else document.body.dataset["seam"] = snap.seam.phase;
  }, [snap.screen, snap.busy, snap.inert, snap.hub.at, snap.seam?.phase]);

  // The page's title names a variant other than the default and the build's commit (BUILD.md V1): the run's own in a
  // run, else the new run's choice.
  const shownVariant = snap.obs?.run.tuning ?? variantShown(store.pageGame, snap.variant);
  useEffect(() => {
    document.title = pageTitle(skin.title.name, shownVariant, BUILD_COMMIT);
  }, [shownVariant?.name, shownVariant?.isDefault]);

  useEffect(() => {
    if (snap.screen === "room9") setSpotAct("none");
    else setSpotAct(snap.obs?.run.act ?? 1);
  }, [snap.screen, snap.obs?.run.act]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // The wiki open over the page has the keys (wiki/Panel.tsx).
      if (asking.current || wiki.isOpen()) return;
      if (e.repeat || e.altKey || ((e.ctrlKey || e.metaKey) && !undoes(e))) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const s = store.getSnapshot();
      // The run's opening (office-and-city.md §1.2): a key moves to the next beat, Esc goes to the case card.
      if (s.prologue !== null) {
        store.advancePrologue(e.key === "Escape");
        e.preventDefault();
        return;
      }
      // A cutscene (rule 186, the notebook's): any key goes on, Esc ends it. The seam's heal and act card: any key goes on.
      if (s.cutscene !== null) {
        store.advanceCutscene(e.key === "Escape");
        e.preventDefault();
        return;
      }
      if (s.seam !== null && (s.seam.phase === "heal" || s.seam.phase === "act")) {
        store.advanceSeam();
        e.preventDefault();
        return;
      }
      if (s.screen === "board" && s.drawer === null && !s.busy && hubKey(e, store, s)) {
        e.preventDefault();
        return;
      }
      if (e.key === " ") {
        if (s.busy) {
          store.skip();
          e.preventDefault();
        }
        return;
      }
      if (e.key === "Escape") {
        // A scry's picked card is put down first (ScryPanel.tsx); the choice itself is never skipped.
        const pending = s.obs?.screen.view === "encounter" ? s.obs.screen.pending : null;
        if (pending?.choice === "scryPlace" && arrangerOf(store).unpick(pending)) return;
        store.cancel();
        return;
      }
      // §6.10: during a replay the player did not start, keys only skip.
      if (store.interceptsInput()) return;
      if (e.key === "?") {
        store.openDrawer("help");
        return;
      }
      if (s.drawer !== null) return;
      const drawer = DRAWER_KEYS[e.key.toLowerCase()];
      if (s.screen === "encounter" && encounterKey(e, store, s)) {
        e.preventDefault();
        return;
      }
      if (drawer !== undefined && s.obs !== null && s.screen !== "title") {
        store.openDrawer(drawer);
        return;
      }
      if (runKey(e, store, s)) e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [store]);

  if (framed === null) return <AskLayer ask={ask ?? "landscape"} over={false} />;
  const f = framed;
  // The ask is drawn over the page, never in its place (AskLayer; `lastFrame`).
  return (
    <FrameContext.Provider value={f}>
    <BoxContext.Provider value={f}>
    <div
      ref={box}
      data-region="app"
      data-form={f.form ?? "desk"}
      inert={ask !== null}
      aria-hidden={ask !== null ? true : undefined}
      style={{ position: "absolute", left: f.offset.x, top: f.offset.y, width: f.size.w, height: f.size.h, transform: `scale(${f.scale})`, transformOrigin: "0 0", overflow: "clip" }}
      onPointerDownCapture={(e) => {
        if (!store.interceptsInput()) return;
        // A right click reads what is under it (Tip.tsx) and skips nothing.
        if (e.pointerType === "mouse" && e.button === 2) return;
        // A finger's popout's own controls (its close mark, its way on) are the popout's, not a skip.
        // Nor are the game's wiki and the control that opens it.
        if (e.target instanceof Element && e.target.closest("[data-tip-open], [data-region=wiki], [data-control=rules]") !== null) return;
        e.preventDefault();
        // A mouse, and a pointer that names no kind (a script's event), skip at once, as before the touch rules.
        if (kindOfPointer(e.pointerType) !== "touch") {
          e.stopPropagation();
          swallowClick.current = true;
          store.skip();
          return;
        }
        // A finger or a pen: a tap skips, on its release; a hold reads the words under it and skips nothing (the touch
        // rules' reading of a chip during the foes' turn). The press goes on to the anchor under it, whose tap opens
        // nothing now (Tip.tsx `holdOnly`); what it would press is not pressed (its click is swallowed, and a drag is
        // not picked up while the replay plays, encounter/drag.ts `startPress`).
        tips.holdOnly();
        swallowReleaseClick();
        replayPress.current = { pointerId: e.pointerId, x: e.clientX, y: e.clientY, at: performance.now() };
      }}
      onPointerMoveCapture={(e) => {
        const p = replayPress.current;
        if (p !== null && p.pointerId === e.pointerId && Math.hypot(e.clientX - p.x, e.clientY - p.y) > TIP_SLOP) replayPress.current = null;
      }}
      onPointerUpCapture={(e) => {
        const p = replayPress.current;
        if (p === null || p.pointerId !== e.pointerId) return;
        replayPress.current = null;
        if (performance.now() - p.at < TIP_PRESS_MS && store.interceptsInput()) store.skip();
      }}
      onPointerCancelCapture={() => (replayPress.current = null)}
      onClickCapture={(e) => {
        if (!swallowClick.current) return;
        swallowClick.current = false;
        e.preventDefault();
        e.stopPropagation();
      }}
      // A finger's long press reads (Tip.tsx); the browser's own menu stays shut over it. A mouse's right click where nothing
      // is is the browser's.
      onContextMenu={(e) => {
        if (inputKind() === "touch") e.preventDefault();
      }}
    >
      <div inert={wikiOpen} style={{ display: "contents" }}>
      <Screen frame={f} />
      {snap.beatPanel !== null && <PanelCard panel={snap.beatPanel} act={snap.obs?.run.act ?? 1} />}
      {snap.closing && (
        <div style={{ position: "absolute", inset: 0, zIndex: "var(--z-flight)" }}>
          <Close frame={f} />
        </div>
      )}
      {snap.prologue !== null && <Prologue p={snap.prologue} />}
      {snap.actCard !== null && <ActCard card={snap.actCard} />}
      {/* Rule 186 between two acts: the heal, the act card's hold, then the opening; any cutscene over all. */}
      {snap.seam?.phase === "heal" && snap.seam.plan.heal !== null && <HealBeat {...snap.seam.plan.heal} before={snap.seam.plan.before} next={() => store.advanceSeam()} />}
      {snap.seam?.phase === "act" && <ActBeat next={() => store.advanceSeam()} />}
      {snap.cutscene !== null && <CutscenePlayer scene={snap.cutscene} frame={f} next={() => store.advanceCutscene()} />}
      {snap.drawer !== null && <Drawers kind={snap.drawer} />}
      <Margin />
      </div>
      <WikiLayer />
      {/* One tooltip layer over every screen: the fight's glyphs, the map's pins and the office's places alike (hub look, defect 3). */}
      <TipLayer height={f.size.h} />
      <LiveRegion lines={snap.announce.map((l) => plainLine(l, snap.obs?.run.flagMeanings ?? {}))} status={snap.status} />
    </div>
    {ask !== null && <AskLayer ask={ask} over />}
    </BoxContext.Provider>
    </FrameContext.Provider>
  );
}
