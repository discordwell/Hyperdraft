// The title before the game has come: the page's first script draws it by itself, from what the browser keeps, and keeps a
// press until the game can take it.

import { useState } from "react";
import { AskLayer, DesignBox, useFrame } from "../shared/app/frame.tsx";
import { PLAYER_KEY, SAVE_KEY, SETTINGS_KEY, isLeft } from "../shared/session/keys.ts";
import { recordsRuns, runlogAt } from "../shared/session/records.ts";
import { tellersOf } from "../shared/session/called.ts";
import { firstPast } from "../shared/session/past.ts";
import type { TitleRun } from "./starts.ts";
import { givesUpOf, neverPlayed, tellerIn } from "./starts.ts";
import type { Press, TitleFacts } from "./TitlePage.tsx";
import { TitleStill, TitlePage } from "./TitlePage.tsx";

/** The run a save holds, read without the game: what the title says of it, or null for none that reads so. */
export function savedRun(raw: string | null): TitleRun | null {
  try {
    const s = (JSON.parse(raw ?? "null") as { state?: { run?: Record<string, unknown>; screen?: { screen?: unknown; result?: unknown } } } | null)?.state;
    const { act, day, hp, maxHp, difficulty, tuning } = s?.run ?? {};
    if (typeof act !== "number" || typeof day !== "number" || typeof hp !== "number" || typeof maxHp !== "number") return null;
    return { act, day, hp, maxHp, hard: difficulty === "hard", teller: tellerIn(tuning), over: s?.screen?.screen !== "over" ? null : s.screen.result === "won" ? "won" : "lost" };
  } catch {
    return null;
  }
}

/** The profile a save holds, read without the game. */
function savedProfile(raw: string | null): unknown {
  try {
    return (JSON.parse(raw ?? "null") as { profile?: unknown } | null)?.profile ?? null;
  } catch {
    return null;
  }
}

/** The slot, or null where it holds no run: he has given up the last. */
function runKept(raw: string | null): string | null {
  try {
    return isLeft(JSON.parse(raw ?? "null")) ? null : raw;
  } catch {
    return raw;
  }
}

type Kept = { readonly lessons?: unknown; readonly record?: unknown; readonly text?: unknown; readonly volumes?: unknown; readonly sound?: unknown };

/** His settings as the browser keeps them, read without the game: what the page needs of them before it has come. */
export function keptSettings(storage: Storage | null): Kept {
  try {
    return (JSON.parse(storage?.getItem(SETTINGS_KEY) ?? "null") as Kept | null) ?? {};
  } catch {
    // Unreadable settings are the game's own (save.ts `readSettings`).
    return {};
  }
}

/** How loud he has the sounds of the page itself, 0 to 1. */
export function keptLoudness(storage: Storage | null): number {
  const { volumes, sound } = keptSettings(storage), { master = 1, ui = 1 } = (volumes ?? {}) as { readonly master?: number; readonly ui?: number };
  return sound === false ? 0 : master * ui;
}

/** The title's facts as the browser's storage has them, for a page at `address`: what the game's own title will say of them (Title.tsx). */
export function storedFacts(storage: Storage | null, address: URLSearchParams): Omit<TitleFacts, Told> {
  const read = (key: string): string | null => {
    try {
      return storage?.getItem(key) ?? null;
    } catch {
      return null;
    }
  };
  const saved = runKept(read(SAVE_KEY));
  const run = savedRun(saved);
  const past = firstPast(storage);
  const kept = keptSettings(storage);
  const difficulty = run?.hard === true ? "hard" : "regular";
  return {
    run,
    past,
    fresh: neverPlayed({ saved: saved !== null, past, lessons: typeof kept.lessons === "string" ? kept.lessons : "none" }),
    givesUp: saved === null || (run !== null && run.over !== null) ? null : givesUpOf(run === null ? null : { act: run.act, difficulty }, address.has("hooks") ? 0 : past.streaks[difficulty].now),
    tellers: tellersOf(savedProfile(read(SAVE_KEY)), past.streaks.hard.wins),
    records: recordsRuns(address) && runlogAt() !== null && kept.record !== false && read(PLAYER_KEY) === null,
  };
}

/** What the title is told besides what the browser keeps: what its presses do. */
type Told = "press" | "sound" | "onSound";

export function Door(props: { readonly facts: Omit<TitleFacts, Told>; readonly storage: Storage | null; readonly press: (what: Press) => void }) {
  const fit = useFrame();
  const { past } = props.facts;
  const [pressed, setPressed] = useState<Press | null>(null);
  const [sound, setSound] = useState(() => keptSettings(props.storage).sound !== false);
  const onSound = () => {
    try {
      props.storage?.setItem(SETTINGS_KEY, JSON.stringify({ ...keptSettings(props.storage), sound: !sound }));
    } catch {
      // It is kept for this page alone.
    }
    setSound(!sound);
  };
  if (!fit.ok) return <AskLayer ask={fit.reason} over={false} past={past} />;
  return (
    <DesignBox frame={fit.frame} ask={null} past={past} open>
      <TitlePage {...props.facts} still behind={<TitleStill />} sound={sound} onSound={onSound} pressed={pressed} press={(what) => { setPressed(what); props.press(what); }} />
    </DesignBox>
  );
}
