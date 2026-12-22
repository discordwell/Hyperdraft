// What is heard of the fight: the sound for each thing that happens, said as it happens.

import { sound } from "../sound/mouth.ts";
import type { Ev } from "./seam.ts";

export function voice(e: Ev): void {
  const n = e.n ?? 0, id = e.id ?? e.to ?? "";
  switch (e.t) {
    case "touch": return sound.arm();
    case "grab": case "pass": case "snatch": return id[0] === "w" ? sound.shut() : id[0] === "c" ? sound.leaves() : sound.grip();
    case "strike": return sound.grip({ gain: 2 });
    case "letgo": case "slip": return sound.letGo();
    case "throw": return sound.tumble();
    case "land": return sound.burst(n);
    case "blast": return sound.burst(n + 8);
    case "break": return sound.hull();
    case "gun": case "city": case "lob": case "block": case "blank": return sound.gun(n);
    case "wound": sound.gun(n); return sound.wound(n, { after: 80 });
    case "knit": return e.left === 0 ? sound.seal() : undefined;
    case "put": case "stow": return sound.lay();
    case "seize": return sound.leaves();
    case "enter": return sound.bell();
    case "dark": return sound.day();
    default: return undefined;
  }
}
