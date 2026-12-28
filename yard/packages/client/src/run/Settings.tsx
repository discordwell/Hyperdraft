// Settings (SPEC §7.11): volume per bus, replay speed, motion, names, the size of the words,
// and on iOS whether sound plays with the mute switch on. The wiki link and
// the way back to the title sit here too, so both are reachable mid-run.
// It is the form printed inside a pad (docs/yard/four-dollars/frame.md, "Settings"), let down in front of the page and
// filled in by hand: a loudness is ten boxes and so many pencilled full, a choice is a word with a red ring round it.

import type { CSSProperties } from "react";
import { useState } from "react";
import { SURE_MS } from "../../../shell/src/app/starts.ts";
import { RECORD_NOTE } from "@yard/protocol";
import type { Settings as SettingsT, Volumes } from "../shared/session/save.ts";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { skin } from "../shared/theme/skin.ts";
import { useFrameNow } from "../shared/layout/phone.ts";
import { useCornerRoom } from "../shared/ui/Corner.tsx";
import { Sheet } from "../shared/ui/Drawer.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { openWiki } from "../shared/wiki/store.ts";
import { givesUpOf } from "./starts.ts";
import { startLessons } from "./teach/course.ts";
import NAVY from "./pocket/navy.webp";
import PAPER from "./pocket/paper.webp";
import STAPLES from "./pocket/staples.webp";
import TACK from "./pocket/tack.webp";
import "./style.ts";

const BUSES: readonly { readonly bus: keyof Volumes; readonly label: string }[] = [
  { bus: "master", label: "MASTER" },
  { bus: "music", label: "MUSIC" },
  { bus: "ambience", label: "AMBIENCE" },
  { bus: "effects", label: "EFFECTS" },
  { bus: "ui", label: "INTERFACE" },
];

const SPEEDS: readonly { readonly v: SettingsT["speed"]; readonly label: string }[] = [
  { v: "normal", label: "NORMAL" },
  { v: "fast", label: "FAST" },
  { v: "instant", label: "INSTANT" },
];

// The words are the shell's (packages/shell/src/ui/settings.ts), so the same thing is called the same in every game.
const TEXTS: readonly { readonly v: SettingsT["text"]; readonly label: string }[] = [
  { v: "normal", label: "NORMAL" },
  { v: "large", label: "LARGE" },
  { v: "largest", label: "LARGEST" },
];

const MOTIONS: readonly { readonly v: SettingsT["motion"]; readonly label: string }[] = [
  { v: "system", label: "AS THE SYSTEM SAYS" },
  { v: "reduced", label: "REDUCED" },
  // The stage's two levels of motion (stage/level.ts; the owner, 2026-12-07, BRIEF 5.16): light, and lively past it.
  { v: "full", label: "LIGHT" },
  { v: "lively", label: "LIVELY" },
];

type AudioSessionNavigator = Navigator & { audioSession?: { type: string } };

type Option<T extends string> = { readonly v: T; readonly label: string };

const ON_OFF: readonly Option<"on" | "off">[] = [
  { v: "on", label: "ON" },
  { v: "off", label: "OFF" },
];

/** The sheet as it is drawn on the desk, in its own pixels: one to one on a page 1728 by 934, smaller on a smaller one. */
const SHEET = { w: 812, h: 900, of: 940 } as const;

/** Ten boxes to a loudness, the box and what lies between two of them: a hand's scribble in each, the same one every time. */
const BOXES = 10;
const PITCH = 40;

const scribbles: Readonly<Record<string, readonly string[]>> = Object.fromEntries(
  BUSES.map((b, row) => {
    let s = 77 + row * 1031;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const one = (x: number) => Array.from({ length: 5 }, (_, k) => `M${(x + 3 + k * 6 + r() * 2).toFixed(1)} ${(29 - r() * 3).toFixed(1)}L${(x + 11 + k * 6 + r() * 3).toFixed(1)} ${(3 + r() * 3).toFixed(1)}`).join("");
    return [b.bus, Array.from({ length: BOXES }, (_, i) => one(i * PITCH))];
  }),
);

/**
 * One loudness. The boxes are the picture; over them lies the browser's own slider, unseen, a box wide at its thumb and
 * one box longer at its left, so that a press on a box fills up to it and a pull past the first empties them all.
 */
