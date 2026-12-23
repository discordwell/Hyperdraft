// The green light that falls on her out of the glass of a Bitaxi ship as it passes (asked for so, 2026-12-23): on her only, for it gives its colour to what is there, and out there is nothing.
import type { Spot } from '../client/fight/arms-types.ts';

/** `shine`: so far round there, 0 to 1, for this picture; `sweeps`, before each picture: whoever did not shine in the last one is out; `dark`: all are. */
export function lights(): { shine(id: string, at: Spot, r: number, how: number): void; sweeps(): void; dark(): void } {
  const had = new Map<string, HTMLElement>(), shone = new Set<string>(), made = (id: string): HTMLElement | null => {
    const under = document.getElementById('hf-under'); if (under === null) return null; const el = document.createElement('i');
    el.style.cssText = 'position:absolute;left:0;top:0;width:200px;height:200px;margin:-100px;pointer-events:none;mix-blend-mode:color;background:radial-gradient(closest-side,rgba(96,214,84,.08) 12%,rgba(96,214,84,.22) 40%,rgba(96,214,84,.08) 72%,transparent);'; under.append(el); had.set(id, el); return el;
  };
  return {
    shine(id, at, r, how) { const el = had.get(id) ?? made(id); shone.add(id); if (el !== null) { el.style.opacity = how.toFixed(3); el.style.transform = `translate(${at.x.toFixed(1)}px,${at.y.toFixed(1)}px) scale(${(r / 100).toFixed(3)})`; } },
    sweeps() { for (const [id, el] of had) if (!shone.has(id)) { el.remove(); had.delete(id); } shone.clear(); },
    dark() { for (const el of had.values()) el.remove(); had.clear(); },
  };
}
