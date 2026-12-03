// Settings (SPEC §7.11): volume per bus, replay speed, motion, margin notes.

import type { Volumes } from "../shared/session/save.ts";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { Drawer } from "../shared/ui/Drawer.tsx";

const BUSES: readonly (keyof Volumes)[] = ["master", "music", "ambience", "effects", "ui"];

export function Settings() {
  const store = useStore();
  const s = useSnap().settings;
  return (
    <Drawer title="SETTINGS" kind="settings">
      <div className="col">
        {BUSES.map((b) => (
          <label key={b} className="row" style={{ justifyContent: "space-between" }}>
            <span className="display">{b}</span>
            <input type="range" min={0} max={1} step={0.05} value={s.volumes[b]} onChange={(e) => store.setSettings({ volumes: { ...s.volumes, [b]: Number(e.currentTarget.value) } })} />
          </label>
        ))}
        <div className="display">REPLAY SPEED</div>
        <div className="row">
          {(["normal", "fast", "instant"] as const).map((sp) => (
            <button type="button" key={sp} data-selected={s.speed === sp ? "true" : undefined} onClick={() => store.setSettings({ speed: sp })}>
              {sp}
            </button>
          ))}
        </div>
        <div className="display">MOTION</div>
        <div className="row">
          {(["system", "reduced", "full"] as const).map((m) => (
            <button type="button" key={m} data-selected={s.motion === m ? "true" : undefined} onClick={() => store.setSettings({ motion: m })}>
              {m === "system" ? "as the system says" : m}
            </button>
          ))}
        </div>
        <div className="display">MARGIN NOTES</div>
        <div className="row">
          <button type="button" data-selected={s.marginNotes ? "true" : undefined} onClick={() => store.setSettings({ marginNotes: !s.marginNotes })}>
            {s.marginNotes ? "ON" : "OFF"}
          </button>
          <button type="button" onClick={() => store.setSettings({ notesSeen: [] })}>
            RESET MARGIN NOTES
          </button>
        </div>
        <button type="button" onClick={() => store.toTitle()}>
          TITLE
        </button>
      </div>
    </Drawer>
  );
}