function Loudness(props: { readonly bus: keyof Volumes; readonly label: string; readonly value: number; readonly onChange: (v: number) => void }) {
  const full = Math.round(props.value * BOXES);
  return (
    <label className="pad-row" data-loudness={full}>
      <span className="pad-lab">{props.label}</span>
      <span className="pad-boxes">
        <svg viewBox={`0 0 ${BOXES * PITCH} 34`} aria-hidden="true">
          {scribbles[props.bus]!.map((d, i) => (
            <g key={i}>
              <rect x={i * PITCH + 1.5} y={1.5} width={31} height={31} />
              {i < full && <path d={d} />}
            </g>
          ))}
        </svg>
        <input type="range" min={0} max={1} step={1 / BOXES} value={full / BOXES} data-volume={props.bus} aria-label={`${props.label} volume`} onChange={(e) => props.onChange(Number(e.currentTarget.value))} />
      </span>
    </label>
  );
}

/** One choice: its words in a row, the red pencil round the one that holds. What it does is the tooltip of its name and of each of them. */
function Choice<T extends string>(props: { readonly name: string; readonly title: string; readonly note?: string; /** The key that does the same, as its tooltip shows it. */ readonly keyed?: string; readonly options: readonly Option<T>[]; readonly value: T; readonly onPick: (v: T) => void }) {
  const tip = useTip({ page: null, title: props.title, line: props.note ?? "", ...(props.keyed === undefined ? {} : { key: props.keyed }) });
  return (
    <div className="pad-row">
      <span className="pad-lab" {...(props.note === undefined ? {} : tip)}>
        {props.title}
      </span>
      <div className="pad-words" role="radiogroup" aria-label={props.name} data-many={props.options.length > 3 ? "true" : undefined}>
        {props.options.map((o) => (
          <button key={o.v} type="button" role="radio" {...(props.note === undefined ? {} : tip)} aria-checked={props.value === o.v} data-setting={`${props.name}-${o.v}`} onClick={() => props.onPick(o.v)}>
            {o.label}
            {props.value === o.v && (
              <svg className="pad-ring" viewBox="0 0 100 54" preserveAspectRatio="none" aria-hidden="true">
                <path d="M8 30C4 10 40 3 62 5S99 16 96 30 70 50 44 49 3 44 6 24" vectorEffect="non-scaling-stroke" />
              </svg>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Settings() {
  const store = useStore();
  const snap = useSnap();
  const frame = useFrameNow();
  const s = snap.settings;
  const nav: AudioSessionNavigator | undefined = typeof navigator === "undefined" ? undefined : (navigator as AudioSessionNavigator);
  const inRun = snap.obs !== null && snap.mode === "run";
  const phone = frame?.form === "phone";
  const k = frame === null || phone ? 1 : Math.min(frame.size.h, 900) / SHEET.of;
  // The corner's signs lie over its binding, the menu's own among them: the press that let the pad down draws it up.
  const corner = useCornerRoom();
  const lesson = useTip({ page: null, title: "TUTORIAL", line: `Six turns that show you how to play, in about three minutes.${inRun ? " Your run waits where it is." : ""}` });
  // The run on the page, and when he was asked whether he gives it up: the press after that does it, as on the title.
  const run = snap.obs?.run;
  const over = snap.obs?.screen.view === "over";
  const [asked, setAsked] = useState<number | null>(null);
  const givesUp = useTip({ page: null, title: "GIVE UP", line: "The run ends here and counts as lost. It asks before it does." });
  const giveUp = (e: { readonly timeStamp: number }): void => {
    if (asked === null) setAsked(e.timeStamp);
    else if (e.timeStamp - asked >= SURE_MS) store.giveUp();
  };
  // On a phone, where nothing has room under the foot, it stands beside its button in place of the foot's other words.
  const asks =
    asked === null || run === undefined ? null : (
      <span className="pad-say pad-asks" role="alert">
        {givesUpOf(run, store.givesUp()?.ends ?? 0)}.
      </span>
    );
  const title = useTip({ page: null, title: "TITLE", line: "The run is saved after every action. CONTINUE on the title returns to this moment." });
  const at: CSSProperties = phone ? {} : { width: SHEET.w, height: SHEET.h, right: 40 * k, transform: `scale(${k})` };
  return (
    <Sheet title="SETTINGS" kind="settings" className="pad-let">
      <div className="pad" data-pad={phone ? "phone" : "desk"} style={at}>
        <i className="pad-under" />
        <i className="pad-under" data-second="true" />
        <i className="pad-paper" style={{ backgroundImage: `url(${PAPER})` }} />
        <div className="pad-top" style={{ backgroundImage: `url(${NAVY})`, ...(corner === null ? {} : { paddingRight: `calc((${corner} - ${phone ? 0 : 40 * k}px) / ${k} + 8px)` }) }}>
          <i className="pad-tack" style={{ backgroundImage: `url(${TACK})` }} />
          <h2>SETTINGS</h2>
          <button type="button" onClick={() => store.openDrawer(null)} aria-label="Close">
            ✕
          </button>
          <i className="pad-tack" style={{ backgroundImage: `url(${TACK})` }} />
          <i className="pad-staples" style={{ backgroundImage: `url(${STAPLES})` }} />
        </div>
        <div className="pad-form" data-drawer-body="true">
          <div className="pad-part">
            {BUSES.map((b) => (
              <Loudness key={b.bus} bus={b.bus} label={b.label} value={s.volumes[b.bus]} onChange={(v) => store.setSettings({ volumes: { ...s.volumes, [b.bus]: v }, ...(v > s.volumes[b.bus] ? { sound: true } : {}) })} />
            ))}
            {nav?.audioSession !== undefined && (
              <label className="pad-row pad-say">
                <input
                  type="checkbox"
                  checked={s.playWhenMuted}
                  onChange={(e) => {
                    const on = e.currentTarget.checked;
                    if (nav.audioSession !== undefined) nav.audioSession.type = on ? "playback" : "auto";
                    store.setSettings({ playWhenMuted: on });
                  }}
                />
                Play sound when the mute switch is on
              </label>
            )}
          </div>
          <div className="pad-part">
            <Choice name="speed" title="REPLAY SPEED" note="How fast each step plays out. Instant shows the end at once." options={SPEEDS} value={s.speed} onPick={(v) => store.setSettings({ speed: v })} />
            <Choice name="motion" title="MOTION" note="Reduced turns off the shaking and sliding. Every number still shows." options={MOTIONS} value={s.motion} onPick={(v) => store.setSettings({ motion: v })} />
            <Choice name="labels" title="SYMBOL NAMES" note="Shows each symbol's name under it during a case." keyed="N" options={ON_OFF} value={s.labels ? "on" : "off"} onPick={(v) => store.setSettings({ labels: v === "on" })} />
            <Choice name="text" title="TEXT" note="How large the words are. Signs and numbers stay as they are." options={TEXTS} value={s.text} onPick={(v) => store.setSettings({ text: v })} />
          </div>
          {/* 2026-12-06, the owner (BRIEF 5.13): "Are you tracking analytics for the game, tracking to see what players do?" The
              player is told what is recorded and can turn it off. */}
          <div className="pad-part">
            <Choice name="record" title="RECORD RUNS" options={ON_OFF} value={s.record ? "on" : "off"} onPick={(v) => store.setSettings({ record: v === "on" })} />
            <p className="pad-say">{RECORD_NOTE}</p>
          </div>
          <div className="pad-foot" data-asks={asks !== null || undefined}>
            {/* In a phone's fight the corner has no room for it (shared/ui/Corner.tsx). */}
            {phone && snap.screen === "encounter" && (
              <button type="button" data-control="casebook" onClick={() => store.openDrawer("casebook")}>
                CASEBOOK
              </button>
            )}
            {snap.obs !== null && (
              <button type="button" data-control="prologue" onClick={() => store.replayPrologue()}>
                PROLOGUE
              </button>
            )}
            {snap.obs !== null && (
              <button type="button" data-control="tips-again" onClick={() => store.clearTaught()}>
                SHOW NOTES AGAIN
              </button>
            )}
            {snap.mode !== "guided" && (
              <button type="button" data-control="lessons" {...lesson} onClick={() => startLessons(store, inRun ? "run" : "title")}>
                TUTORIAL
              </button>
            )}
            <button type="button" data-control="wiki" onClick={() => openWiki("/how")}>
              THE WIKI
            </button>
            {!phone && snap.obs !== null && (
              <button type="button" data-control="keys" onClick={() => store.openDrawer("help")}>
                KEYS
              </button>
            )}
            {inRun && !over && (
              <span className="pad-ends">
                <button type="button" data-control="give-up" {...givesUp} aria-pressed={asked !== null} onClick={giveUp}>
                  GIVE UP
                </button>
                {phone && asks}
              </span>
            )}
            {snap.obs !== null && (
              <button type="button" data-control="to-title" {...(inRun ? title : {})} onClick={() => store.toTitle()}>
                TITLE
              </button>
            )}
          </div>
          {!phone && asks}
        </div>
      </div>
    </Sheet>
  );
}
