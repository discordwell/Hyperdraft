// Settings (SPEC §7.11): volume per bus, replay speed, motion, margin notes,
// and on iOS whether sound plays with the mute switch on. The wiki link and
// the way back to the title sit here too, so both are reachable mid-run.

import type { ReactNode } from "react";
import type { Settings as SettingsT, Volumes } from "../shared/session/save.ts";
import { useSnap, useStore } from "../shared/app/context.tsx";
import type { SkinId } from "../shared/theme/skin.ts";
import { skin } from "../shared/theme/skin.ts";
import { Drawer } from "../shared/ui/Drawer.tsx";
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

const MOTIONS: readonly { readonly v: SettingsT["motion"]; readonly label: string }[] = [
  { v: "system", label: "AS THE SYSTEM SAYS" },
  { v: "reduced", label: "REDUCED" },
  // The stage's two levels of motion (stage/level.ts; the owner, 2026-12-07, BRIEF 5.16): light, and lively past it.
  { v: "full", label: "LIGHT" },
  { v: "lively", label: "LIVELY" },
];

const SKIN_CHOICES: readonly { readonly v: SkinId; readonly label: string }[] = [
  { v: "B", label: "B · PULP COVER" },
  { v: "A", label: "A · INK AND PAPER" },
];

/** Saves the skin and reloads the page without a `?skin=` that would override it; the skin is chosen at start-up. */
function switchSkin(save: () => void): void {
  save();
  const url = new URL(globalThis.location.href);
  url.searchParams.delete("skin");
  globalThis.location.replace(url.toString());
}

/**
 * What a run's record holds and does not, in the words the wiki uses too (packages/wiki, "Recording"); and the line the
 * new-run screen shows once, before a browser's first run (NewRun.tsx). Proposed for the owner's approval in
 * docs/design/brand.md ("Recording runs"), 2026-12-08 (docs/yard/site/DESIGN.md 4.4).
 */
export const RECORD_NOTE = "Each run is recorded without a name, to tune the game: the cards, the choices, the times and the size of the window. A random id is kept in this browser. Off: nothing is sent.";
export const RECORD_NOTICE = "Runs are recorded without a name, to tune the game: the cards, the choices, the times. Turn it off in Settings.";

type AudioSessionNavigator = Navigator & { audioSession?: { type: string } };

function Group(props: { readonly title: string; readonly note?: string; readonly children: ReactNode }) {
  return (
    <fieldset className="col" style={{ gap: 8, border: 0, borderTop: "var(--stroke-hair) solid var(--paper)", margin: 0, padding: "12px 0 0" }}>
      <legend className="kicker" style={{ padding: "0 6px 0 0" }}>
        {props.title}
      </legend>
      {props.note !== undefined && <span className="serif small">{props.note}</span>}
      {props.children}
    </fieldset>
  );
}

function Choice<T extends string>(props: { readonly name: string; readonly options: readonly { readonly v: T; readonly label: string }[]; readonly value: T; readonly onPick: (v: T) => void }) {
  return (
    <div className="row" role="radiogroup" aria-label={props.name} style={{ gap: 6 }}>
      {props.options.map((o) => (
        <button key={o.v} type="button" role="radio" aria-checked={props.value === o.v} data-selected={props.value === o.v ? "true" : undefined} data-setting={`${props.name}-${o.v}`} onClick={() => props.onPick(o.v)} style={{ fontSize: "var(--fs-md)" }}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Settings() {
  const store = useStore();
  const snap = useSnap();
  const s = snap.settings;
  const nav: AudioSessionNavigator | undefined = typeof navigator === "undefined" ? undefined : (navigator as AudioSessionNavigator);
  const inRun = snap.obs !== null && snap.mode === "run";
  return (
    <Drawer title="SETTINGS" kind="settings">
      <div className="col" style={{ gap: 18, marginTop: 8 }}>
        <Group title="VOLUME">
          {BUSES.map((b) => (
            <label key={b.bus} className="row" style={{ justifyContent: "space-between", alignItems: "center", flexWrap: "nowrap", gap: 10 }}>
              <span className="display" style={{ width: 96 }}>
                {b.label}
              </span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={s.volumes[b.bus]}
                data-volume={b.bus}
                aria-label={`${b.label} volume`}
                style={{ flex: 1, accentColor: "var(--spot)" }}
                onChange={(e) => store.setSettings({ volumes: { ...s.volumes, [b.bus]: Number(e.currentTarget.value) } })}
              />
              <span className="num" style={{ width: 40, textAlign: "right" }}>
                {Math.round(s.volumes[b.bus] * 100)}
              </span>
            </label>
          ))}
          {nav?.audioSession !== undefined && (
            <label className="row serif" style={{ alignItems: "center", gap: 8 }}>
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
        </Group>
        <Group title="REPLAY SPEED" note="How fast each step plays out. Instant shows the end at once.">
          <Choice name="speed" options={SPEEDS} value={s.speed} onPick={(v) => store.setSettings({ speed: v })} />
        </Group>
        <Group title="MOTION" note="Reduced keeps every number and stamp, and drops shakes, knockback and slides.">
          <Choice name="motion" options={MOTIONS} value={s.motion} onPick={(v) => store.setSettings({ motion: v })} />
        </Group>
        <Group title="NAMES" note="Prints each symbol's name under it on the case screen, for a player who wants words. Key N.">
          <Choice
            name="labels"
            options={[
              { v: "on", label: "ON" },
              { v: "off", label: "OFF" },
            ]}
            value={s.labels ? "on" : "off"}
            onPick={(v) => store.setSettings({ labels: v === "on" })}
          />
        </Group>
        {/* 2026-12-06, the owner (BRIEF 5.13): "Are you tracking analytics for the game, tracking to see what players do?" The
            player is told what is recorded and can turn it off. */}
        <Group title="RECORD RUNS" note={RECORD_NOTE}>
          <Choice
            name="record"
            options={[
              { v: "on", label: "ON" },
              { v: "off", label: "OFF" },
            ]}
            value={s.record ? "on" : "off"}
            onPick={(v) => store.setSettings({ record: v === "on" })}
          />
        </Group>
        <Group title="LOOK" note="The pulp cover or the first ink-and-paper look. The page reloads; the run is kept.">
          <Choice name="skin" options={SKIN_CHOICES} value={skin.id} onPick={(v) => v !== skin.id && switchSkin(() => store.setSettings({ skin: v }))} />
        </Group>
        {snap.obs !== null && (
          <Group title="THE STORY" note="The run's opening panels again, and the pencil notes that teach each new thing once.">
            <div className="row" style={{ gap: 6 }}>
              <button type="button" data-control="prologue" onClick={() => store.replayPrologue()}>
                PROLOGUE
              </button>
              <button type="button" data-control="tips-again" onClick={() => store.clearTaught()}>
                SHOW TIPS AGAIN
              </button>
            </div>
          </Group>
        )}
        <Group title="ELSEWHERE">
          <a href={skin.wikiHref} target="_blank" rel="noreferrer" className="link" style={{ fontSize: "var(--fs-lg)" }}>
            THE WIKI
          </a>
          {snap.obs !== null && (
            <button type="button" data-control="to-title" onClick={() => store.toTitle()} style={{ alignSelf: "flex-start" }}>
              TITLE
            </button>
          )}
          {inRun && <span className="serif small">The run is saved after every action. CONTINUE on the title returns to this moment.</span>}
        </Group>
      </div>
    </Drawer>
  );
}
