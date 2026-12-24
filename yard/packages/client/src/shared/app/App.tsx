// The app shell (SPEC §3.4, §5.4, §6.10, §6.12): picks the screen the timeline
// presents, fits the design box to the window, routes keys, and turns a press
// during a replay the player did not start into a skip, so it never lands on a
// new control.

import type { HTMLAttributes } from "react";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { beatOf } from "./seam.ts";
import type { Snapshot } from "./store.ts";
import { useSnap, useStore } from "./context.tsx";
import type { Ask, Frame, FormResult } from "../layout/screens.ts";
import { AskLayer, DesignBox, useFrame } from "./frame.tsx";
import { useLater } from "./later.tsx";
import { BETWEEN, FIGHT, OPENING, PICTURES, WIKI } from "./parts.ts";
import { ahead } from "../assets/ahead.ts";
import { useReady } from "../assets/ready.ts";
import { rewardPictures } from "./fetch-ahead.ts";
import { knowsCase, onLearnt, timesLearnt } from "../assets/resolve.ts";
import { undoes } from "./keys.ts";
import { paced, pageHeld, setPace } from "./pace.ts";
import { speedFactor } from "../timeline/durations.ts";
import { motionLevel } from "../../stage/level.ts";
import { inputKind, kindOfPointer } from "./input.ts";
import { swallowReleaseClick } from "../ui/click.ts";
import { TIP_PRESS_MS, TIP_SLOP, tips } from "../ui/Tip.tsx";
import { aim } from "../ui/aim.ts";
import { useGlide } from "../ui/glide.ts";
import { setSpotAct } from "../theme/css.ts";
import { plainLine } from "../ui/flags.ts";
import { LiveRegion } from "../ui/LiveRegion.tsx";
import { No } from "../ui/No.tsx";
import { LampUp } from "../ui/LampUp.tsx";
import { Corner, signOf, signsOf } from "../ui/Corner.tsx";
import { Undo, undoThere } from "../ui/Undo.tsx";
import { WayBack } from "../ui/WayBack.tsx";
import { TipLayer } from "../ui/TipLayer.tsx";
import { ComingFight } from "../../stage/SoftPlace.tsx";
import { Front } from "../../run/Title.tsx";
import { LeaveTutorial } from "../../run/teach/Leave.tsx";
import { leave } from "../../run/teach/course.ts";
import { BUILD_COMMIT, pageTitle, variantShown } from "../../run/variant.ts";
import { skin } from "../theme/skin.ts";
import { wantPages } from "../wiki/pages.ts";
import { wiki } from "../wiki/store.ts";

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

/** Whether the system asks for reduced motion (read once: run/parts.tsx `useAnim` reads it the same way). */
let reducedBySystem: boolean | null = null;
function systemReduced(): boolean {
  reducedBySystem ??= globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
  return reducedBySystem;
}

const DRAWER_KEYS: Readonly<Record<string, "draw" | "discard" | "deck" | "casebook" | "log">> = { d: "draw", x: "discard", k: "deck", c: "casebook", l: "log" };

/** The screen the timeline presents, in the design box. Exported so tests can render it to markup. */
export function Screen(props: { readonly frame: Frame }) {
  const snap = useSnap();
  const frame = props.frame;
  // A lesson's fight stands as its last moment left it until the player goes on (run/teach/Teach.tsx).
  const inFight = snap.screen === "encounter" || (snap.mode === "guided" && snap.screen !== "title" && snap.screen !== "tellers");
  const run = useLater(BETWEEN, !inFight && !["title", "tellers"].includes(snap.screen));
  // A won one stands, its file closed, until what it pays can be seen: that page came with empty frames.
  const seen = useReady(snap.screen === "reward" ? rewardPictures(snap) : []);
  const fought = useRef(false);
  const onFight = inFight || (snap.screen === "reward" && fought.current && (run === null || !seen));
  fought.current = onFight;
  const lies = useLiesUnder(onFight, snap.screen === "reward");
  // A fight's place comes first and by itself: its picture and the fight's code together would halve the line between them.
  const [placeHere, setPlaceHere] = useState(false);
  const fight = useLater(FIGHT, onFight ? placeHere : !["title", "tellers"].includes(snap.screen));
  // The opening's pictures are known from the start; a run gone on with waits for the others to be.
  const unknown = onFight && snap.encounter !== null && !knowsCase(snap.encounter.case.id);
  useLater(PICTURES, unknown);
  if (onFight && (fight === null || unknown)) return (
    <>
      <ComingFight frame={frame} onHere={() => setPlaceHere(true)} />
      {snap.mode === "guided" && <div style={{ position: "absolute", left: 24, top: 24, zIndex: "var(--z-preview)" }}><LeaveTutorial /></div>}
    </>
  );
  return (
    <>
      {(onFight || lies) && fight !== null && (
        <div key="fight" className="fight" data-under={onFight ? undefined : "true"} aria-hidden={onFight ? undefined : true} inert={!onFight}>
          <fight.EncounterScreen frame={frame} />
        </div>
      )}
      {!onFight && <Page frame={frame} run={run} />}
    </>
  );
}

