// Before a run. She lies in the dark, and the name of the game stands where sailors have it: across eight knuckles.

import type { CSSProperties } from "react";
import { RECORD_NOTICE } from "../../../packages/protocol/src/runlog/words.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { SETTINGS_DRAWER } from "../../../packages/shell/src/app/store.ts";
import { SaveRefused } from "../../../packages/shell/src/ui/SaveRefused.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { openWiki } from "../../../packages/shell/src/wiki/store.ts";
import { STARTER_BODY } from "./start.ts";
import type { Difficulty } from "../rules/types.ts";
import { Her } from "./her-layer.tsx";
import { Mark } from "./marks.tsx";
import type { Props } from "./parts.tsx";
import { Opener, SoundSwitch, Water, isPhone } from "./parts.tsx";
import { dealt, smooth } from "./shapes.ts";
import { TITLE, TITLE_WORDS } from "./words.ts";


/** Eight fingers over a rail, a letter on each. */
export function Knuckles({ w }: { readonly w: number }) {
  const letters = [...TITLE.replace(" ", "")];
  const lengths = [150, 168, 172, 152, 152, 172, 168, 150];
  return (
    <svg className="hf-knuckles" viewBox="0 0 1000 250" width={w} height={w * 0.25} role="img" aria-label={TITLE}>
      <defs>
        <linearGradient id="kn-side" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#5d2c3d" /><stop offset="0.16" stopColor="#b98583" /><stop offset="0.42" stopColor="#efd6c8" /><stop offset="0.66" stopColor="#dcb3a8" /><stop offset="0.88" stopColor="#935a63" /><stop offset="1" stopColor="#40182a" /></linearGradient>
        <linearGradient id="kn-down" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#14211f" stopOpacity="1" /><stop offset="0.2" stopColor="#2a1620" stopOpacity="0.5" /><stop offset="0.42" stopColor="#2a1620" stopOpacity="0" /><stop offset="0.82" stopColor="#43142b" stopOpacity="0" /><stop offset="1" stopColor="#2a0f1c" stopOpacity="0.85" /></linearGradient>
        <linearGradient id="kn-rail" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#8a9a96" /><stop offset="0.3" stopColor="#4a5b59" /><stop offset="1" stopColor="#0f1817" /></linearGradient>
        <filter id="kn-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5" /></filter>
        <filter id="kn-ink" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="0.7" /></filter>
      </defs>
      <rect x="-10" y="168" width="1020" height="34" rx="5" fill="url(#kn-rail)" />
      {letters.map((letter, i) => {
        const r = dealt(`knuckle ${i}`);
        const x = 58 + i * 104 + (i > 3 ? 72 : 0);
        const long = (lengths[i] ?? 160) + 46;
        const lean = (i % 4 - 1.5) * 1.6 + r();
        const half = 47;
        const d = smooth([[x - half + 3, 0], [x - half, 60], [x - half + 5, 118], [x - half + 2, long - 40], [x - half * 0.62, long - 7], [x, long], [x + half * 0.62, long - 7], [x + half - 2, long - 40], [x + half - 5, 118], [x + half, 60], [x + half - 3, 0]]);
        return (
          <g key={i} transform={`rotate(${lean} ${x} 0)`}>
            <path d={d} fill="#0b1211" opacity="0.6" filter="url(#kn-soft)" transform="translate(5 9)" />
            <path d={d} fill="url(#kn-side)" />
            <path d={d} fill="url(#kn-down)" />
            <path d={`M${x - 27} 127q27 ${8 + r() * 5} 54 0M${x - 22} 135q22 ${6 + r() * 4} 44 0`} fill="none" stroke="#6f3244" strokeWidth="2.4" strokeLinecap="round" opacity="0.55" />
            <ellipse cx={x - 7} cy={150} rx="15" ry="7" fill="#fff6ee" opacity="0.35" filter="url(#kn-soft)" />
            <text x={x} y={108} textAnchor="middle" fontFamily="var(--font-display)" fontWeight="700" fontSize="84" fill="#26303f" opacity="0.88" filter="url(#kn-ink)">{letter}</text>
          </g>
        );
      })}
    </svg>
  );
}

export function Title({ box, model, send }: Props) {
  const store = useStore();
  const { save } = model.shell;
  const { sure } = model.local;
  const phone = isPhone(box);
  const { w, h } = box.size;
  // The run that ended on this page is kept, but there is nothing in it to go on with.
  const saved = save.kind === "ok" && store.lastStep()?.ended == null;
  const start = (difficulty: Difficulty): void => send({ kind: "newRun", difficulty, variant: null });
  const press = (difficulty: Difficulty): void => (saved ? send({ kind: "local", msg: { m: "sure", difficulty } }) : start(difficulty));
  return (
    <div className="hf" data-form={box.form ?? "desk"} data-page="title" style={{ width: w, height: h } as CSSProperties}>
      <Water tone="dark" />
      <Her box={box} body={STARTER_BODY} stand={{ x: w * 0.5, y: h * (phone ? 0.58 : 0.555), w: w * 1.02 }} />
      <div className="hf-title">
        <Knuckles w={phone ? w * 0.6 : Math.min(980, w * 0.62)} />
        <p className="hf-hook">{TITLE_WORDS.hook}</p>
        {sure !== null ? (
          <div className="hf-ways">
            <p data-ask="true">{TITLE_WORDS.sure}</p>
            <button type="button" className="hf-go" onClick={() => send({ kind: "local", msg: { m: "sure", difficulty: null } })}>{TITLE_WORDS.no}</button>
            <button type="button" className="hf-plain hf-hurts" data-control="start-anyway" onClick={() => start(sure)}>{TITLE_WORDS.yes}</button>
          </div>
        ) : (
          <div className="hf-ways">
            {saved && <Way words={TITLE_WORDS.go} control="continue" first onClick={() => send({ kind: "continue" })} />}
            <span className="hf-new"><small>{TITLE_WORDS.fresh}</small><span>{(["hard", "regular"] as const).map((d) => <Way key={d} words={TITLE_WORDS[d]} control={`new-${d}`} first={!saved && d === "hard"} onClick={() => press(d)} row={model.profile.rows[d].now} />)}</span></span>
            <Way words={TITLE_WORDS.wiki} control="wiki" onClick={() => openWiki()} />
          </div>
        )}
        {save.kind === "stale" && <SaveRefused save={save} />}
        {store.recordNotice && <p className="hf-notice">{RECORD_NOTICE}</p>}
      </div>
      <span className="hf-corner"><SoundSwitch model={model} send={send} /><Opener words={TITLE_WORDS.settings} mark="settings" control="settings" onClick={() => send({ kind: "drawer", open: SETTINGS_DRAWER })} /></span>
    </div>
  );
}

function Way({ words, control, first = false, row = 0, onClick }: { readonly words: { readonly title: string; readonly line: string }; readonly control: string; readonly first?: boolean; readonly row?: number; readonly onClick: () => void }) {
  return <button type="button" className={first ? "hf-go" : "hf-plain"} {...useTip(words)} data-control={control} onClick={onClick}>{words.title}{row > 0 && <small>{row}</small>}{first && <Mark name="go" size={18} />}</button>;
}
