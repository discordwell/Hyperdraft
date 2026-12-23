// The shell's title page, for a game that gives none (game.ts `Views.title`): the game's title and its hook in one
// sentence, CONTINUE when the slot holds a run this build loads (with where it stands, in a game that says it: game.ts
// `goesOn`), NEW RUN (which comes first over a run that is won: going-on.ts), the first lesson for a game with one (game.ts
// `lesson`), SETTINGS, RULES for a game with terms, and CREDITS for a game with credits. A save this build cannot load says
// why in one line; its profile is kept.

import type { ReactNode } from "react";
import { PHONE } from "../theme/css.ts";
import { TipButton } from "../ui/Button.tsx";
import { RULES_TIP, SETTINGS_TIP } from "../ui/RunBar.tsx";
import { LastRuns, StreakLine } from "../ui/Past.tsx";
import { SaveRefused } from "../ui/SaveRefused.tsx";
import { openWiki } from "../wiki/store.ts";
import { CREDITS_DRAWER, CREDITS_TIP } from "../ui/Credits.tsx";
import { useForm } from "./box.ts";
import { useSnap, useStore } from "./context.tsx";
import { goingOn } from "./going-on.ts";
import { SETTINGS_DRAWER } from "./store.ts";
import { LESSON_LABEL, askLesson, lessonTip } from "../lesson/play.ts";

/** The title's size on a phone, where the desk's 56 px would take a third of the page's height. */
const PHONE_TITLE = 40;

/** `more`: controls of the game's own, after the shell's. */
export function Title(props: { readonly more?: ReactNode }) {
  const store = useStore();
  const snap = useSnap();
  const words = store.game.words;
  const save = snap.shell.save;
  const phone = useForm() === "phone";
  const hook =
    words.hook === null ? null : (
      <p data-words="story" style={{ margin: 0, maxWidth: 560, fontSize: phone ? "var(--fs-md)" : "var(--fs-lg)" }}>
        {words.hook.split(/(\*[^*]+\*)/g).map((part, index) =>
          index % 2 ? <em key={index}>{part.slice(1, -1)}</em> : part
        )}
      </p>
    );
  // His wins in a row and his last runs (session/past.ts), for a browser that finished a run; nothing for a new one.
  const past = store.past.last.length === 0 ? null : (
    <div className={phone ? "row" : "col"} data-region="past" style={{ gap: phone ? PHONE.gap : 2, alignItems: "center", flexWrap: "nowrap", alignSelf: phone ? "flex-start" : "center" }}>
      <StreakLine style={phone ? { fontSize: "var(--fs-sm)" } : undefined} />
      <LastRuns />
    </div>
  );
  const going = goingOn(save);
  const at = going?.first === true ? store.goesOnAt() : null;
  const onward = going !== null && (
    <TipButton words={going.words} data-control="continue" data-move-on="continue" onClick={() => store.send({ kind: "continue" })}>
      {going.label}
      {at !== null && <small data-region="goes-on">{at}</small>}
    </TipButton>
  );
  const controls = (
    <div className="col" style={{ gap: phone ? PHONE.gap : 10, alignItems: "stretch", minWidth: 240, marginTop: phone ? 0 : 12 }}>
      {going?.first === true && onward}
      <TipButton words={{ title: "New run", line: "Choose how hard, then start a run from the beginning." }} data-control="new-run" data-move-on="new-run" onClick={() => store.send({ kind: "newRunPage" })}>
        NEW RUN
      </TipButton>
      {going?.first === false && onward}
      {!phone && past}
      {store.game.lesson !== undefined && (
        <TipButton words={lessonTip(store)} data-control="lesson" onClick={() => askLesson(store)}>
          {LESSON_LABEL}
        </TipButton>
      )}
      <TipButton words={SETTINGS_TIP} data-control="settings" onClick={() => store.send({ kind: "drawer", open: SETTINGS_DRAWER })}>
        SETTINGS
      </TipButton>
      {words.terms !== undefined && (
        <TipButton words={RULES_TIP} data-control="rules" onClick={() => openWiki()}>
          RULES
        </TipButton>
      )}
      {(words.credits ?? []).length > 0 && (
        <TipButton words={CREDITS_TIP} data-control="credits" onClick={() => store.send({ kind: "drawer", open: CREDITS_DRAWER })}>
          CREDITS
        </TipButton>
      )}
      {props.more}
    </div>
  );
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
          {stale}
        </div>
        {controls}
      </div>
    );
  return (
    <div data-region="title" className="col" style={{ position: "absolute", inset: 0, alignItems: "center", justifyContent: "center", gap: 18, padding: 24, textAlign: "center" }}>
      <h1 style={{ fontSize: "var(--fs-title)", lineHeight: 1 }}>{words.title}</h1>
      {hook}
      {controls}
      {stale}
    </div>
  );
}
