// Whoever Pip helped, at a cove (skin/scenes/company.ts): over each an unseen button, for a press to be answered.

import type { DesignBox } from "../../../../packages/shell/src/game.ts";
import type { Friend } from "../../content/road.ts";
import { play } from "../audio/hand.ts";
import type { SoundName } from "../audio/table.ts";
import { touch } from "../company.ts";
import { overWindow, windowIn } from "../phone/edges.ts";
import { friendOn } from "../skin/scenes/cove-plan.ts";
import { friendStyle } from "./skin/look.ts";

/** What each is called, and what is heard of it: the bell on the cat's collar, the water about the jellyfish, wings, the shell, paper. */
const FRIENDS: Readonly<Record<Friend, { readonly name: string; readonly sound: SoundName; readonly rate: number; readonly gain?: number }>> = {
  cat: { name: "The harbour cat", sound: "voice.chime", rate: 1.6, gain: -4 },
  jelly: { name: "The jellyfish you cut loose", sound: "voice.jelly", rate: 1.2 },
  moth: { name: "The moth from the jar", sound: "blow.wing", rate: 1.3, gain: -8 },
  moths: { name: "The small moths", sound: "blow.wing", rate: 1.7, gain: -9 },
  crab: { name: "The hermit crab", sound: "shell.shuts", rate: 1.35 },
  letter: { name: "Your sister's letter", sound: "touch.lift", rate: 0.9 },
};

export function Company({ box, act, who }: { readonly box: DesignBox; readonly act: number; readonly who: readonly Friend[] }) {
  const { w, h } = windowIn(box), unit = h / 5;
  return (
    <div style={{ ...overWindow(box), pointerEvents: "none" }}>
      <style>{friendStyle}</style>
      {who.map((friend) => {
        const { name, sound, ...how } = FRIENDS[friend], at = friendOn(act as 1 | 2 | 3, (2.5 * w) / h, friend);
        return <button key={friend} type="button" className="road-friend" data-outline="own" data-friend={friend} aria-label={name} onClick={() => { touch(friend); play(sound, how); }} style={{ left: w / 2 + (at.x - at.w / 2) * unit, top: h / 2 - (at.y + at.h / 2) * unit, width: at.w * unit, height: at.h * unit }} />;
      })}
    </div>
  );
}
