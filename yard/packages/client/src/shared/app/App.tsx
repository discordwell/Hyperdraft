// The app shell (SPEC §3.4, §5.4, §6.10, §6.12): picks the screen the timeline
// presents, fits the design box to the window, routes keys, and turns a press
// during a replay the player did not start into a skip, so it never lands on a
// new control.

import { useEffect, useMemo, useRef } from "react";
import type { Snapshot } from "./store.ts";
import { useSnap, useStore } from "./context.tsx";
import type { Frame, FrameResult } from "../layout/screens.ts";
import { frameFor } from "../layout/screens.ts";
import { useViewport } from "./viewport.ts";
import { useGlide } from "../ui/glide.ts";
import { arrangerOf } from "../../encounter/scry.ts";
import { setSpotAct } from "../theme/css.ts";
import { plainLine } from "../ui/flags.ts";
import { LiveRegion } from "../ui/LiveRegion.tsx";
import { TipLayer } from "../ui/Tip.tsx";
import { PeekLayer } from "../ui/Peek.tsx";
import { EncounterScreen } from "../../encounter/EncounterScreen.tsx";
import { encounterKey } from "../../encounter/keys.ts";
import { Hub } from "../../run/hub/Hub.tsx";
import { Prologue } from "../../run/hub/Prologue.tsx";
import { Margin } from "../../run/hub/Margin.tsx";
import { Close } from "../../run/hub/Close.tsx";
import { Drawers } from "../../run/drawers/Drawers.tsx";
import { Fence } from "../../run/Fence.tsx";
import { CaseCard } from "../../run/CaseCard.tsx";
import { ActCard, PanelCard } from "../../run/ActCard.tsx";
import { ActBeat, CutscenePlayer, HealBeat } from "../../run/Seam.tsx";
import { NewRun } from "../../run/NewRun.tsx";
import { Over } from "../../run/Over.tsx";
import { Reward } from "../../run/Reward.tsx";
import { Room9 } from "../../run/Room9.tsx";
import { Study } from "../../run/Study.tsx";
import { Title } from "../../run/Title.tsx";
import { hubKey, runKey } from "../../run/keys.ts";
import { GuidedEnd } from "../../run/teach/GuidedEnd.tsx";
import { BUILD_COMMIT, pageTitle, variantShown } from "../../run/variant.ts";
import { skin } from "../theme/skin.ts";

/**
 * The design box for the window, laid out in the frame the window changes (viewport.ts; the owner, 2026-12-06, BRIEF
 * 5.13: resizing "just kind of awkwardly pops in").
 */
function useFrame(): FrameResult {
  const v = useViewport();
  return useMemo(() => frameFor({ w: v.w, h: v.h }), [v.w, v.h]);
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
  return screenNode(useSnap(), props.frame);
}

function screenNode(snap: Snapshot, frame: Frame) {
  if (snap.mode === "guided" && snap.screen !== "encounter" && snap.screen !== "intro") return <GuidedEnd />;
  switch (snap.screen) {
    case "title":
      return <Title />;
    case "newRun":
      return <NewRun />;
    case "intro":
    case "encounter":
      return <EncounterScreen frame={frame} />;
    case "board":
      return <Hub frame={frame} />;
    case "reward":
      return <Reward frame={frame} />;
    case "fence":
      return <Fence frame={frame} />;
    case "study":
      return <Study frame={frame} />;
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
  const swallowClick = useRef(false);
  const box = useRef<HTMLDivElement>(null);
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
      if (e.repeat || e.metaKey || e.altKey || (e.ctrlKey && e.key !== "z")) return;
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

  if (!fit.ok)
    return (
      <div data-region="landscape" className="col" style={{ position: "absolute", inset: 0, alignItems: "center", justifyContent: "center", padding: 16 }}>
        Turn the device to landscape, or widen the window.
      </div>
    );
  const f = fit.frame;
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
      <Screen frame={f} />
      {snap.beatPanel !== null && <PanelCard panel={snap.beatPanel} act={snap.obs?.run.act ?? 1} />}
      {snap.closing && (
        <div style={{ position: "absolute", inset: 0, zIndex: "var(--z-flight)" }}>
          <Close frame={f} />
        </div>
      )}
      {snap.intro !== null && <CaseCard intro={snap.intro} />}
      {snap.prologue !== null && <Prologue p={snap.prologue} />}
      {snap.actCard !== null && <ActCard card={snap.actCard} />}
      {/* Rule 186 between two acts: the heal, the act card's hold, then the opening; any cutscene over all. */}
      {snap.seam?.phase === "heal" && snap.seam.plan.heal !== null && <HealBeat {...snap.seam.plan.heal} before={snap.seam.plan.before} next={() => store.advanceSeam()} />}
      {snap.seam?.phase === "act" && <ActBeat next={() => store.advanceSeam()} />}
      {snap.cutscene !== null && <CutscenePlayer scene={snap.cutscene} frame={f} next={() => store.advanceCutscene()} />}
      {snap.drawer !== null && <Drawers kind={snap.drawer} />}
      <Margin />
      {/* One tooltip layer over every screen: the fight's glyphs, the map's pins and the office's places alike (hub look, defect 3). */}
      <TipLayer />
      {/* Any card's upgraded face, by right-click, long-press or U (the owner, 2026-12-06). */}
      <PeekLayer height={f.size.h} />
      <LiveRegion lines={snap.announce.map((l) => plainLine(l, snap.obs?.run.flagMeanings ?? {}))} status={snap.status} />
    </div>
  );
}
