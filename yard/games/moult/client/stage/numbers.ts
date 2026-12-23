// What a blow came to, over whoever took it and where it landed: white with a dark edge, as large as it was great. The
// stage says which stand there now (company.ts `Struck`); this lays them on the page, one element for each.

import type { Struck } from "./company.ts";
import { STANDS_MS } from "./company.ts";
import { clamp, ease, part } from "./shape.ts";

const INKS: Readonly<Record<Struck["how"], string>> = { hit: "#fffdf6", held: "#cfdde8", guard: "#cfdde8", heal: "#cfe6cf" };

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
          el.textContent = `${s.how === "guard" || s.how === "heal" ? "+" : ""}${s.n}`;
          Object.assign(el.style, { position: "absolute", left: `${s.x}px`, top: `${s.y}px`, fontSize: `${s.px}px`, lineHeight: "1", fontWeight: "700", color: INKS[s.how], webkitTextStroke: `${Math.max(5, s.px * 0.13)}px #12191d`, paintOrder: "stroke fill", whiteSpace: "nowrap", willChange: "transform" });
          host.append(el);
          drawn.set(s.id, el);
        }
        // It comes on large and shuts to its size, stands, and goes up as it goes.
        const u = clock - s.t, on = still ? 1 : ease.out(clamp(u / 110)), off = still ? 0 : part(u, STANDS_MS - 150, STANDS_MS);
        el.style.transform = `translate(-50%, ${-50 - 18 * ease.in(off)}%) scale(${1.5 - 0.5 * on})`;
        el.style.opacity = `${1 - off}`;
      }
    },
  };
}
