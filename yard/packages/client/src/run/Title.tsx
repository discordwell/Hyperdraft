// The title once the game has come (TitlePage.tsx draws it): its facts from the save, and the night behind it, a street
// in 3D with Augie in it; without 3D, Act 1's painted plate whole with Augie's feet on its 82% line and rain drawn in
// code only when the art says that picture is wet (owner 2026-12-03: "we just don't want rain all the time!
// Occasionally is good!").

import type { ReactNode } from "react";
import type { TuningName } from "@yard/core";
import { wineCellarExample } from "@yard/content-noir";
import { unavailable } from "../../../shell/src/cinema/available.ts";
import { ACT_DISTRICT } from "../assets/settings.ts";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { useLater } from "../shared/app/later.tsx";
import { TITLE_WORLD } from "../shared/app/parts.ts";
import type { Store } from "../shared/app/store.ts";
import { WIDEST } from "../shared/layout/screens.ts";
import { rainsOn } from "../shared/assets/resolve.ts";
import { skin } from "../shared/theme/skin.ts";
import { Art } from "../shared/ui/Art.tsx";
import { openWiki } from "../shared/wiki/store.ts";
import { Rain, WholePicture, useAnim } from "./parts.tsx";
import type { Press, TitleRun } from "./TitlePage.tsx";
import { COVER, SoftStreet, TitleBackdrop, TitlePage } from "./TitlePage.tsx";
import { guidedSession } from "./teach/guided.ts";
import { variantShown } from "./variant.ts";

/** Where Augie stands across skin B's whole picture: the middle of the pane the cover leaves. */
const TITLE_AUGIE_X = 0.68;

/** The street in 3D, over its still until it has come. It covers the pane, so no painting is fetched under it. */
function Street(props: { readonly still: boolean }) {
  // The page's errands bring it, after the first scene's place (fetch-ahead.ts).
  const world = useLater(TITLE_WORLD, false);
  return (
    <>
      <SoftStreet />
      {world !== null && <world.Harrow still={props.still} />}
    </>
  );
}

/** The street painted, for a browser with no 3D. */
function Painted() {
  if (skin.parts.backdrop !== "whole")
    return (
      <div style={{ position: "absolute", left: COVER, right: 0, top: 0, bottom: 0, overflow: "hidden" }}>
        <Art assetKey="bg/act/1" act={1} />
        <div style={{ position: "absolute", left: "50%", bottom: "5%", height: "62%", aspectRatio: "2 / 3", transform: "translateX(-38%)" }}>
          <Art assetKey="char/augie/idle" act={1} fit="contain" style={{ objectPosition: "bottom" }} />
        </div>
        <Rain width={1100} height={900} />
      </div>
    );
  const bg = `bg/district/${ACT_DISTRICT[1] ?? "flats"}`;
  return (
    <>
      <WholePicture bg={bg} act={1} figures={[{ who: "augie", pose: "idle", x: TITLE_AUGIE_X }]}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "24%", background: "linear-gradient(to bottom, transparent, var(--ground))" }} />
      </WholePicture>
      {rainsOn(bg) && <Rain width={WIDEST} height={900} />}
    </>
  );
}

/** The night behind the title and the new run. */
export function Night(props: { readonly still: boolean }) {
  return unavailable() ? <Painted /> : <Street still={props.still} />;
}

/** The cover over the night, for the new run's screen. */
export function NightCover(props: { readonly region: string; readonly children: ReactNode }) {
  const still = !useAnim();
  return (
    <TitleBackdrop region={props.region} still={still} behind={<Night still={still} />}>
      {props.children}
    </TitleBackdrop>
  );
}

/**
 * A saved run of another variant than the page plays (BUILD.md V1: a save loads under no other variant): a plain
 * sentence naming it, and a way to open it, which loads the page under its variant.
 */
function OtherVariant(props: { readonly saved: TuningName }) {
  const store = useStore();
  const title = variantShown(store.pageGame, props.saved)?.title ?? props.saved;
  // The page's own address with the save's variant: everything else it names (a skin, the test hooks) is kept.
  const params = new URLSearchParams(typeof location === "undefined" ? "" : location.search);
  params.set("variant", props.saved);
  const href = `?${params.toString()}`;
  return (
    <>
      <div className="serif small" data-region="other-variant">
        You have a run saved in {title}.
      </div>
      <a href={href} data-control="open-variant" className="link" style={{ display: "flex", alignItems: "center", gap: 14, padding: "8px 16px", fontSize: "var(--fs-xl)", border: "var(--stroke-hair) solid var(--paper)", textDecoration: "none", minHeight: "var(--tap-min)" }}>
        CONTINUE IT
      </a>
    </>
  );
}

/** What each of the title's buttons does. */
export function pressTitle(store: Store, what: Press): void {
  switch (what) {
    case "continue":
      store.continueRun();
      break;
    case "new-run":
      store.openNewRun();
      break;
    case "guided":
      store.load(guidedSession(store.pageGame, wineCellarExample));
      break;
    case "wiki":
      openWiki();
      break;
    case "settings":
    case "credits":
      store.openDrawer(what);
  }
}

export function Title() {
  const store = useStore();
  const { save, past } = useSnap();
  const still = !useAnim();
  const state = save.kind === "ok" ? save.envelope.state : null;
  const run: TitleRun | null = state === null ? null : { act: state.run.act, day: state.run.day, hp: state.run.hp, maxHp: state.run.maxHp, hard: state.run.difficulty === "hard", over: state.screen.screen === "over" ? state.screen.result : null };
  const note = save.kind === "stale" ? { rows: 1, node: <div className="serif small">This save was made by a different version of the game.</div> } : save.kind === "otherVariant" ? { rows: 2, node: <OtherVariant saved={save.saved} /> } : null;
  return <TitlePage run={run} past={past} still={still} behind={<Night still={still} />} press={(what) => pressTitle(store, what)} note={note} />;
}