/** How long a page takes to come over the one before it, ms (run/style.ts `file-opens`, `from-below`). */
const COMES_OVER = 240;

/** Whether the fight just won still lies under the page of what it pays: until that page has come over it. */
function useLiesUnder(onFight: boolean, paid: boolean): boolean {
  const [was, setWas] = useState({ onFight, lies: false });
  const now = was.onFight === onFight ? was : { onFight, lies: !onFight && paid && paced(1) > 0 };
  if (now !== was) setWas(now);
  useEffect(() => {
    if (!now.lies) return;
    const t = setTimeout(() => setWas((w) => ({ ...w, lies: false })), paced(COMES_OVER));
    return () => clearTimeout(t);
  }, [now.lies]);
  return now.lies && paid;
}

/** Every page but the fight's own. */
function Page(props: { readonly frame: Frame; readonly run: ReturnType<typeof BETWEEN.got> }) {
  const snap = useSnap();
  const { frame, run } = props;
  if (snap.screen === "title" || snap.screen === "tellers") return <Front />;
  if (run === null) return null;
  switch (snap.screen) {
    case "encounter":
      return null;
    case "board":
      return <run.Hub frame={frame} />;
    case "reward":
      return <run.Reward frame={frame} />;
    case "fence":
      return <run.Fence frame={frame} />;
    case "study":
      return snap.shown?.screen.view === "study" && snap.shown.screen.paid === true ? <run.PaidWork frame={frame} /> : <run.Study frame={frame} />;
    case "room9":
      return <run.Room9 />;
    case "over":
      return <run.Over />;
  }
}

