// The shell's settings drawer (SPEC §7.11; game.ts `Settings`): sound and its volumes for a game that has sound,
// replay speed, motion, names under glyphs, whether runs are recorded, the skin for a game with more than one, the
// credits, and the way back to the title, so it is reachable mid-run.
// Settings are the game's (`yard.<ns>.settings`).

import type { ReactNode } from "react";
import { RECORD_NOTE } from "../../../protocol/src/runlog/words.ts";
import type { Settings as SettingsT } from "../game.ts";
import { lessonOf, playable } from "../game.ts";
import { useSnap, useStore } from "../app/context.tsx";
import { TipButton } from "./Button.tsx";
import { Drawer } from "./Drawer.tsx";
import { CREDITS_DRAWER, CREDITS_TIP } from "./Credits.tsx";
import { RULES_TIP } from "./RunBar.tsx";
import { openWiki } from "../wiki/store.ts";
import { guideAgain } from "../wiki/taught.ts";
import { LESSON_TIP as PLAYED, playLesson } from "../lesson/play.ts";

/** What asking for the guide again says when pointed at. */
const GUIDE_AGAIN_TIP = { title: "Show the guide again", line: "The next fight shows the first steps again." } as const;
const STORY_TIP = { title: "The story", line: "The pictures your first run began with." } as const;
/** The row that plays the game's first lesson again, for each kind (game.ts `lessonOf`): its tooltip, whose title it bears. */
const LESSON_TIP = {
  lesson: PLAYED,
  boards: { title: "The first steps", line: "Small fights. A saved run waits." },
  coached: { title: "Play the lesson", line: "Your run waits where it is." },
} as const;

/** A choice of the drawer: its value, its words, and what it does in a sentence, its tooltip (ask T7-tip-shell-more). */
type Option<T extends string> = { readonly v: T; readonly label: string; readonly line: string };

const SPEEDS: readonly Option<SettingsT["speed"]>[] = [
  { v: "normal", label: "NORMAL", line: "Each step plays out at its own pace." },
  { v: "fast", label: "FAST", line: "Each step plays out quicker." },
  { v: "instant", label: "INSTANT", line: "Each step shows its end at once." },
];

// The stage's motion (BRIEF 5.16's three levels): off (reduced), light, and lively past it; or the system's setting.
// The words of this drawer are a player's (the HG cold read on the stub, 2026-12-09: "AS THE SYSTEM SAYS", "glyph").
const MOTIONS: readonly Option<SettingsT["motion"]>[] = [
  { v: "system", label: "MATCH SYSTEM SETTING", line: "Move as this device's own setting asks." },
  { v: "reduced", label: "OFF", line: "Nothing shakes or slides." },
  { v: "full", label: "LIGHT", line: "The figures move a little." },
  { v: "lively", label: "LIVELY", line: "The figures move a lot." },
];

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

function Choice<T extends string>(props: { readonly name: string; readonly title: string; readonly options: readonly Option<T>[]; readonly value: T; readonly onPick: (v: T) => void }) {
  return (
    <div className="row" role="radiogroup" aria-label={props.name} style={{ gap: 6 }}>
      {props.options.map((o) => (
        <TipButton key={o.v} words={{ title: `${props.title}: ${o.label.toLowerCase()}`, line: o.line }} role="radio" aria-checked={props.value === o.v} data-selected={props.value === o.v ? "true" : undefined} data-setting={`${props.name}-${o.v}`} onClick={() => props.onPick(o.v)} style={{ fontSize: "var(--fs-md)" }}>
          {o.label}
        </TipButton>
      ))}
    </div>
  );
}

const NAMES: readonly Option<"on" | "off">[] = [
  { v: "on", label: "ON", line: "Each symbol's name is written under it." },
  { v: "off", label: "OFF", line: "Symbols alone; point at one to read its name." },
];
const SOUND: readonly Option<"on" | "off">[] = [
  { v: "on", label: "ON", line: "Music and sound effects play." },
  { v: "off", label: "OFF", line: "Nothing plays." },
];

/** A volume as three steps: its value, and the words for it. */
const VOLUMES: readonly { readonly v: string; readonly n: number; readonly label: string; readonly say: string }[] = [
  { v: "low", n: 0.35, label: "LOW", say: "a low" },
  { v: "mid", n: 0.65, label: "MEDIUM", say: "a medium" },
  { v: "high", n: 1, label: "HIGH", say: "full" },
];
const volumeStep = (n: number): string => VOLUMES.reduce((a, b) => (Math.abs(b.n - n) < Math.abs(a.n - n) ? b : a)).v;
const volumeOptions = (what: string): readonly Option<string>[] => VOLUMES.map((x) => ({ v: x.v, label: x.label, line: `${what} at ${x.say} volume.` }));

const RECORD: readonly Option<"on" | "off">[] = [
  { v: "on", label: "ON", line: "Each run is recorded." },
  { v: "off", label: "OFF", line: "No run is recorded." },
];

