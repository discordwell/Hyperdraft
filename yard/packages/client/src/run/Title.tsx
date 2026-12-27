// The title once the game has come (TitlePage.tsx draws it): its facts from the save, and the night behind it, Augie on
// Lantern Row in 3D (stage/title.tsx), or the same picture flat in a browser with no 3D.

import { useEffect, useMemo, useSyncExternalStore } from "react";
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
import type { Press } from "./TitlePage.tsx";
import TITLE_FLAT from "./title-flat.webp";
import { TitlePage, TitleStill, frontChoice } from "./TitlePage.tsx";
import { titleTellers } from "./Tellers.tsx";
import { LastRuns } from "./kept/LastRuns.tsx";
import { hardDoes } from "./hard-does.ts";
import type { TitleRun } from "./starts.ts";
import { firstTime, givesUpOf, tellerIn } from "./starts.ts";
import { titleComes } from "./title-key.ts";
import { slotEnvelope } from "../shared/session/save.ts";
import { useForm } from "../shared/layout/phone.ts";
import { startLessons } from "./teach/course.ts";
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

/** The night behind the title. */
export function Night(props: { readonly still: boolean }) {
  return unavailable() ? <TitleStill sharp={TITLE_FLAT} /> : <Street still={props.still} />;
}

/**
 * A saved run of another variant than the page plays (BUILD.md V1: a save loads under no other variant): a plain
 * sentence naming it, and a way to open it, which loads the page under its variant.
 */
function OtherVariant(props: { readonly saved: TuningName }) {
  const store = useStore();
  const phone = useForm() === "phone";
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
      <a href={href} data-control="open-variant" {...(phone ? { className: "link", style: { display: "flex", alignItems: "center", gap: 14, padding: "8px 16px", fontSize: "var(--fs-xl)", border: "var(--stroke-hair) solid var(--paper)", textDecoration: "none", minHeight: "var(--tap-min)" } } : frontChoice(true))}>
        CONTINUE IT
      </a>
    </>
  );
}

/** What he pressed last here: it is the lit one while what it leads to is on its way (shared/app/hold.ts). */
let last: Press | null = null;

/** What each of the title's buttons does. */
export function pressTitle(store: Store, what: Press): void {
  last = what;
  switch (what) {
    case "continue":
      store.continueRun();
      break;
    case "regular":
    case "hard":
      store.startRun(what);
      break;
    case "tutorial":
      startLessons(store, "title");
      break;
    case "wiki":
      openWiki();
      break;
    case "settings":
    case "credits":
      store.openDrawer(what);
      break;
    default:
      store.callWitness(what);
  }
}

/** The title. */
export function Front() {
  const store = useStore();
  const snap = useSnap();
  const { save, past, profile, coming } = snap;
  const waits = useSyncExternalStore(store.drawn.subscribe, store.drawn.waits, store.drawn.waits);
  const still = !useAnim();
  useEffect(() => titleComes(store.getSnapshot().session > 0), [store]);
  const state = save.kind === "ok" ? save.envelope.state : null;
  const run: TitleRun | null = state === null ? null : { act: state.run.act, day: state.run.day, hp: state.run.hp, maxHp: state.run.maxHp, hard: state.run.difficulty === "hard", teller: tellerIn(state.run.tuning), over: state.screen.screen === "over" ? state.screen.result : null };
  const note = save.kind === "stale" ? { rows: 1, node: <div className="serif small">This save was made by a different version of the game.</div> } : save.kind === "otherVariant" ? { rows: 2, node: <OtherVariant saved={save.saved} /> } : null;
  const slot = slotEnvelope(save), open = slot !== null && slot.state.screen.screen !== "over" ? slot.state.run : null;
  const givesUp = open !== null ? givesUpOf(open, store.givesUp()?.ends ?? 0) : save.kind === "stale" ? givesUpOf(null, 0) : null;
  const hard = useMemo(() => hardDoes(store.pageGame.content), [store]);
  const tellers = useMemo(() => titleTellers({ profile, past }), [profile, past]);
  return <TitlePage run={run} past={past} fresh={firstTime(snap)} givesUp={givesUp} tellers={tellers} records={store.recordNotice} hard={hard} press={(what) => pressTitle(store, what)} sound={snap.settings.sound} onSound={() => store.setSettings({ sound: !snap.settings.sound })} pressed={coming ?? (waits ? last : null)} note={note} runs={<LastRuns />} still={still} behind={<Night still={still} />} />;
}