/** How long after the page first draws its wiki's file is read. */
const PAGES_AFTER_MS = 1000;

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
  const wikiAsked = useSyncExternalStore(wiki.subscribe, wiki.isOpen, wiki.isOpen);
  const wikiPart = useLater(WIKI, wikiAsked);
  const wikiOpen = wikiAsked && wikiPart !== null;
  useEffect(() => {
    if (wikiOpen) FIGHT.got()?.dragOf(store).set(null);
  }, [wikiOpen]);
  // Drawn again when the page learns of the pictures behind the opening's (parts.ts PICTURES).
  useSyncExternalStore(onLearnt, timesLearnt, timesLearnt);
  // Its pages are read once what is on screen and the scene behind it have come, so a click on a word finds its page; one
  // made before asks for them itself.
  useEffect(() => {
    let live = true;
    const t = setTimeout(() => void ahead.settled().then(() => live && wantPages()), PAGES_AFTER_MS);
    return () => {
      live = false;
      clearTimeout(t);
    };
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

  // How fast whatever moves between fights moves (pace.ts): not at all where nothing does.
  const pace = pageHeld() || motionLevel(snap.settings.motion, systemReduced()) === "off" ? 0 : speedFactor[snap.settings.speed];
  useLayoutEffect(() => setPace(pace), [pace]);

  useEffect(() => {
    document.body.dataset["screen"] = snap.screen;
    document.body.dataset["busy"] = String(snap.busy);
    document.body.dataset["inert"] = String(snap.inert);
    document.body.dataset["hub"] = snap.hub.at;
    // Rule 186: the seam's beat between two acts, while it stands (the specs follow it to the office's pin).
    if (snap.seam === null) delete document.body.dataset["seam"];
    else document.body.dataset["seam"] = snap.seam.phase;
    // A day with a case of its own, on its morning (the specs go on to the case by the office's door).
    if (snap.dayCase === null) delete document.body.dataset["morning"];
    else document.body.dataset["morning"] = "true";
  }, [snap.screen, snap.busy, snap.inert, snap.hub.at, snap.seam?.phase, snap.dayCase]);

  // The page's title names a variant other than the default and the build's commit (BUILD.md V1): the run's own in a
  // run, else the next one's.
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
      // The corner's signs, whatever page he is on and whatever plays on it.
      const sign = signOf(e.key, s.screen);
      if (sign !== undefined && signsOf(s, false).includes(sign)) {
        if (sign === "map") store.toggleMap();
        else store.openDrawer(sign);
        e.preventDefault();
        return;
      }
      if (s.wayOpen && e.key === "Escape") {
        store.openWay(false);
        e.preventDefault();
        return;
      }
      // What lies open over the page goes before anything on it.
      if (s.drawer !== null && e.key === "Escape") {
        store.openDrawer(null);
        e.preventDefault();
        return;
      }
      // The run's opening (office-and-city.md §1.2): a key moves to the next beat, Esc goes to the case card.
      if (s.prologue !== null && s.drawer === null) {
        store.advancePrologue(e.key === "Escape");
        e.preventDefault();
        return;
      }
      // A cutscene (rule 186, the notebook's): any key goes on, Esc ends it. The seam's heal and act card: any key goes on.
      if (s.cutscene !== null && s.drawer === null) {
        store.advanceCutscene(e.key === "Escape");
        e.preventDefault();
        return;
      }
      if (s.seam !== null && s.drawer === null && (s.seam.phase === "heal" || s.seam.phase === "act")) {
        store.advanceSeam();
        e.preventDefault();
        return;
      }
      // Z on every page between two cases, while a page is still telling what he takes back too; a fight has its own (encounter/keys.ts).
      if (e.key.toLowerCase() === "z" && s.drawer === null && undoThere(s)) {
        store.undo();
        e.preventDefault();
        return;
      }
      if (s.screen === "board" && s.drawer === null && !s.busy && BETWEEN.got()?.hubKey(e, store, s) === true) {
        e.preventDefault();
        return;
      }
      if (e.key === " ") {
        // Under a drawer the fight stands still, so there is nothing to hurry.
        if (s.busy && !store.covered()) {
          store.skip();
          e.preventDefault();
        }
        return;
      }
      if (e.key === "Escape") {
        // A scry's picked card is put down first (ScryPanel.tsx); the choice itself is never skipped.
        const pending = s.obs?.screen.view === "encounter" ? s.obs.screen.pending : null;
        if (pending?.choice === "scryPlace" && FIGHT.got()?.arrangerOf(store).unpick(pending) === true) return;
        // The tutorial is left as it is opened, by one press, where nothing of it is open.
        if (!store.cancel() && s.mode === "guided") leave(store);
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
      if (s.screen === "encounter" && FIGHT.got()?.encounterKey(e, store, s) === true) {
        e.preventDefault();
        return;
      }
      if (drawer !== undefined && s.obs !== null && s.screen !== "title") {
        store.openDrawer(drawer);
        return;
      }
      if (BETWEEN.got()?.runKey(e, store, s) === true) e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [store]);

  const fight = useLater(FIGHT, snap.beatPanel !== null || snap.actCard !== null);
  // The opening's first beat freezes the fight, so it starts once that scene stands whole; any later beat, at once.
  const freezes = snap.prologue?.phase === "freeze";
  const [stands, setStands] = useState(false);
  useEffect(() => {
    setStands(false);
    if (!freezes || fight === null) return;
    let gone = false;
    void ahead.settled().then(() => { if (!gone) setStands(true); });
    return () => { gone = true; };
  }, [freezes, fight === null]);
  const opening = useLater(OPENING, snap.prologue !== null && (stands || !freezes));
  // The fight the opening ends on is lit as every place is that he comes to.
  const opened = useRef(snap.prologue);
  const [lit, setLit] = useState(0);
  useLayoutEffect(() => {
    if (snap.prologue === null && opened.current !== null && opened.current.replay !== true) setLit((n) => n + 1);
    opened.current = snap.prologue;
  }, [snap.prologue]);
  const run = useLater(BETWEEN, snap.seam !== null || snap.cutscene !== null || snap.drawer !== null);
  useEffect(() => (box.current === null ? undefined : aim.watch(box.current)), [framed === null]);
  // One page after another, though what is under a picture or a drawer stood there all along: it has only now come.
  const page = JSON.stringify([snap.session, snap.screen, snap.hub, snap.prologue, snap.seam?.phase, snap.cutscene?.id, snap.cutscene?.at, snap.actCard !== null, snap.beatPanel !== null]);
  useLayoutEffect(() => {
    if (box.current !== null) aim.turned(box.current);
  }, [page]);
  useLayoutEffect(() => {
    if (box.current !== null) aim.arrives(box.current);
  }, [snap.drawer, wikiOpen]);
  if (framed === null) return <AskLayer ask={ask ?? "landscape"} over={false} past={snap.past} />;
  const f = framed;
  const on: HTMLAttributes<HTMLDivElement> = {
    onPointerDownCapture: (e) => {
      // A press that never clicked (let go off the window) leaves the next one its click.
      swallowClick.current = false;
      if (!store.interceptsInput()) {
        // What has just come up under his hand takes no press yet (shared/ui/aim.ts).
        if (e.button !== 0 || aim.press(e.target, e.timeStamp, { x: e.clientX, y: e.clientY }, kindOfPointer(e.pointerType) === "touch")) return;
        e.preventDefault();
        e.stopPropagation();
        swallowClick.current = true;
        return;
      }
      aim.went({ x: e.clientX, y: e.clientY }, kindOfPointer(e.pointerType) === "touch");
      // A right click reads what is under it (Tip.tsx) and skips nothing.
      if (e.pointerType === "mouse" && e.button === 2) return;
      // A finger's popout's own controls (its close mark, its way on) are the popout's, not a skip.
      // Nor are the game's wiki, the corner's signs, what they open over the page, and UNDO, which takes back what is being told.
      if (e.target instanceof Element && e.target.closest("[data-tip-open], [data-region=wiki], [data-region=corner], [data-drawer], [data-beside], [data-region=way-back], .undo-press") !== null) return;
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
    },
    onPointerMoveCapture: (e) => {
      aim.moved({ x: e.clientX, y: e.clientY }, kindOfPointer(e.pointerType) === "touch");
      const p = replayPress.current;
      if (p !== null && p.pointerId === e.pointerId && Math.hypot(e.clientX - p.x, e.clientY - p.y) > TIP_SLOP) replayPress.current = null;
    },
    onPointerUpCapture: (e) => {
      const p = replayPress.current;
      if (p === null || p.pointerId !== e.pointerId) return;
      replayPress.current = null;
      if (performance.now() - p.at < TIP_PRESS_MS && store.interceptsInput()) store.skip();
    },
    onPointerCancelCapture: () => { replayPress.current = null; },
    onClickCapture: (e) => {
      // A key's click (detail 0) comes from the control the focus is on: nothing has come up under it.
      if (!swallowClick.current && (e.detail === 0 || aim.click(e.target, e.timeStamp))) return;
      swallowClick.current = false;
      e.preventDefault();
      e.stopPropagation();
    },
    // A finger's long press reads (Tip.tsx); the browser's own menu stays shut over it. A mouse's right click where nothing
    // is is the browser's.
    onContextMenu: (e) => {
      if (inputKind() === "touch") e.preventDefault();
    },
  };
  return (
    <DesignBox frame={f} ask={ask} past={snap.past} box={box} on={on} open={snap.screen === "title" || snap.screen === "tellers"}>
      <div inert={wikiOpen} data-opening={snap.prologue === null ? undefined : "true"} style={{ display: "contents" }}>
      <Screen frame={f} />
      {fight !== null && snap.beatPanel !== null && <fight.PanelCard panel={snap.beatPanel} act={snap.obs?.run.act ?? 1} />}
      {snap.prologue !== null && (opening !== null && (stands || !freezes) ? <opening.Prologue p={snap.prologue} /> : (
        // Until then it is dark there: a press goes on, as on any beat of the opening.
        <div data-region="prologue" data-phase="coming" className="dark" style={{ position: "absolute", inset: 0, zIndex: "var(--z-flight)" }} onClick={() => store.advancePrologue()} />
      ))}
      {/* The fight's first frame is its dearest, and a phone stands on it: he sees the fight in that frame, not black. Regression (a first half hour, 2026-12-24): two seconds of black after the act's card. */}
      {lit > 0 && <LampUp key={lit} from={0.6} />}
      {fight !== null && snap.actCard !== null && snap.seam === null && <fight.ActCard card={snap.actCard} />}
      {/* Rule 186 between two acts: the heal, the act's card, then the opening; any cutscene over all. */}
      {run !== null && <run.Beats beat={beatOf(snap.seam, snap.cutscene)} next={() => (snap.cutscene !== null ? store.advanceCutscene() : store.advanceSeam())} />}
      <Corner />
      {snap.screen !== "encounter" && <Undo frame={f} />}
      {snap.wayOpen && <WayBack frame={f} />}
      {run !== null && <run.Drawers kind={snap.drawer} />}
      {run !== null && <run.Margin />}
      {run !== null && snap.screen !== "encounter" && <run.Flights />}
      {run !== null && snap.screen !== "encounter" && <run.Stamped />}
      {run !== null && <run.GoThere frame={f} />}
      </div>
      {wikiPart !== null && <wikiPart.WikiLayer />}
      {/* One tooltip layer over every screen: the fight's glyphs, the map's pins and the office's places alike (hub look, defect 3). */}
      <TipLayer height={f.size.h} />
      <No />
      <LiveRegion lines={snap.announce.map((l) => plainLine(l, snap.obs?.run.flagMeanings ?? {}))} status={snap.status} />
    </DesignBox>
  );
}
