// The one drawer, on the title and over the game: what can be set here does something here, and stays set.

import { RECORD_NOTE } from "../../../packages/protocol/src/runlog/words.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { fillScreen, useFilled } from "../../../packages/shell/src/app/screen.ts";
import type { Settings } from "../../../packages/shell/src/game.ts";
import { openWiki } from "../../../packages/shell/src/wiki/store.ts";
import { lettered } from "../play/grid/board/letters.js";
import { Lever, LEVERS, Throw } from "./levers.tsx";
import { pageNow } from "./window.ts";

const CSS = `
.sa-menu{display:grid;gap:18px;margin-top:10px;font-size:16px}
.sa-menu section{display:grid;gap:10px;align-content:start}
.sa-menu button{font-size:18px;line-height:1.1;padding:8px 14px;min-height:38px}
.sa-menu .sa-go button{text-align:left}
.sa-menu small{font-size:clamp(14px,1.2vw,16px);line-height:1.3;color:#d3dbe8}
[data-region="drawer-menu"] [data-control="rules"]{display:none}
[data-region="drawer-menu"]:has(.sa-run) h2{font-size:0!important}[data-region="drawer-menu"]:has(.sa-run) h2::after{content:"Menu";font-size:26px;text-transform:none}
/* On a phone all of it stands on one page, in two columns, also in the largest letters: each has one of its rows in either, and what is wide has both. */
[data-sheet] .sa-menu{grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:0 18px;margin-top:0;padding:10px 14px 6px}[data-sheet] .sa-menu section:not(.sa-go){display:contents}
[data-sheet] .sa-menu .lv-row{grid-template-columns:auto minmax(0,1fr);order:1;grid-column:1}[data-sheet] .sa-menu .lv-row>span:first-child{width:min-content;min-width:52px}
[data-sheet] .sa-menu .lv-row:has([data-setting^=screen],[data-setting=room],[data-setting^=record]){grid-column:2}[data-sheet] .sa-menu .lv-row:has([data-setting=ship],[data-setting=room]){order:2}[data-sheet] .sa-menu .lv-row:has([data-setting^=pace],[data-setting^=record]){order:3}
[data-sheet] .sa-menu :is(.lv-row:has(.lv-three),.sa-go,.lv-row~small){order:4;grid-column:1/-1}[data-sheet] .sa-menu .lv-row~small{order:5;line-height:1.2}
[data-sheet] .sa-menu .sa-go{display:flex;flex-wrap:wrap;gap:3px}[data-sheet] .sa-menu .sa-go button{flex:auto;min-height:44px;padding:0 10px;text-align:center}[data-sheet] .sa-menu .sa-go small{flex-basis:100%;line-height:1.2}
`;

const ON = [{ v: true, label: "On" }, { v: false, label: "Off" }] as const;
/** The shell's own words for it, on every game of it (packages/shell/src/ui/settings.ts). */
const TEXT = [{ v: "normal", label: "Normal" }, { v: "large", label: "Large" }, { v: "largest", label: "Largest" }] as const;
const PACE = [{ v: "normal", label: "Heavy" }, { v: "fast", label: "Quick" }] as const;

const SHEET = lettered(LEVERS + CSS);

export function Menu() {
  const store = useStore();
  const { shell, obs } = useSnap();
  const { sound, effects, music, speed, text, record } = shell.settings;
  /** Null where the browser has no full screen to give, as on an iPhone. */
  const filled = useFilled();
  const set = (patch: Partial<Settings>): void => void store.send({ kind: "settings", patch });
  /** The drawer goes, and the page shows it. */
  const shows = (what: "how" | "lesson") => () => {
    store.send({ kind: "drawer", open: null });
    pageNow()?.[what]?.();
  };
  return (
    <div className={`sa-menu lv-plate${obs === null ? "" : " sa-run"}`}>
      <style>{SHEET}</style>
      <section>
        <Throw name="sound" label="Sound" ways={ON} is={sound} onPick={(on) => set({ sound: on })} />
        <Lever name="ship" label="Ship" is={effects} onPick={(v) => set({ effects: v })} />
        <Lever name="room" label="Engines" is={music} onPick={(v) => set({ music: v })} />
        <Throw name="pace" label="A turn plays" ways={PACE} is={speed === "normal" ? "normal" : "fast"} onPick={(v) => set({ speed: v })} />
        <Throw name="text" label="Text" ways={TEXT} is={text} onPick={(v) => set({ text: v })} />
        {filled !== null && <Throw name="screen" label="Full screen" ways={ON} is={filled} onPick={fillScreen} />}
      </section>
      {obs !== null && (
        <section className="sa-go">
          <button type="button" data-control="to-title" onClick={() => store.send({ kind: "title" })}>Back to the title</button>
          <button type="button" data-control="how" onClick={shows("how")}>Signs</button>
          {pageNow()?.lesson && <button type="button" data-control="lesson" onClick={shows("lesson")}>Tutorial</button>}
          <button type="button" data-control="wiki" onClick={() => openWiki()}>Rules</button>
          {shell.mode === "run" && <small>The run is saved after every order.</small>}
        </section>
      )}
      <section>
        <Throw name="record" label="Record runs" ways={ON} is={record} onPick={(on) => set({ record: on })} />
        <small>{RECORD_NOTE}</small>
      </section>
    </div>
  );
}
