// What a blow came to, over whoever took it and where it landed: white with a dark edge, as large as it was great. The
// stage says which stand there now (company.ts `Struck`); this lays them on the page, one element for each.

import type { Struck } from "./company.ts";
import { standsFor, wordsOf, written } from "./company.ts";
import { clamp, ease, part } from "./shape.ts";

const INKS: Readonly<Record<Struck["how"], string>> = { hit: "#fffdf6", held: "#cfdde8", guard: "#cfdde8", heal: "#cfe6cf", might: "#f6d9a8" };
/** The words on it: the title of the rule it comes of, over it, and what it is, after it. */
const said = (words: string, px: number, over: boolean): HTMLSpanElement => {
  const el = document.createElement("span");
  el.textContent = words;
  Object.assign(el.style, { fontSize: `${wordsOf(px)}px`, webkitTextStroke: "5px #12191d", ...(over ? { display: "block", lineHeight: "1.1" } : { marginLeft: "0.25em" }) });
  return el;
};

export function numbersIn(host: HTMLElement): { show(now: readonly Struck[], clock: number, still: boolean): void } {
  const drawn = new Map<number, HTMLSpanElement>();
  return {
    show(now, clock, still) {
      for (const [id, el] of drawn) if (!now.some((s) => s.id === id)) { el.remove(); drawn.delete(id); }
      for (const s of now) {
        let el = drawn.get(s.id);
        if (el === undefined) {
          el = document.createElement("span");
          el.className = "display";
          el.dataset["struck"] = s.how;
          const [n, word] = written(s);
          el.append(...(s.why === undefined ? [] : [said(s.why, s.px, true)]), n, ...(word === "" ? [] : [said(word, s.px, false)]));
          Object.assign(el.style, { position: "absolute", left: `${s.x}px`, top: `${s.y}px`, fontSize: `${s.px}px`, lineHeight: "1", fontWeight: "700", color: INKS[s.how], webkitTextStroke: `${Math.max(5, s.px * 0.13)}px #12191d`, paintOrder: "stroke fill", textAlign: "center", whiteSpace: "nowrap", willChange: "transform" });
          host.append(el);
          drawn.set(s.id, el);
        }
        // It comes on large and shuts to its size, stands, and goes up as it goes.
        const u = clock - s.t, stands = standsFor(s), on = still ? 1 : ease.out(clamp(u / 110)), off = still ? 0 : part(u, stands - 150, stands);
        el.style.transform = `translate(-50%, ${-50 - 18 * ease.in(off)}%) scale(${1.5 - 0.5 * on})`;
        el.style.opacity = `${1 - off}`;
      }
    },
  };
}
