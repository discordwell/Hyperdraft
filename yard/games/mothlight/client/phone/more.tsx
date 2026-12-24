// What a page on a phone holds below its fold, said where the thumb is: a mark at the foot of what scrolls, or the things
// themselves by the page's buttons. A press goes to them; a swipe does too.

import type { ReactNode } from "react";
import { useEffect, useLayoutEffect, useState } from "react";

/** What scrolls in `el`, handed over as its `ref`, and whether more than `least` px of it stand under its foot. */
export function useBelow(least: number): { readonly ref: (el: HTMLElement | null) => void; readonly below: boolean; readonly on: (to: "end" | "next") => void } {
  const [el, setEl] = useState<HTMLElement | null>(null);
  const [below, setBelow] = useState(false);
  const read = () => setBelow(el !== null && el.scrollHeight - el.scrollTop - el.clientHeight > least);
  // Read at every drawing: what stands in it may have changed.
  useLayoutEffect(read);
  useEffect(() => {
    if (el === null) return;
    el.addEventListener("scroll", read, { passive: true });
    const sizes = typeof ResizeObserver === "function" ? new ResizeObserver(read) : null;
    for (const x of [el, ...el.children]) sizes?.observe(x);
    return () => {
      el.removeEventListener("scroll", read);
      sizes?.disconnect();
    };
  }, [el]);
  return { ref: setEl, below, on: (to) => el?.scrollBy({ top: to === "end" ? el.scrollHeight : el.clientHeight * 0.8, behavior: "smooth" }) };
}

export const Down = ({ size = 22 }: { readonly size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** A column that scrolls, with a mark at its foot while something still stands under it. */
export function Scrolls({ className, region, children }: { readonly className: string; readonly region: string; readonly children: ReactNode }) {
  const { ref, below, on } = useBelow(14);
  return (
    <div className="ph-scrolls">
      <div ref={ref} className={className} data-region={region} data-below={below ? "" : undefined}>{children}</div>
      {below && (
        <button type="button" className="ph-more" data-control="scroll-more" aria-label="More below" onClick={() => on("next")}>
          <Down />
        </button>
      )}
    </div>
  );
}
