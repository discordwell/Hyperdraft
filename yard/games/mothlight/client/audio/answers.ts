// Which sounds an answer to the dark water asks for, and when: each as what is given or got is seen to go (road/deed.ts).
// The sounds themselves are in deeds.ts.

import type { Deed, Part } from "../road/deed.ts";
import { LIGHT_MS } from "../road/deed.ts";
import { PLAIN, SPOTS } from "../road/spots.ts";
import type { Ask } from "./cues.ts";
import { hz } from "./kit.ts";

const NOTES = [hz("A4"), hz("D5"), hz("F#5")] as const;

function asks(part: Part, spots: typeof PLAIN): Ask[] {
  const { at, n } = part, into = (part.kind === "burn" ? spots.burns : undefined)?.into ?? spots.gives.into;
  /** What takes it, as it gets there. */
  const goes: Ask = into === "fire" ? { sound: "card.burn", after: at - 20 } : into === "mouth" ? { sound: "card.gulp", rate: 0.8, after: at - 170 } : into === "stone" ? { sound: "card.lay", rate: 0.7, after: at } : { sound: "deed.under", after: at - 10 };
  switch (part.kind) {
    case "health": return n < 0 ? [{ sound: "deed.heart", after: Math.max(0, at - 370) }, goes] : n > 0 ? [{ sound: "heal", after: at - 40 }] : [];
    case "most": return n < 0 ? [{ sound: "deed.breaks", after: at - 330 }, goes] : [{ sound: "heal", rate: 0.84, gain: 2, after: at - 40 }];
    case "gold": return n < 0 ? [{ sound: "gold.out", after: at - 300 }, { ...goes, rate: 1.25, gain: -4 }] : [{ sound: "gold.in", after: at - 20 }];
    case "light": return n < 0 ? [{ sound: "lantern.out", after: at - 320 }] : NOTES.slice(-Math.max(1, Math.min(3, n))).map((f, i): Ask => ({ sound: "deed.light", rate: f / NOTES[1], gain: i - 2, after: at + i * LIGHT_MS }));
    case "burn": return [{ sound: "card.draw", after: Math.max(0, at - 400) }, into === "water" ? { sound: "card.gulp", after: at - 170 } : goes, ...(into === "water" ? [{ ...goes, gain: -3 }] : [])];
    case "soot": return [{ sound: "card.shadow", gain: 2, after: at - 260 }];
    case "card": return [{ sound: "card.draw", after: at - 440 }, { sound: "card.gain", after: at - 40 }];
    case "relic": return [{ sound: "take.up", after: at - 440 }, { sound: "relic", after: at - 10 }];
    case "better": return [{ sound: "card.better", after: at - 480 }];
    case "sail": return [{ sound: "oar", gain: 3, after: at - 400 }];
    case "ahead": return [{ sound: "deed.ahead", rate: part.gives ? 0.749 : 1, after: at - 380 }];
  }
}

/** Every sound of an answer, from the press on. `still`: nothing moves, and all of it is heard as the chart stands there. */
export const deedAsks = (deed: Deed, still: boolean): Ask[] =>
  deed.parts.flatMap((part) => asks(part, SPOTS[deed.choice] ?? PLAIN)).map((a) => (still ? { ...a, after: Math.round((a.after ?? 0) * 0.5) } : a));
