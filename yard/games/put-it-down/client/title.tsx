// The first page: one stands before the piano. Its maker's name in gold on the black board is the game's, and the keys under it are what
// can be done: the shell's title page (packages/shell/src/app/Title.tsx) in this game's own frame. What each press does is the shell's.

import type { ReactNode } from "react";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { GoesOn } from "../../../packages/shell/src/app/GoesOn.tsx";
import { goingOn } from "../../../packages/shell/src/app/going-on.ts";
import { SETTINGS_DRAWER } from "../../../packages/shell/src/app/store.ts";
import { LESSON_LABEL, LESSON_TIP, playLesson } from "../../../packages/shell/src/lesson/play.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { LastRuns, StreakLine } from "../../../packages/shell/src/ui/Past.tsx";
import { RULES_TIP, SETTINGS_TIP } from "../../../packages/shell/src/ui/RunBar.tsx";
import { SaveRefused } from "../../../packages/shell/src/ui/SaveRefused.tsx";
import { openWiki } from "../../../packages/shell/src/wiki/store.ts";
import type { Props } from "./parts.tsx";
import { INK } from "./skin.tsx";

/** Which white keys have a black one at their right, from C on. */
const SHARP = [true, true, false, true, true, true, false] as const;

type Item = { readonly control: string; readonly tip: { readonly title: string; readonly line: string }; readonly says: ReactNode; readonly go: () => void; readonly first?: boolean };

const CSS = `
.pid-white { position: absolute; bottom: 0; top: 0; border: none !important; border-radius: 0 0 9px 9px !important; margin: 0; padding: 0 8px 26px !important; min-width: 0 !important; display: flex; align-items: flex-end; justify-content: center; background: linear-gradient(180deg, ${INK.bone} 0, ${INK.ivory} 14%, ${INK.ivory} 90%, ${INK.bone} 91%, #b9ac93 100%) !important; box-shadow: inset -2px 0 0 #b9ac93, inset 2px 0 0 #fff6; color: ${INK.lacquer} !important; transition: transform 70ms ease-out, filter 90ms; }
button.pid-white:hover { filter: brightness(1.06); transform: translateY(5px); }
button.pid-white:active { transform: translateY(13px); filter: brightness(0.94); }
.pid-first { background: linear-gradient(180deg, ${INK.bone} 0, ${INK.lamp} 14%, ${INK.lamp} 90%, ${INK.ochre} 91%, ${INK.brass} 100%) !important; }
`;

export function TitlePage({ box: { size } }: Props) {
  const store = useStore();
  const snap = useSnap();
  const phone = useForm() === "phone";
  const { words } = store.game;
  const { save } = snap.shell;
  const going = goingOn(save);
  const onward: Item | null = going === null ? null : { control: "continue", tip: going.words, says: <>{going.label}<GoesOn going={going} /></>, go: () => store.send({ kind: "continue" }), first: going.first };
  const items: readonly Item[] = [
    ...(onward?.first === true ? [onward] : []),
    { control: "new-run", tip: { title: "New run", line: "Choose how hard, then start a run from the beginning." }, says: "NEW RUN", go: () => store.send({ kind: "newRunPage" }), first: onward?.first !== true },
    ...(onward?.first === false ? [onward] : []),
    ...(store.game.lesson === undefined ? [] : [{ control: "lesson", tip: LESSON_TIP, says: LESSON_LABEL, go: () => playLesson(store) }]),
    { control: "settings", tip: SETTINGS_TIP, says: "SETTINGS", go: () => store.send({ kind: "drawer", open: SETTINGS_DRAWER }) },
    { control: "rules", tip: RULES_TIP, says: "RULES", go: () => openWiki() },
  ];
  const { w, h } = size;
  const keys = phone ? 9 : 13;
  const each = w / keys;
  const deep = Math.round(h * (phone ? 0.36 : 0.27));
  const board = Math.round(h * (phone ? 0.26 : 0.19));
  const from = Math.floor((keys - items.length) / 2);
  const type = phone ? 15 : 21;
  return (
    <div data-region="title" style={{ position: "absolute", inset: 0, overflow: "hidden", background: INK.lacquer }}>
      <style>{CSS}</style>
      <div aria-hidden="true" style={{ position: "absolute", left: 0, top: 0 }}><Art artKey="bg/title" w={w} h={h - deep - board + 8} /></div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: deep, height: board, background: `linear-gradient(180deg, #34323c 0, ${INK.lacquer} 9%, #221f29 60%, ${INK.lacquer} 100%)`, borderTop: `3px solid #4a4852`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: phone ? 4 : 10, textAlign: "center" }}>
        <h1 className="display" style={{ margin: 0, fontSize: phone ? 34 : 74, lineHeight: 1, letterSpacing: "0.14em", color: INK.lamp }}>{words.title}</h1>
        {words.hook !== null && <p data-words="story" style={{ margin: 0, maxWidth: phone ? 560 : 900, fontSize: phone ? 14 : 20, lineHeight: 1.25, color: INK.bone }}>{words.hook}</p>}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: deep, borderTop: `5px solid ${INK.rust}` }}>
        {Array.from({ length: keys }, (_, i) => {
          const item = items[i - from];
          const place = { left: i * each, width: each + 0.5, fontSize: type, lineHeight: 1.15 } as const;
          return item === undefined ? <span key={i} aria-hidden="true" className="pid-white" style={place} /> : <TipButton key={item.control} words={item.tip} data-control={item.control} data-move-on={item.control === "new-run" || item.control === "continue" ? item.control : undefined} onClick={item.go} className={`pid-white${item.first === true ? " pid-first" : ""}`} style={place}><span style={{ display: "block", textAlign: "center" }}>{item.says}</span></TipButton>;
        })}
        {Array.from({ length: keys - 1 }, (_, i) => SHARP[i % 7] && <span key={i} aria-hidden="true" style={{ position: "absolute", left: (i + 1) * each - each * 0.3, top: 0, width: each * 0.6, height: "50%", borderRadius: "0 0 6px 6px", background: `linear-gradient(180deg, ${INK.lacquer} 0 80%, #3b3942 86%, ${INK.lacquer} 100%)`, boxShadow: "3px 5px 7px rgb(0 0 0 / 0.45), inset 3px 0 0 #4a4852", pointerEvents: "none" }} />)}
      </div>
      <div data-region="past" style={{ position: "absolute", left: 24, top: 20, color: INK.ivory }}>{store.past.last.length > 0 && <><StreakLine /><LastRuns /></>}{save.kind === "stale" && <SaveRefused save={save} />}</div>
    </div>
  );
}
