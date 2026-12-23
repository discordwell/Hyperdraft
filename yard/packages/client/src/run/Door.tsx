// The title before the game has come: the page's first script draws it by itself, from the save as the browser keeps it,
// and keeps a press until the game can take it.

import { useState } from "react";
import { AskLayer, DesignBox, useFrame } from "../shared/app/frame.tsx";
import type { Past } from "../shared/session/past.ts";
import type { Press, TitleRun } from "./TitlePage.tsx";
import { TitleStill, TitlePage } from "./TitlePage.tsx";

/** The run a save holds, read without the game: what the title says of it, or null for none that reads so. */
export function savedRun(raw: string | null): TitleRun | null {
  try {
    const s = (JSON.parse(raw ?? "null") as { state?: { run?: Record<string, unknown>; screen?: { screen?: unknown; result?: unknown } } } | null)?.state;
    const { act, day, hp, maxHp, difficulty } = s?.run ?? {};
    if (typeof act !== "number" || typeof day !== "number" || typeof hp !== "number" || typeof maxHp !== "number") return null;
    return { act, day, hp, maxHp, hard: difficulty === "hard", over: s?.screen?.screen !== "over" ? null : s.screen.result === "won" ? "won" : "lost" };
  } catch {
    return null;
  }
}

export function Door(props: { readonly run: TitleRun | null; readonly past: Past; readonly press: (what: Press) => void }) {
  const fit = useFrame();
  const [pressed, setPressed] = useState<Press | null>(null);
  if (!fit.ok) return <AskLayer ask={fit.reason} over={false} past={props.past} />;
  return (
    <DesignBox frame={fit.frame} ask={null} past={props.past}>
      <TitlePage run={props.run} past={props.past} still behind={<TitleStill />} pressed={pressed} press={(what) => { setPressed(what); props.press(what); }} />
    </DesignBox>
  );
}
