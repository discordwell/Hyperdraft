// The app shell (SPEC §3.4, §5.4, §6.10, §6.12): picks the screen the timeline
// presents, fits the design box to the window, routes keys, and turns a press
// during a replay the player did not start into a skip, so it never lands on a
// new control.

import type { HTMLAttributes } from "react";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { beatOf } from "./seam.ts";
import type { Snapshot, Store } from "./store.ts";
import { watchPressed } from "../../../../shell/src/ui/pressed.ts";
import { StoreContext, useSnap, useStore } from "./context.tsx";
import type { Ask, Frame, FormResult } from "../layout/screens.ts";
import { AskLayer, DesignBox, useFrame } from "./frame.tsx";
import { useLater } from "./later.tsx";
import { BETWEEN, FIGHT, OPENING, PICTURES, WIKI } from "./parts.ts";
import { ahead } from "../assets/ahead.ts";
import { useReady } from "../assets/ready.ts";
import { LONGEST_MS } from "./hold.ts";
import { useOpeningFirst } from "./opening-first.ts";
import { ComesOn } from "../ui/ComesOn.tsx";
import { rewardPictures } from "./fetch-ahead.ts";
import { knowsCase, onLearnt, timesLearnt } from "../assets/resolve.ts";
import { pageKey } from "./page-keys.ts";
import { cancelDrags } from "../../../../shell/src/ui/taken-away.ts";
import { paced, pageHeld, setPace } from "./pace.ts";
import { speedFactor } from "../timeline/durations.ts";
import { motionLevel } from "../../stage/level.ts";
import { inputKind, kindOfPointer } from "./input.ts";
import { swallowReleaseClick } from "../ui/click.ts";
import { TIP_PRESS_MS, TIP_SLOP, focusQuietly, tips } from "../ui/Tip.tsx";
import { aim } from "../ui/aim.ts";
import { useGlide } from "../../../../shell/src/ui/glide.ts";
import { setSpotAct } from "../theme/css.ts";
import { plainLine } from "../ui/flags.ts";
import { LiveRegion } from "../../../../shell/src/ui/LiveRegion.tsx";
import { No } from "../ui/No.tsx";
import { LampUp } from "../ui/LampUp.tsx";
import { Corner } from "../ui/Corner.tsx";
import { Undo } from "../ui/Undo.tsx";
import { WayBack } from "../ui/WayBack.tsx";
import { TipLayer } from "../ui/TipLayer.tsx";
import { ComingFight } from "../../stage/SoftPlace.tsx";
import { Front } from "../../run/Title.tsx";
import { LeaveTutorial } from "../../run/teach/Leave.tsx";
import { BUILD_COMMIT, pageTitle, variantShown } from "../../run/variant.ts";
import { skin } from "../theme/skin.ts";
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

