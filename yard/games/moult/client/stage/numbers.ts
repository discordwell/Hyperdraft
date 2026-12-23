// What a blow came to, over whoever took it and where it landed: white with a dark edge, as large as it was great. The
// stage says which stand there now (company.ts `Struck`); this lays them on the page, one element for each.

import type { Struck } from "./company.ts";
import { CUT_OUT, paintOf } from "../signs/signs.ts";
import { SIGNED, standsFor, written } from "./company.ts";
import { clamp, ease, part } from "./shape.ts";

const INKS: Readonly<Record<Struck["how"], string>> = { hit: "#fffdf6", held: "#cfdde8", guard: "#cfdde8", heal: "#cfe6cf", might: "#f6d9a8" };
/** The sign of the rule it comes of, before it, and of what rises, after it: painted, and cut out of whatever it stands before. */
function signed(id: string, px: number, before: boolean): HTMLSpanElement {
  const el = document.createElement("span"), size = Math.round(px * SIGNED.px);
  el.dataset["sign"] = id;
  el.innerHTML = `<svg width="${size}" height="${size}" viewBox="0 0 24 24" style="display:block;overflow:visible;--e:6">${paintOf(id)}</svg>`;
  Object.assign(el.style, { flex: "none", filter: CUT_OUT, [before ? "marginRight" : "marginLeft"]: `${px * (SIGNED.with - SIGNED.px)}px` });
  return el;
}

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
          const [n, sign] = written(s);
          el.append(...(s.why === undefined ? [] : [signed(s.why, s.px, true)]), n, ...(sign === null ? [] : [signed(sign, s.px, false)]));
          Object.assign(el.style, { position: "absolute", display: "flex", alignItems: "center", left: `${s.x}px`, top: `${s.y}px`, fontSize: `${s.px}px`, lineHeight: "1", fontWeight: "700", color: INKS[s.how], webkitTextStroke: `${Math.max(5, s.px * 0.13)}px #12191d`, paintOrder: "stroke fill", textAlign: "center", whiteSpace: "nowrap", willChange: "transform" });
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