export function Settings() {
  const store = useStore();
  const snap = useSnap();
  const s = snap.shell.settings;
  const set = (patch: Partial<SettingsT>) => store.send({ kind: "settings", patch });
  const skins = store.game.skin.skins;
  const skinNow = store.game.skin.pick(null, s.skin).id;
  const first = lessonOf(store.game);
  // The pictures a run began with once (game.ts `Intro.once`): asked for again here, over the run.
  const story = store.game.words.intro?.once === true && snap.shell.screen === "game";
  const opens = { lesson: () => playLesson(store), boards: () => store.send({ kind: "boards", open: true }), coached: () => store.openCoached() };
  return (
    <Drawer title="SETTINGS" kind="settings" rules={false}>
      <div className="col" style={{ gap: 18, marginTop: 8 }}>
        {/* The game's rules, a way in for a player who never points at a word (the YARD kit's design 2.3), and its
            first fight's guide asked for again. First, so a phone's short sheet shows it with no scroll. */}
        {(store.game.words.terms !== undefined || (store.game.tutorial ?? []).length > 0 || first !== null || story) && (
          <Group title="RULES">
            {store.game.words.terms !== undefined && (
              <TipButton words={RULES_TIP} data-control="rules" onClick={() => openWiki()} style={{ alignSelf: "flex-start" }}>
                RULES
              </TipButton>
            )}
            {first !== null && snap.shell.coached === null && (
              <TipButton words={LESSON_TIP[first]} data-control="lesson" onClick={opens[first]} style={{ alignSelf: "flex-start" }}>
                {LESSON_TIP[first].title.toUpperCase()}
              </TipButton>
            )}
            {(store.game.tutorial ?? []).length > 0 && first !== "boards" && first !== "coached" && (
              <TipButton words={GUIDE_AGAIN_TIP} data-control="guide-again" onClick={() => (guideAgain(store.deviceStore(), store.game.ns), store.openDrawer(null))} style={{ alignSelf: "flex-start" }}>
                SHOW THE GUIDE AGAIN
              </TipButton>
            )}
            {story && (
              <TipButton words={STORY_TIP} data-control="story" onClick={() => (store.openDrawer(null), store.openIntro())} style={{ alignSelf: "flex-start" }}>
                THE STORY
              </TipButton>
            )}
          </Group>
        )}
        {playable(store.game.audio) && (
          <>
            <Group title="SOUND">
              <Choice name="sound" title="Sound" options={SOUND} value={s.sound ? "on" : "off"} onPick={(v) => set({ sound: v === "on" })} />
            </Group>
            <Group title="MUSIC">
              <Choice name="music" title="Music" options={volumeOptions("Music")} value={volumeStep(s.music)} onPick={(v) => set({ music: VOLUMES.find((x) => x.v === v)!.n })} />
            </Group>
            <Group title="EFFECTS">
              <Choice name="effects" title="Sound effects" options={volumeOptions("Sound effects")} value={volumeStep(s.effects)} onPick={(v) => set({ effects: VOLUMES.find((x) => x.v === v)!.n })} />
            </Group>
          </>
        )}
        <Group title="REPLAY SPEED" note="How fast each step plays out. Instant shows the end at once.">
          <Choice name="speed" title="Replay speed" options={SPEEDS} value={s.speed} onPick={(v) => set({ speed: v })} />
        </Group>
        <Group title="MOTION" note="Off stops the shaking and sliding. Every number still shows.">
          <Choice name="motion" title="Motion" options={MOTIONS} value={s.motion} onPick={(v) => set({ motion: v })} />
        </Group>
        <Group title="NAMES" note="Writes each symbol's name under it.">
          <Choice name="labels" title="Names" options={NAMES} value={s.labels ? "on" : "off"} onPick={(v) => set({ labels: v === "on" })} />
        </Group>
        <Group title="RECORD RUNS" note={RECORD_NOTE}>
          <Choice name="record" title="Record runs" options={RECORD} value={s.record ? "on" : "off"} onPick={(v) => set({ record: v === "on" })} />
        </Group>
        {skins.length > 1 && (
          <Group title="LOOK">
            <Choice name="skin" title="Look" options={skins.map((k) => ({ v: k.id, label: k.title.toUpperCase(), line: `Draw the game in its ${k.title} look.` }))} value={skinNow} onPick={(v) => v !== skinNow && switchSkin(() => set({ skin: v }))} />
          </Group>
        )}
        {(store.game.words.credits ?? []).length > 0 && (
          <Group title="CREDITS">
            <TipButton words={CREDITS_TIP} data-control="credits" onClick={() => store.openDrawer(CREDITS_DRAWER)} style={{ alignSelf: "flex-start" }}>
              CREDITS
            </TipButton>
          </Group>
        )}
        {/* A heading a person would say (ask T7-shell-words: "ELSEWHERE" over a TITLE button). */}
        {snap.obs !== null && (
          <Group title="STOP FOR NOW" note={snap.shell.mode === "run" ? "The run is saved after every action. CONTINUE on the title returns to this moment." : undefined}>
            <TipButton words={{ title: "Back to the title", line: snap.shell.mode === "run" ? "Stop here. Your run is saved." : "Leave this and go to the title." }} data-control="to-title" onClick={() => store.send({ kind: "title" })} style={{ alignSelf: "flex-start" }}>
              BACK TO THE TITLE
            </TipButton>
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
