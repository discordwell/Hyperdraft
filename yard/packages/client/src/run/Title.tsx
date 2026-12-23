// The title once the game has come (TitlePage.tsx draws it): its facts from the save, and the night behind it, Augie on
// Lantern Row in 3D (stage/title.tsx), or the same picture flat in a browser with no 3D.

import type { ReactNode } from "react";
import type { TuningName } from "@yard/core";
import { unavailable } from "../../../shell/src/cinema/available.ts";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { useLater } from "../shared/app/later.tsx";
import { TITLE_PICTURE } from "../shared/app/parts.ts";
import { artIdOf } from "../shared/assets/catalog.ts";
import { castFigure } from "../shared/assets/resolve.ts";
import type { Store } from "../shared/app/store.ts";
import { openWiki } from "../shared/wiki/store.ts";
import { hasBody } from "../stage/made.ts";
import { useAnim } from "./parts.tsx";
import type { Press, TitleRun } from "./TitlePage.tsx";
import TITLE_FLAT from "./title-flat.webp";
import { TitleBackdrop, TitlePage, TitleStill } from "./TitlePage.tsx";
import { lessonsOwed, startLessons } from "./teach/course.ts";
import { variantShown } from "./variant.ts";

/** Who stands in the doorway behind Augie: who ended the last run, by the paintings he wears; nobody after a won one, or for someone who has no body. */
function useBehindHim(): string | null {
  const by = useSnap().profile.beatenBy;
  if (by === undefined) return null;
  const id = artIdOf(castFigure(by.enemy, by.cast, new Set()) ?? by.enemy);
  return hasBody(id) ? id : null;
}

/** The picture in 3D, over its still until it has come. */
function Street(props: { readonly still: boolean }) {
  // The page's errands bring it, after the first scene's place (fetch-ahead.ts).
  const world = useLater(TITLE_PICTURE, false);
  const behind = useBehindHim();
  return (
    <>
      <TitleStill />
      {world !== null && <world.Harrow still={props.still} at={behind} />}
    </>
  );
}

/** The night behind the title and the new run: one picture, which goes on from one to the other. */
export function Night(props: { readonly still: boolean }) {
  return unavailable() ? <TitleStill sharp={TITLE_FLAT} /> : <Street still={props.still} />;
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
      if (lessonsOwed(store.getSnapshot())) startLessons(store, "newRun");
      else store.openNewRun();
      break;
    case "guided":
      startLessons(store, "title");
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
