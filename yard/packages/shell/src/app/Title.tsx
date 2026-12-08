// The shell's title page, for a game that gives none (game.ts `Views.title`): the game's title and its hook in one
// sentence, CONTINUE when the slot holds a run this build loads, NEW RUN and SETTINGS. A save this build cannot load
// says why in one line; its profile is kept.

import { useSnap, useStore } from "./context.tsx";
import { SETTINGS_DRAWER } from "./store.ts";

export function Title() {
  const store = useStore();
  const snap = useSnap();
  const words = store.game.words;
  const save = snap.shell.save;
  return (
    <div data-region="title" className="col" style={{ position: "absolute", inset: 0, alignItems: "center", justifyContent: "center", gap: 18, padding: 24, textAlign: "center" }}>
      <h1 style={{ fontSize: "var(--fs-title)", lineHeight: 1 }}>{words.title}</h1>
      {words.hook !== null && (
        <p data-words="story" style={{ margin: 0, maxWidth: 560, fontSize: "var(--fs-lg)" }}>
          {words.hook}
        </p>
      )}
      <div className="col" style={{ gap: 10, alignItems: "stretch", minWidth: 240, marginTop: 12 }}>
        {save.kind === "ok" && (
          <button type="button" data-control="continue" data-move-on="continue" onClick={() => store.send({ kind: "continue" })}>
            CONTINUE
          </button>
        )}
        <button type="button" data-control="new-run" data-move-on="new-run" onClick={() => store.send({ kind: "newRunPage" })}>
          NEW RUN
        </button>
        <button type="button" data-control="settings" onClick={() => store.send({ kind: "drawer", open: SETTINGS_DRAWER })}>
          SETTINGS
        </button>
      </div>
      {save.kind === "stale" && (
        <p className="small" data-save-stale="true" style={{ margin: 0 }}>
          Save not loaded: {save.why}.
        </p>
      )}
    </div>
  );
}
