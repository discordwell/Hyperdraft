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


/** Two fists held out to be read, four fingers each and the thumbs folded under: how a deckhand has it tattooed. */
export function Knuckles({ w }: { readonly w: number }) {
  const words = TITLE.split(" ");
  return (
    <svg className="hf-knuckles" viewBox="0 0 1000 292" width={w} height={w * 0.292} role="img" aria-label={TITLE}>
      <defs>
        <linearGradient id="kn-skin" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#c79a90" /><stop offset="0.16" stopColor="#f1dacd" /><stop offset="0.55" stopColor="#e6c5b8" /><stop offset="0.86" stopColor="#bd8a83" /><stop offset="1" stopColor="#82495a" /></linearGradient>
        <linearGradient id="kn-under" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#7c4452" /><stop offset="0.5" stopColor="#b98580" /><stop offset="1" stopColor="#5c2a3e" /></linearGradient>
        <linearGradient id="kn-side" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#3d1527" stopOpacity="0.62" /><stop offset="0.2" stopColor="#3d1527" stopOpacity="0" /><stop offset="0.76" stopColor="#3d1527" stopOpacity="0" /><stop offset="1" stopColor="#3d1527" stopOpacity="0.72" /></linearGradient>
        <linearGradient id="kn-back" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#1a2a2a" stopOpacity="0" /><stop offset="0.5" stopColor="#6d4350" /><stop offset="1" stopColor="#96636a" /></linearGradient>
        <filter id="kn-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7" /></filter>
        <filter id="kn-ink" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="0.8" /></filter>
      </defs>
      {words.map((word, side) => <Fist key={word} word={word} left={side === 0} at={side === 0 ? 24 : 528} />)}
    </svg>
  );
}
const FINGERS = [{ w: 104, top: 44, long: 142 }, { w: 112, top: 30, long: 160 }, { w: 107, top: 36, long: 154 }, { w: 92, top: 56, long: 132 }] as const;
/** One of them, seen from in front. `left`: it stands on the left, so its thumb is at its right. */
function Fist({ word, left, at }: { readonly word: string; readonly left: boolean; readonly at: number }) {
  // From the little finger to the first for the one on the left, and the other way round for its fellow.
  const order = left ? [...FINGERS].reverse() : [...FINGERS];
  const r = dealt(`fist ${word}`);
  let x = at;
  const all = order.map((f) => { const l = x; x += f.w + 1.5; return { ...f, l }; });
  const wide = x - at;
  const m = (v: number): number => (left ? at + v : at + wide - v);
  const thumb = smooth([[m(wide + 14), 150], [m(wide + 20), 196], [m(wide - 20), 246], [m(wide - 110), 266], [m(wide - 196), 262], [m(wide - 222), 238], [m(wide - 204), 214], [m(wide - 120), 210], [m(wide - 52), 186], [m(wide - 24), 142]]);
  return (
    <g>
      <path d={smooth([[at + 26, -30], [at + wide - 26, -30], [at + wide - 4, 60], [at + wide - 20, 100], [at + 20, 100], [at + 4, 60]])} fill="url(#kn-back)" />
      <ellipse cx={at + wide / 2} cy={256} rx={wide * 0.5} ry={24} fill="#0a100f" opacity="0.55" filter="url(#kn-soft)" />
      {all.map((f, i) => {
        const [a, b, bottom] = [f.l + 2, f.l + f.w - 2, f.top + f.long];
        const c = (a + b) / 2;
        const under = smooth([[a + 5, bottom - 16], [b - 5, bottom - 16], [b - 3, bottom + 22], [b - 18, bottom + 44], [a + 18, bottom + 44], [a + 3, bottom + 22]]);
        const face = smooth([[a + 9, f.top + 12], [c, f.top - 3], [b - 9, f.top + 12], [b, f.top + 50], [b - 3, bottom - 32], [b - 9, bottom - 5], [c, bottom + 3], [a + 9, bottom - 5], [a + 3, bottom - 32], [a, f.top + 50]]);
        return (
          <g key={i}>
            <path d={under} fill="url(#kn-under)" stroke="#3a1426" strokeWidth="2" />
            <path d={face} fill="url(#kn-skin)" stroke="#4a1c30" strokeWidth="2.2" />
            <path d={face} fill="url(#kn-side)" />
            <ellipse cx={c - 6} cy={f.top + 17} rx={f.w * 0.24} ry={8} fill="#fff8f2" opacity="0.5" filter="url(#kn-soft)" />
            <path d={`M${c - 24} ${bottom - 15}q24 ${5 + r() * 4} 48 0M${c - 17} ${bottom - 23}q17 ${3 + r() * 3} 34 0`} fill="none" stroke="#7c4452" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
            <text x={c} y={f.top + f.long * 0.5 + 34} textAnchor="middle" transform={`rotate(${(r() - 0.5) * 5} ${c} ${f.top + 80})`} fontFamily="var(--font-display)" fontWeight="700" fontSize="98" fill="#1d3a4c" opacity="0.9" filter="url(#kn-ink)">{word[i]}</text>
          </g>
        );
      })}
      <path d={thumb} fill="#0a100f" opacity="0.5" filter="url(#kn-soft)" transform="translate(0 9)" />
      <path d={thumb} fill="url(#kn-skin)" stroke="#4a1c30" strokeWidth="2.4" />
      <path d={smooth([[m(wide - 204), 224], [m(wide - 176), 220], [m(wide - 170), 236], [m(wide - 180), 252], [m(wide - 206), 250], [m(wide - 214), 238]])} fill="#f6e6dc" stroke="#9a666a" strokeWidth="1.6" />
      <path d={`M${m(wide - 96)} 222q${left ? -5 : 5} 18 ${left ? 3 : -3} 36M${m(wide - 86)} 221q${left ? -4 : 4} 16 ${left ? 3 : -3} 32`} fill="none" stroke="#7c4452" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
    </g>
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
      <Her box={box} body={STARTER_BODY} stand={{ x: w * 0.5, y: h * (phone ? 0.56 : 0.56), w: w * 0.92 }} />
      <div className="hf-title">
        <Knuckles w={phone ? w * 0.52 : Math.min(860, w * 0.52)} />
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
