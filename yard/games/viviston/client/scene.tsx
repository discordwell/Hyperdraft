// A page of the logbook: the painting somebody aboard made of it. Where it is not painted yet, the leaf is ruled for the
// sea and holds what it will show, in words.

import { useMemo } from "react";
import { painted } from "./art.ts";
import type { Pt } from "./shapes.ts";
import { dealt, strand } from "./shapes.ts";

export function Scene({ slot, says }: { readonly slot: string; readonly says: string }) {
  const url = painted(slot);
  const waves = useMemo(() => {
    const r = dealt(slot);
    const line = (y: number, x0: number, x1: number, high: number): string => strand(Array.from({ length: 9 }, (_, i): Pt => [x0 + ((x1 - x0) * i) / 8, y + (r() - 0.5) * high]));
    return [line(128, 14, 286, 1.4), ...Array.from({ length: 7 }, (_, i) => { const x = 16 + r() * 190; return line(137 + i * 7.4 + r() * 3, x, x + 34 + r() * 56, 2.6); })];
  }, [slot]);
  if (url !== null) return <figure className="hf-scene" style={{ backgroundImage: `url("${url}")` }} role="img" aria-label={says} />;
  return (
    <figure className="hf-scene" data-blank="true">
      <svg viewBox="0 0 300 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">{waves.map((d, i) => <path key={i} d={d} strokeWidth={i === 0 ? 1.1 : 0.7} />)}</svg>
      <figcaption>{says}</figcaption>
    </figure>
  );
}
