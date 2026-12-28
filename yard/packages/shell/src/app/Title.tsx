// The shell's title page, for a game that gives none (game.ts `Views.title`): the game's title and its hook in one
// sentence, the ways to begin (Starts.tsx: Continue with where the saved run stands, Regular, Hard, Tutorial), and under
// them, smaller, what is no beginning: the ending of a run that is over, SETTINGS, RULES for a game with terms, and CREDITS
// for a game with credits. A save this build cannot load says why in one line; its profile is kept.
// A game that still has a new-run page of its own (game.ts `Views.newRun`) is led there by NEW RUN, in the place of
// Regular and Hard.

import type { ReactNode } from "react";
import { PHONE } from "../theme/css.ts";
import { QUIET } from "../ui/Again.tsx";
import { TipButton } from "../ui/Button.tsx";
import { CREDITS_DRAWER, CREDITS_TIP } from "../ui/Credits.tsx";
import { HardRules, HardSteps } from "../ui/Harder.tsx";
import { LastRuns, StreakLine } from "../ui/Past.tsx";
import { SETTINGS_TIP, rulesWord, useRulesTip } from "../ui/RunBar.tsx";
import { SaveRefused } from "../ui/SaveRefused.tsx";
import { SoundButton } from "../ui/Sound.tsx";
import { Stressed } from "../ui/Stressed.tsx";
import { openWiki } from "../wiki/store.ts";
import { useForm } from "./box.ts";
import { useSnap, useStore } from "./context.tsx";
import { RecordNotice } from "./NewRun.tsx";
import { StartButton, useStarts } from "./Starts.tsx";
import { startsHere } from "./starts.ts";
import { SETTINGS_DRAWER } from "./store.ts";

/** The title's size on a phone, where the desk's 56 px would take a third of the page's height. */
const PHONE_TITLE = 40;
/** A control that begins nothing: quieter than the ways to begin. */
const SMALL = { ...QUIET, fontSize: "inherit" } as const;

/** `more`: controls of the game's own, after the shell's. `newRunSays` false: NEW RUN says nothing more when pointed at, for a game whose line under its name stands where that would open. */
export function Title(props: { readonly more?: ReactNode; readonly newRunSays?: false }) {
  const store = useStore();
  const snap = useSnap();
  const words = store.game.words, says = useRulesTip(store.game);
  const save = snap.shell.save;
  const phone = useForm() === "phone";
  const hook =
    words.hook === null ? null : (
      <p data-words="story" style={{ margin: 0, maxWidth: 560, fontSize: phone ? "var(--fs-md)" : "var(--fs-lg)" }}>
        <Stressed line={words.hook} />
      </p>
    );
  // His wins in a row and his last runs (session/past.ts), for a browser that finished a run; nothing for a new one.
  const past = store.past.last.length === 0 ? null : (
    <div className={phone ? "row" : "col"} data-region="past" style={{ gap: phone ? PHONE.gap : 2, alignItems: "center", flexWrap: "nowrap", alignSelf: phone ? "flex-start" : "center" }}>
      <StreakLine style={phone ? { fontSize: "var(--fs-sm)" } : undefined} />
      <LastRuns />
    </div>
  );
  const { onward, regular, hard, tutorial, ending } = useStarts();
  const newRun = { "data-control": "new-run", "data-move-on": "new-run", onClick: () => store.send({ kind: "newRunPage" }), children: "NEW RUN" };
  const begins = (
    <div className="col" data-region="starts" style={{ gap: phone ? PHONE.gap : 10, alignItems: "stretch", width: phone ? 340 : 440 }}>
      {onward !== null && <StartButton way={onward} style={{ fontSize: phone ? "var(--fs-lg)" : "var(--fs-xl)", padding: phone ? "4px 12px" : "10px 16px" }} />}
      {startsHere(store) ? (
        <>
          <StartButton way={regular} />
          <StartButton way={hard} />
          <HardSteps />
          {!phone && <HardRules />}
        </>
      ) : props.newRunSays === false ? (
        <button type="button" {...newRun} />
      ) : (
        <TipButton words={{ title: "New run", line: "Choose how hard, then start a run from the beginning." }} {...newRun} />
      )}
      {tutorial !== null && <StartButton way={tutorial} />}
    </div>
  );
  const signs = (
    <div className="row" style={{ gap: PHONE.gap, justifyContent: "center" }}>
      <SoundButton row style={SMALL} />
      <TipButton words={SETTINGS_TIP} data-control="settings" style={SMALL} onClick={() => store.send({ kind: "drawer", open: SETTINGS_DRAWER })}>
        SETTINGS
      </TipButton>
      {words.terms !== undefined && (
        <TipButton words={says} data-control="rules" style={SMALL} onClick={() => openWiki()}>
          {rulesWord(store.game)}
        </TipButton>
      )}
      {(words.credits ?? []).length > 0 && (
        <TipButton words={CREDITS_TIP} data-control="credits" style={SMALL} onClick={() => store.send({ kind: "drawer", open: CREDITS_DRAWER })}>
          CREDITS
        </TipButton>
      )}
      {props.more}
    </div>
  );
  // Where the ending does not fit beside them, the signs come under it all together: on a phone RULES stood alone in a line of its own (a player by hand, 2026-12-27).
  const rest = (
    <div className="row" style={{ gap: PHONE.gap, justifyContent: "center", fontSize: "var(--fs-md)" }}>
      {ending !== null && <StartButton way={ending} style={SMALL} />}
      {signs}
    </div>
  );
  // Read before the first run begins, for a browser that has recorded none (as one game had it first).
  const notice = startsHere(store) && <RecordNotice holds style={phone ? { textAlign: "left" } : undefined} />;
  const stale = save.kind === "stale" ? <SaveRefused save={save} /> : null;
  // On a phone, held landscape: the title, its hook and any word on the save at the left, the controls in a column at
  // the right, so the page is two short columns and not one tall one.
  if (phone)
    return (
      <div data-region="title" className="row" style={{ position: "absolute", inset: 0, alignItems: "center", justifyContent: "center", flexWrap: "nowrap", gap: 32, padding: PHONE.edge }}>
        <div className="col" style={{ flex: "1 1 0", maxWidth: 440, gap: 12 }}>
          <h1 style={{ fontSize: PHONE_TITLE, lineHeight: 1 }}>{words.title}</h1>
          {hook}
          {past}
          {startsHere(store) && <HardRules most={2} />}
          {stale}
          {notice}
        </div>
        <div className="col" style={{ gap: PHONE.gap, width: 340, flex: "none" }}>
          {begins}
          {rest}
        </div>
      </div>
    );
  return (
    <div data-region="title" className="col" style={{ position: "absolute", inset: 0, alignItems: "center", justifyContent: "center", gap: 18, padding: 24, textAlign: "center" }}>
      <h1 style={{ fontSize: "var(--fs-title)", lineHeight: 1 }}>{words.title}</h1>
      {hook}
      {begins}
      {rest}
      {past}
      {stale}
      {notice}
    </div>
  );
}
