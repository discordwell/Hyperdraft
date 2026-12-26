// What a player can set, as data, and the ways out of that page: for the shell's own drawer (Settings.tsx) and for a page
// a game draws in its place (`Views.settings`), which hangs them on a thing of its own. What there is to set and what each
// choice does is said here alone, in sentence case; a sheet that wants capitals makes them.
// The words are a player's (a cold read of the stub, 2026-12-09: "AS THE SYSTEM SAYS", "glyph").

import { RECORD_NOTE } from "../../../protocol/src/runlog/words.ts";
import { sayTried } from "../audio/touch.ts";
import { useSnap, useStore } from "../app/context.tsx";
import type { Settings } from "../game.ts";
import { playable } from "../game.ts";
import { fillScreen, useFilled } from "../app/screen.ts";
import { tutorialTip } from "../app/starts.ts";
import { openWiki } from "../wiki/store.ts";
import { CREDITS_DRAWER, CREDITS_TIP } from "./Credits.tsx";
import { storyTip, useRulesTip } from "./RunBar.tsx";

/** One choice of a row: its value, its name, and what it does in a sentence. */
export type SettingOption = { readonly v: string; readonly label: string; readonly line: string };

/** A volume as a slider has it, in place of the row's options: from 0 to 1. */
export type Slides = {
  readonly at: number;
  /** As it is moved: heard at once, by whatever sounds. */
  readonly to: (n: number) => void;
  /** Let go: a blow of this game's own is heard at it (game.ts `GameAudio.blow`). */
  readonly let: (n: number) => void;
};

/** A thing to set. Its control on the page is `data-setting="<id>-<v>"` for each option, and `data-setting="<id>"` for a slider. */
export type SettingRow = {
  readonly id: "sound" | "music" | "effects" | "screen" | "speed" | "motion" | "labels" | "text" | "record" | "skin";
  readonly title: string;
  /** What it is, where its title does not say it. */
  readonly note?: string;
  readonly options: readonly SettingOption[];
  /** The option that is on. */
  readonly value: string;
  readonly pick: (v: string) => void;
  readonly slides?: Slides;
};

/** A way out of the settings, which is no setting. Its control on the page is `data-control="<id>"`. */
export type SettingWay = {
  readonly id: "rules" | "lesson" | "story" | "reads" | "credits" | "to-title";
  readonly title: string;
  readonly line: string;
  readonly note?: string;
  readonly go: () => void;
};

const ON_OFF = (on: string, off: string): readonly SettingOption[] => [{ v: "on", label: "On", line: on }, { v: "off", label: "Off", line: off }];

const SPEEDS: readonly SettingOption[] = [
  { v: "normal", label: "Normal", line: "Each step plays out at its own pace." },
  { v: "fast", label: "Fast", line: "Each step plays out quicker." },
  { v: "instant", label: "Instant", line: "Each step shows its end at once." },
];

// The stage's motion (BRIEF 5.16's three levels): off (reduced), light, and lively past it; or the system's setting.
const MOTIONS: readonly SettingOption[] = [
  { v: "system", label: "Match system setting", line: "Move as this device's own setting asks." },
  { v: "reduced", label: "Off", line: "Nothing shakes or slides." },
  { v: "full", label: "Light", line: "The figures move a little." },
  { v: "lively", label: "Lively", line: "The figures move a lot." },
];

const TEXTS: readonly SettingOption[] = [
  { v: "normal", label: "Normal", line: "Words at their usual size." },
  { v: "large", label: "Large", line: "Words a little larger." },
  { v: "largest", label: "Largest", line: "Words as large as they go." },
];

/** A volume in three steps, for a page with no slider. */
const VOLUMES = [
  { v: "low", n: 0.35, label: "Low", say: "a low" },
  { v: "mid", n: 0.65, label: "Medium", say: "a medium" },
  { v: "high", n: 1, label: "High", say: "full" },
] as const;

