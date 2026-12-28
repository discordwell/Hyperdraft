// The sound, on and off. The owner, 2026-12-27: "if you're adding sound, it needs to have a mute button". It stands on every kind of page: on the title, beside the settings on every page of a run, in the lesson,
// and by Skip or Close over every page of the comic. S does the same everywhere (D is her and M the map: the owner, 2026-12-24).
import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { typing } from "../../../packages/shell/src/app/keys.ts";
import { UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { Props } from "./parts.tsx";
import { Mark } from "./marks.tsx";
import { keeps } from "./sound/mouth.ts";
import { BAR } from "./words.ts";

export type Heard = Pick<Props, "model" | "send">;
const turn = ({ model, send }: Heard): void => send({ kind: "settings", patch: { sound: !model.shell.settings.sound } });

export function SoundSign({ size = 20, className = "hf-open", ...props }: Heard & { readonly size?: number; readonly className?: string }): ReactNode {
  const { sound } = props.model.shell.settings, title = BAR.sound.title(sound);
  return <UiButton tip={useTip({ title, line: BAR.sound.line(sound, useForm() === "phone") })} label={title} control="sound" attrs={{ className }} onClick={() => turn(props)}><Mark name={sound ? "sound" : "mute"} size={size} /></UiButton>;
}

/** What the key does now: whatever page of the game stands there says so. */
let now: (() => void) | null = null;
// It is heard before all that lies over a page and keeps its keys to itself: the comic, the lesson and what is opened.
if (typeof window !== "undefined") window.addEventListener("keydown", (e) => {
  if (now === null || e.key.toLowerCase() !== "s" || e.ctrlKey || e.metaKey || e.altKey || typing(e.target)) return;
  e.preventDefault(); e.stopPropagation(); if (!e.repeat) now();
}, true);
export function hearsKey(by: () => Heard): () => void { const mine = (): void => turn(by()); now = mine; return () => { if (now === mine) now = null; }; }
/** Every page of the game: S is heard there, and both players go by the settings. */
export function useSoundKey(props: Heard): void { keeps(props.model.shell.settings); const last = useRef(props); last.current = props; useEffect(() => hearsKey(() => last.current), []); }
