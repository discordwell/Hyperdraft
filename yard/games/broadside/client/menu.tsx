// The one drawer, on the title and over the game: what can be set here does something here, and stays set.

import { RECORD_NOTE } from "../../../packages/protocol/src/runlog/words.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import type { Settings } from "../../../packages/shell/src/game.ts";
import { openWiki } from "../../../packages/shell/src/wiki/store.ts";
import { pageNow } from "./window.ts";

const CSS = `
.sa-menu{display:grid;gap:18px;margin-top:10px;font-size:16px}
.sa-menu section{display:grid;gap:10px;align-content:start}
.sa-menu .sa-row{display:grid;grid-template-columns:112px 1fr;gap:10px;align-items:center;min-height:36px}
.sa-menu .sa-row>span:first-child{font:600 18px/1.1 var(--font-display)}
.sa-menu .sa-two{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.sa-menu button{font-size:18px;line-height:1.1;padding:8px 14px;min-height:38px}
.sa-menu .sa-go button{text-align:left}
.sa-menu small{font-size:clamp(14px,1.2vw,16px);line-height:1.3;color:var(--game-pale)}
.sa-menu input[type=range]{width:100%;height:32px;margin:0;accent-color:var(--game-first);cursor:pointer}
[data-region="drawer-menu"] [data-control="rules"]{display:none}
[data-region="drawer-menu"]:has(.sa-run) h2{font-size:0!important}[data-region="drawer-menu"]:has(.sa-run) h2::after{content:"Menu";font-size:26px;text-transform:none}
[data-sheet] .sa-menu.sa-run{grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);grid-template-rows:auto 1fr;gap:10px 22px}[data-sheet] .sa-menu .sa-go{grid-column:2;grid-row:1/3}
[data-sheet] .sa-menu{gap:10px;margin-top:4px}[data-sheet] .sa-menu section{gap:7px}[data-sheet] .sa-menu .sa-row{grid-template-columns:92px 1fr}[data-sheet] .sa-menu button{min-height:44px}
`;

type Way<T> = { readonly v: T; readonly label: string };
const ON: readonly Way<boolean>[] = [{ v: true, label: "On" }, { v: false, label: "Off" }];
const PACE: readonly Way<"normal" | "fast">[] = [{ v: "normal", label: "Heavy" }, { v: "fast", label: "Quick" }];

function Two<T extends boolean | string>(props: { readonly name: string; readonly label: string; readonly ways: readonly Way<T>[]; readonly is: T; readonly onPick: (v: T) => void }) {
  return (
    <div className="sa-row" role="radiogroup" aria-label={props.label}>
      <span>{props.label}</span>
      <span className="sa-two">
        {props.ways.map((w) => (
          <button key={w.label} type="button" role="radio" aria-checked={props.is === w.v} data-selected={props.is === w.v ? "true" : undefined} data-setting={`${props.name}-${w.label.toLowerCase()}`} onClick={() => props.onPick(w.v)}>
            {w.label}
          </button>
        ))}
      </span>
    </div>
  );
}

function Loud(props: { readonly name: string; readonly label: string; readonly is: number; readonly onPick: (v: number) => void }) {
  return (
    <label className="sa-row">
      <span>{props.label}</span>
      <input type="range" min={0} max={100} step={5} value={Math.round(props.is * 100)} data-setting={props.name} onChange={(e) => props.onPick(Number(e.currentTarget.value) / 100)} />
    </label>
  );
}

export function Menu() {
  const store = useStore();
  const { shell, obs } = useSnap();
  const { sound, effects, music, speed, record } = shell.settings;
  const set = (patch: Partial<Settings>): void => void store.send({ kind: "settings", patch });
  /** The drawer goes, and the page shows it. */
  const shows = (what: "how" | "lesson") => () => {
    store.send({ kind: "drawer", open: null });
    pageNow()?.[what]?.();
  };
  return (
    <div className={`sa-menu${obs === null ? "" : " sa-run"}`}>
      <style>{CSS}</style>
      <section>
        <Two name="sound" label="Sound" ways={ON} is={sound} onPick={(on) => set({ sound: on })} />
        <Loud name="ship" label="Ship" is={effects} onPick={(v) => set({ effects: v })} />
        <Loud name="room" label="Engines" is={music} onPick={(v) => set({ music: v })} />
        <Two name="pace" label="A turn plays" ways={PACE} is={speed === "normal" ? "normal" : "fast"} onPick={(v) => set({ speed: v })} />
      </section>
      {obs !== null && (
        <section className="sa-go">
          <button type="button" data-control="to-title" onClick={() => store.send({ kind: "title" })}>Back to the title</button>
          <button type="button" data-control="how" onClick={shows("how")}>How a turn goes</button>
          {pageNow()?.lesson && <button type="button" data-control="lesson" onClick={shows("lesson")}>The first lesson again</button>}
          <button type="button" data-control="wiki" onClick={() => openWiki()}>Rules</button>
          <small>The run is saved after every order.</small>
        </section>
      )}
      <section>
        <Two name="record" label="Record runs" ways={ON} is={record} onPick={(on) => set({ record: on })} />
        <small>{RECORD_NOTE}</small>
      </section>
    </div>
  );
}