/** What the player can set now, and the ways out: a hook, for a page that is drawn again as one of them changes. */
export function useSettings(): { readonly rows: readonly SettingRow[]; readonly ways: readonly SettingWay[] } {
  const store = useStore();
  const { shell, obs } = useSnap();
  const { game } = store, s = shell.settings, says = useRulesTip(game), full = useFilled();
  const set = (patch: Partial<Settings>) => store.send({ kind: "settings", patch });
  const volume = (id: "music" | "effects", title: string): SettingRow => ({
    id,
    title,
    options: VOLUMES.map((x) => ({ v: x.v, label: x.label, line: `${title} at ${x.say} volume.` })),
    value: VOLUMES.reduce((a, b) => (Math.abs(b.n - s[id]) < Math.abs(a.n - s[id]) ? b : a)).v,
    pick: (v) => {
      set({ [id]: VOLUMES.find((x) => x.v === v)!.n });
      sayTried();
    },
    slides: { at: s[id], to: (n) => set({ [id]: n }), let: (n) => (set({ [id]: n }), sayTried()) },
  });
  const { skins } = game.skin, skin = game.skin.pick(null, s.skin).id;
  const rows: SettingRow[] = [
    ...(playable(game.audio)
      ? [
          { id: "sound", title: "Sound", options: ON_OFF("Music and sound effects play.", "Nothing plays."), value: s.sound ? "on" : "off", pick: (v) => set({ sound: v === "on" }) } satisfies SettingRow as SettingRow,
          volume("music", "Music"),
          volume("effects", "Sound effects"),
        ]
      : []),
    // A row with two sides, as Sound is: every page a game draws of its own has a thing for those already.
    ...(full === null ? [] : [{ id: "screen", title: "Full screen", options: ON_OFF("The game fills the screen. Escape brings the window back.", "The game goes back into its window."), value: full ? "on" : "off", pick: (v) => fillScreen(v === "on") } satisfies SettingRow as SettingRow]),
    { id: "speed", title: "Replay speed", note: "How fast each step plays out. Instant shows the end at once.", options: SPEEDS, value: s.speed, pick: (v) => set({ speed: v as Settings["speed"] }) },
    { id: "motion", title: "Motion", note: "Off stops the shaking and sliding. Every number still shows.", options: MOTIONS, value: s.motion, pick: (v) => set({ motion: v as Settings["motion"] }) },
    { id: "labels", title: "Names", note: "Writes each symbol's name under it.", options: ON_OFF("Each symbol's name is written under it.", "Symbols alone; point at one to read its name."), value: s.labels ? "on" : "off", pick: (v) => set({ labels: v === "on" }) },
    // How large what he reads stands, in the owner's words (2026-12-24): normal, large, largest.
    { id: "text", title: "Text", options: TEXTS, value: s.text, pick: (v) => set({ text: v as Settings["text"] }) },
    { id: "record", title: "Record runs", note: RECORD_NOTE, options: ON_OFF("Each run is recorded.", "No run is sent."), value: s.record ? "on" : "off", pick: (v) => set({ record: v === "on" }) },
    ...(skins.length > 1 ? [{ id: "skin", title: "Look", options: skins.map((k) => ({ v: k.id, label: k.title, line: `Draw the game in its ${k.title} look.` })), value: skin, pick: (v) => v !== skin && switchSkin(() => set({ skin: v })) } satisfies SettingRow as SettingRow] : []),
  ];
  // Regression (three players' looks at a phone, 2026-12-26): the page of a run just lost said that Continue would return to it, and the title it led to had none.
  const run = shell.mode === "run" && store.ended() === null;
  const ways: SettingWay[] = [
    ...(game.words.terms === undefined ? [] : [{ id: "rules" as const, ...says, go: () => openWiki() }]),
    ...(store.tutorial === null || store.inTutorial() !== null ? [] : [{ id: "lesson" as const, ...tutorialTip(store), go: () => void store.openTutorial() }]),
    ...(shell.screen === "title" && store.story ? [{ id: "story" as const, ...storyTip(store), go: () => store.readStory() }] : []),
    ...(game.reads?.() ?? []).map((r) => ({ id: "reads" as const, ...r })),
    ...((game.words.credits ?? []).length === 0 ? [] : [{ id: "credits" as const, ...CREDITS_TIP, go: () => store.openDrawer(CREDITS_DRAWER) }]),
    ...(obs === null ? [] : [{ id: "to-title" as const, title: "Back to the title", line: run ? "Stop here. Your run is saved." : "Leave this and go to the title.", ...(run ? { note: "The run is saved after every action. Continue on the title returns to this moment." } : {}), go: () => store.send({ kind: "title" }) }]),
  ];
  return { rows, ways };
}

/** Saves the skin and reloads the page without a `?skin=` that would override it; the skin is chosen at start-up. */
function switchSkin(save: () => void): void {
  save();
  const url = new URL(globalThis.location.href);
  url.searchParams.delete("skin");
  globalThis.location.replace(url.toString());
}