/** The screen the timeline presents, in the design box. Exported so tests can render it to markup. */
export function Screen(props: { readonly frame: Frame }) {
  const snap = useSnap();
  const frame = props.frame;
  // A lesson's fight stands as its last moment left it until the player goes on (run/teach/Teach.tsx).
  const inFight = snap.screen === "encounter" || (snap.mode === "guided" && snap.screen !== "title");
  const run = useLater(BETWEEN, !inFight && snap.screen !== "title");
  // A won one stands, its file closed, until what it pays can be seen: that page came with empty frames. It lives on meanwhile,
  // and what he pressed fills, as for any page he waits for.
  const { drawn } = useStore();
  const pays = snap.screen === "reward" ? rewardPictures(snap) : [];
  const seen = useReady(pays, LONGEST_MS);
  const fought = useRef(false);
  const onFight = inFight || (snap.screen === "reward" && fought.current && (run === null || !seen));
  fought.current = onFight;
  const owed = onFight && snap.screen === "reward";
  useLayoutEffect(() => (owed ? drawn.fills({ parts: [BETWEEN], files: () => pays }) : undefined), [owed]);
  const lies = useLiesUnder(onFight, snap.screen === "reward");
  const paid = usePaid();
  // A fight's place comes first and by itself: its picture and the fight's code together would halve the line between them.
  const [placeHere, setPlaceHere] = useState(false);
  const fight = useLater(FIGHT, onFight ? placeHere : snap.screen !== "title");
  // The opening's pictures are known from the start; a run gone on with waits for the others to be.
  const unknown = onFight && snap.encounter !== null && !knowsCase(snap.encounter.case.id);
  useLater(PICTURES, unknown);
  // Nothing of the fight is asked for while the opening over it has the line.
  if (useOpeningFirst() && onFight) return null;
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
      {!onFight && paid !== null && run !== null && (
        <div key="paid" className="paid" data-over={paid.over ? "true" : undefined} aria-hidden={paid.over ? true : undefined} inert={paid.over}>
          <StoreContext.Provider value={paid.store}>
            <run.Reward frame={frame} />
          </StoreContext.Provider>
        </div>
      )}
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

/** How long the file a case was paid from still lies over the page after it, ms at Normal: shut, it goes off the table (run/style.ts `.paid`). */
const FILE_GOES = 260;

/** The store as it stood at `at`, for a page that is left and still seen. */
const stoodAt = (store: Store, at: Snapshot): Store => Object.create(store, { getSnapshot: { value: () => at }, drawn: { value: { ...store.drawn, getSnapshot: () => at } } }) as Store;

/** The page of what a case paid: live while it is his, and then for as long as its file takes to go, as it last stood, over the page he has come to. */
function usePaid(): { readonly store: Store; readonly over: boolean } | null {
  const store = useStore();
  const snap = useSnap();
  const here = snap.screen === "reward";
  const last = useRef<Snapshot | null>(null);
  if (here) last.current = snap;
  const [was, setWas] = useState<{ readonly here: boolean; readonly left: Store | null }>({ here, left: null });
  const now = was.here === here ? was : { here, left: !here && snap.screen === "board" && last.current !== null && paced(1) > 0 ? stoodAt(store, last.current) : null };
  if (now !== was) setWas(now);
  useEffect(() => {
    if (now.left === null) return;
    const t = setTimeout(() => setWas((w) => ({ ...w, left: null })), paced(FILE_GOES));
    return () => clearTimeout(t);
  }, [now.left]);
  return here ? { store, over: false } : now.left !== null && snap.screen === "board" ? { store: now.left, over: true } : null;
}

/** Every page but the fight's own, and what a case paid (`usePaid`). */
function Page(props: { readonly frame: Frame; readonly run: ReturnType<typeof BETWEEN.got> }) {
  const snap = useSnap();
  const { frame, run } = props;
  if (snap.screen === "title") return <Front />;
  if (run === null) return null;
  switch (snap.screen) {
    case "encounter":
      return null;
    case "board":
      return <run.Hub frame={frame} />;
    case "reward":
      return null;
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

export function App() {
  const store = useStore();
  const snap = useSnap();
  const fit = useFrame();
  if (fit.ok) lastFrame.set(store, fit.frame);
  const { frame: framed, ask } = framing(fit, lastFrame.get(store) ?? null);
  const asking = useRef(false);
  asking.current = ask !== null;
  const swallowClick = useRef(false);
  // The wiki open over the page leaves everything under it as it stood, a step back and out of reach until it closes (wiki/Frame.tsx).
  const under = useRef<HTMLDivElement>(null);
  const wikiAsked = useSyncExternalStore(wiki.subscribe, wiki.isOpen, wiki.isOpen);
  const wikiPart = useLater(WIKI, wikiAsked);
  const wikiOpen = wikiAsked && wikiPart !== null;
  // Asked for and still on its way, it shows at what he pressed, as a page does (hold.ts); pressed before the script was here, from the title's first frame.
  useLayoutEffect(() => (wikiAsked && wikiPart === null ? store.drawn.fills({ parts: [WIKI], files: () => [] }) : undefined), [wikiAsked, wikiPart === null]);
  useEffect(() => watchPressed(() => store.drawn.atWork()), [store]);
  useEffect(() => {
    if (wikiOpen) cancelDrags();
  }, [wikiOpen]);
  // Drawn again when the page learns of the pictures behind the opening's (parts.ts PICTURES).
  useSyncExternalStore(onLearnt, timesLearnt, timesLearnt);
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
    if (held !== null && held.isConnected && document.activeElement !== held) focusQuietly(held, { preventScroll: true });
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
    // Keys go nowhere while the window asks: the page under the ask is out of sight.
    const onKey = (e: KeyboardEvent) => {
      if (!asking.current && !store.drawn.blocks()) pageKey(e, store);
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
  // Where the opening has the line, that scene comes behind it: nobody waits in the dark for a picture of it.
  const openingFirst = useOpeningFirst();
  useEffect(() => {
    if (freezes && openingFirst) store.advancePrologue();
  }, [freezes, openingFirst]);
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
      // The next page is on its way: UNDO alone is heard.
      if (store.drawn.blocks()) {
        if (e.target instanceof Element && e.target.closest(".undo-press") !== null) return;
        e.preventDefault();
        e.stopPropagation();
        swallowClick.current = true;
        return;
      }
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
    <DesignBox frame={f} ask={ask} past={snap.past} box={box} on={on} open={snap.screen === "title"}>
      <div ref={under} inert={wikiOpen} data-region="under" data-opening={snap.prologue === null ? undefined : "true"} style={{ position: "absolute", inset: 0 }}>
      <Screen frame={f} />
      {fight !== null && snap.beatPanel !== null && <fight.PanelCard panel={snap.beatPanel} act={snap.obs?.run.act ?? 1} page={f.size} />}
      {snap.prologue !== null && (opening !== null && (stands || !freezes) ? <opening.Prologue p={snap.prologue} /> : (
        // Until then it is dark there: a press goes on from the fight that is not frozen yet, and past no words nobody has seen.
        <div data-region="prologue" data-phase="coming" data-coming={!freezes || undefined} className="dark" style={{ position: "absolute", inset: 0, zIndex: "var(--z-flight)" }} onClick={() => { if (freezes) store.advancePrologue(); }}>
          <ComesOn />
        </div>
      ))}
      {/* The fight's first frame is its dearest, and a phone stands on it: he sees the fight in that frame, not black. Regression (a first half hour, 2026-12-24): two seconds of black after the act's card. */}
      {lit > 0 && <LampUp key={lit} from={0.6} />}
      {fight !== null && snap.actCard !== null && snap.seam === null && <fight.ActCard card={snap.actCard} />}
      {/* Rule 186 between two acts: the heal, the act's card, then the opening; any cutscene over all. */}
      {run !== null && <run.Beats beat={beatOf(snap.seam, snap.cutscene)} next={() => (snap.cutscene !== null ? store.advanceCutscene() : store.advanceSeam())} />}
      <Undo frame={f} />
      {snap.wayOpen && <WayBack frame={f} />}
      {run !== null && <run.Drawers kind={snap.drawer} />}
      {run !== null && <run.Margin />}
      {run !== null && snap.screen !== "encounter" && <run.Flights />}
      {run !== null && snap.screen !== "encounter" && <run.Stamped />}
      {run !== null && <run.GoThere frame={f} />}
      </div>
      <Corner over={wikiOpen ? wikiPart.Z.corner : null} />
      {wikiPart !== null && <wikiPart.WikiLayer under={under} />}
      {/* One tooltip layer over every screen: the fight's glyphs, the map's pins and the office's places alike (hub look, defect 3). */}
      <TipLayer height={f.size.h} />
      <No />
      <LiveRegion lines={snap.announce.map((l) => plainLine(l, snap.obs?.run.flagMeanings ?? {}))} status={snap.status} />
    </DesignBox>
  );
}
