// What is heard of the fight: the sound for each thing that happens, said as it happens. Whoever is alongside is known by
// ear, so a voice learns what every ship is, and what every wreck was.

import { sound } from "../sound/mouth.ts";
import type { People } from "../sound/whose.ts";
import { people } from "../sound/whose.ts";
import type { Ev, Fight } from "./seam.ts";

/** Between two lights that go out together. */
const LIGHT = 450;
/** Shields that burn within this of each other are one burning. */
const ONE = 900;

export type Voice = { readonly knows: (f: Fight) => void; readonly say: (e: Ev) => void };
export function voice(): Voice {
  const kinds = new Map<string, string>();
  const whose = (id: string | null | undefined): { readonly whose: People | undefined } => ({ whose: people(kinds.get(id ?? "") ?? "") });
  let burnt = -ONE;

  /** A hand closes on something: on a wound, a container, a wreck; on a ship it goes through her shield first, slowly. */
  const holds = (id: string): void => {
    if (id[0] === "w") return sound.shut();
    if (id[0] === "c") return sound.leaves();
    if (id[0] === "f") sound.through();
    sound.grip({ ...whose(id), after: id[0] === "f" ? 160 : 0 });
  };
  const says = (e: Ev): void => {
    const n = e.n ?? 0, id = e.id ?? e.to ?? "";
    switch (e.t) {
      // Her hands.
      case "touch": return sound.take();
      // A tired hand is asked for more; a ship that is pressed is only being read.
      case "refused": return id[0] === "a" ? sound.no() : undefined;
      case "grab": case "pass": case "snatch": return holds(id);
      case "squeeze": return sound.squeeze(n, whose(id));
      case "caught": return sound.caught(whose(id));
      case "strike": return sound.arm({ gain: 3 });
      case "slip": return sound.letGo();
      // A hand that slipped has been heard, and one that throws, passes on, or loses what it held is heard by that.
      case "letgo": return e.why === "drop" ? sound.letGo() : undefined;
      case "put": case "stow": return id[0] === "c" ? sound.rack() : sound.lay();
      case "sit": return sound.lay();
      case "born": case "become": return sound.grow();
      case "drink": return n >= 4 ? sound.eat({ gain: -6 }) : undefined;
      // What she throws, and what is shot.
      case "throw": return sound.tumble();
      // A container that is no more bursts, whatever it was thrown at; the hull it struck says so by itself.
      case "gone": return id[0] === "c" ? sound.burst(10) : undefined;
      case "blast": return sound.shot(n + 8, { ...whose(id), gain: 2 });
      case "gun": return sound.shot(n, whose(id));
      case "lob": return sound.shot(n, whose(e.by));
      case "blank": return sound.stops();
      // The city asks for a quarter of itself, over the radio; the ship it hits says the rest.
      case "city": return sound.word();
      case "block": sound.shot(n, whose(e.by)); return id[0] === "c" ? sound.burst(n, { after: 90, gain: -7 }) : sound.stops();
      // What her hands do to a hull is heard as they press.
      case "hurt": return n > 0 && e.by !== "hands" && e.by !== "bleeding" ? sound.dent(n, whose(id)) : undefined;
      case "break": return sound.hull(whose(id));
      // Her wounds.
      case "wound": sound.shot(n, whose(e.by)); return sound.wound(n, { after: 80 });
      case "knit": return e.left === 0 ? sound.seal() : sound.shut({ gain: -4 });
      // They are about to fire: she holds her breath.
      case "ends": return n > 0 ? sound.brace({ gain: -4 }) : undefined;
      case "enter": return sound.comes(whose(id));
      case "seize": return sound.leaves();
      case "stick": case "cut": return sound.holds(whose(e.by));
      case "act": {
        if (e.act !== "graze") return sound.holds(whose(e.by));
        const again = performance.now() - burnt < ONE;
        burnt = performance.now();
        return sound.burn(again ? { gain: -8 } : {});
      }
      case "dark": for (let i = 0; i < n; i++) sound.day({ after: i * LIGHT }); return;
      default: return undefined;
    }
  };
  return {
    knows: (f) => {
      for (const x of f.foes) kinds.set(x.id, x.kind);
      for (const x of f.things) if (x.of) kinds.set(x.id, x.of);
    },
    say: (e) => {
      if (e.t === "enter" && e.id !== undefined && e.kind !== undefined) kinds.set(e.id, e.kind);
      const was = e.t === "break" ? kinds.get(e.id ?? "") : undefined;
      if (e.wreck && was !== undefined) kinds.set(e.wreck, was);
      says(e);
    },
  };
}
