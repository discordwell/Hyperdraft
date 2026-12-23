// The one drawer, on the title and over the game: what can be switched here does something here.

import { RECORD_NOTE } from "../../../packages/protocol/src/runlog/words.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { pageNow } from "./window.ts";

function Switch(props: { readonly name: string; readonly label: string; readonly on: boolean; readonly onPick: (on: boolean) => void }) {
  return (
    <div className="row" role="radiogroup" aria-label={props.label} style={{ gap: 8, alignItems: "center" }}>
      <span className="display" style={{ minWidth: 130 }}>{props.label}</span>
      {([true, false] as const).map((v) => (
        <button key={String(v)} type="button" role="radio" aria-checked={props.on === v} data-selected={props.on === v ? "true" : undefined} data-setting={`${props.name}-${v ? "on" : "off"}`} onClick={() => props.onPick(v)}>
          {v ? "On" : "Off"}
        </button>
      ))}
    </div>
  );
}

export function Menu() {
  const store = useStore();
  const { shell, obs } = useSnap();
  const { sound, record } = shell.settings;
  /** The drawer goes, and the page shows it. */
  const shows = (what: "how" | "lesson") => () => {
    store.send({ kind: "drawer", open: null });
    pageNow()?.[what]?.();
  };
  return (
    <div className="col sa-menu" style={{ gap: 16, marginTop: 8, alignItems: "flex-start" }}>
      <style>{".sa-menu button,.sa-menu .display{text-transform:none;letter-spacing:normal}"}</style>
      <Switch name="sound" label="Sound" on={sound} onPick={(on) => store.send({ kind: "settings", patch: { sound: on } })} />
      {obs !== null && (
        <>
          <button type="button" data-control="how" onClick={shows("how")}>How a turn goes</button>
          {pageNow()?.lesson && <button type="button" data-control="lesson" onClick={shows("lesson")}>The first lesson again</button>}
          <button type="button" data-control="to-title" onClick={() => store.send({ kind: "title" })}>Back to the title</button>
          <span className="small">The run is saved after every order.</span>
        </>
      )}
      <Switch name="record" label="Record runs" on={record} onPick={(on) => store.send({ kind: "settings", patch: { record: on } })} />
      <span className="small">{RECORD_NOTE}</span>
    </div>
  );
}
