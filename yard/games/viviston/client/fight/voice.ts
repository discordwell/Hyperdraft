// What is heard of the fight: the sound for each thing that happens, said as it happens.

import { sound } from "../sound/mouth.ts";
import type { Ev } from "./seam.ts";

/** Between two lights that go out together. */
const LIGHT = 450;

export function voice(e: Ev): void {
  const n = e.n ?? 0, id = e.id ?? e.to ?? "";
  switch (e.t) {
    // Her hands.
    case "touch": return sound.take();
    case "refused": return sound.no();
    case "grab": case "pass": case "snatch": return id[0] === "w" ? sound.shut() : id[0] === "c" ? sound.leaves() : sound.grip();
    case "squeeze": return sound.squeeze(n);
    case "caught": return sound.caught();
    case "strike": return sound.arm({ gain: 3 });
    case "slip": return sound.letGo();
    // A hand that slipped has been heard, and one that throws, passes on, or loses what it held is heard by that.
    case "letgo": return e.why === "drop" ? sound.letGo() : undefined;
    case "put": case "stow": case "sit": return sound.lay();
    case "born": case "become": return sound.grow();
    case "drink": return n >= 4 ? sound.eat({ gain: -6 }) : undefined;
    // What she throws, and what is shot.
    case "throw": return sound.tumble();
    case "land": return sound.burst(n);
    case "blast": return sound.burst(n + 8);
    case "gun": case "city": case "lob": case "blank": return sound.gun(n);
    case "block": sound.gun(n); return id[0] === "c" ? sound.burst(n, { after: 90, gain: -7 }) : undefined;
    // What her hands do to a hull is heard as they press.
    case "hurt": return n > 0 && e.by !== "hands" && e.by !== "bleeding" ? sound.dent(n) : undefined;
    case "break": return sound.hull();
    // Her wounds.
    case "wound": sound.gun(n); return sound.wound(n, { after: 80 });
    case "knit": return e.left === 0 ? sound.seal() : sound.shut({ gain: -4 });
    // The Orders.
    case "ends": return n > 0 ? sound.bell({ gain: -4 }) : undefined;
    case "enter": return e.kind === "dreadnought" ? sound.dreadnought() : sound.bell();
    case "seize": return sound.leaves();
    case "stick": case "cut": return sound.clicks();
    case "dark": for (let i = 0; i < n; i++) sound.day({ after: i * LIGHT }); return;
    default: return undefined;
  }
}
