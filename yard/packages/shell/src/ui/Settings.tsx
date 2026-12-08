// The shell's settings drawer (SPEC §7.11; game.ts `Settings`): replay speed, motion, names under glyphs, whether runs
// are recorded, the skin for a game with more than one, and the way back to the title, so it is reachable mid-run.
// Settings are the game's (`yard.<ns>.settings`).

import type { ReactNode } from "react";
import type { Settings as SettingsT } from "../game.ts";
import { useSnap, useStore } from "../app/context.tsx";
import { Drawer } from "./Drawer.tsx";

const SPEEDS: readonly { readonly v: SettingsT["speed"]; readonly label: string }[] = [
  { v: "normal", label: "NORMAL" },
  { v: "fast", label: "FAST" },
  { v: "instant", label: "INSTANT" },
];

// The stage's motion (BRIEF 5.16's three levels): off (reduced), light, and lively past it; or as the system says.
const MOTIONS: readonly { readonly v: SettingsT["motion"]; readonly label: string }[] = [
  { v: "system", label: "AS THE SYSTEM SAYS" },
  { v: "reduced", label: "OFF" },
  { v: "full", label: "LIGHT" },
  { v: "lively", label: "LIVELY" },
];

/** What a run's record holds and does not (BRIEF 5.13): the player is told, and can turn it off. */
export const RECORD_NOTE = "Each run's play is recorded to improve the game: the cards, the choices, the times. An anonymous id, no personal data. Off: nothing is sent.";

function Group(props: { readonly title: string; readonly note?: string | undefined; readonly children: ReactNode }) {
  return (
    <fieldset className="col" style={{ gap: 8, border: 0, borderTop: "var(--stroke-hair) solid var(--line)", margin: 0, padding: "12px 0 0" }}>
      <legend className="display" style={{ padding: "0 6px 0 0", fontSize: "var(--fs-sm)" }}>
        {props.title}
      </legend>
      {props.note !== undefined && <span className="small">{props.note}</span>}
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

const ON_OFF = [
  { v: "on", label: "ON" },
  { v: "off", label: "OFF" },
] as const;

export function Settings() {
  const store = useStore();
  const snap = useSnap();
  const s = snap.shell.settings;
  const set = (patch: Partial<SettingsT>) => store.send({ kind: "settings", patch });
  const skins = store.game.skin.skins;
  const skinNow = store.game.skin.pick(null, s.skin).id;
  return (
    <Drawer title="SETTINGS" kind="settings">
      <div className="col" style={{ gap: 18, marginTop: 8 }}>
        <Group title="REPLAY SPEED" note="How fast each step plays out. Instant shows the end at once.">
          <Choice name="speed" options={SPEEDS} value={s.speed} onPick={(v) => set({ speed: v })} />
        </Group>
        <Group title="MOTION" note="Off keeps every number and stamp, and drops shakes, knockback and slides.">
          <Choice name="motion" options={MOTIONS} value={s.motion} onPick={(v) => set({ motion: v })} />
        </Group>
        <Group title="NAMES" note="Prints each glyph's name under it, for a player who wants words.">
          <Choice name="labels" options={ON_OFF} value={s.labels ? "on" : "off"} onPick={(v) => set({ labels: v === "on" })} />
        </Group>
        <Group title="RECORD RUNS" note={RECORD_NOTE}>
          <Choice name="record" options={ON_OFF} value={s.record ? "on" : "off"} onPick={(v) => set({ record: v === "on" })} />
        </Group>
        {skins.length > 1 && (
          <Group title="LOOK">
            <Choice name="skin" options={skins.map((k) => ({ v: k.id, label: k.title.toUpperCase() }))} value={skinNow} onPick={(v) => v !== skinNow && switchSkin(() => set({ skin: v }))} />
          </Group>
        )}
        {snap.obs !== null && (
          <Group title="ELSEWHERE" note={snap.shell.mode === "run" ? "The run is saved after every action. CONTINUE on the title returns to this moment." : undefined}>
            <button type="button" data-control="to-title" onClick={() => store.send({ kind: "title" })} style={{ alignSelf: "flex-start" }}>
              TITLE
            </button>
          </Group>
        )}
      </div>
    </Drawer>
  );
}

/** Saves the skin and reloads the page without a `?skin=` that would override it; the skin is chosen at start-up. */
function switchSkin(save: () => void): void {
  save();
  const url = new URL(globalThis.location.href);
  url.searchParams.delete("skin");
  globalThis.location.replace(url.toString());
}
