// One page laid over another: it slides over what is there, and slides off again the way it came. The page under it stays
// until the one that comes has come, however slowly this machine draws it.

import type { AnimationEvent, ReactNode } from "react";
import { useState } from "react";
import { usePace } from "../shared/app/pace.ts";

/** A page by its `key`: two with one key are one page, whose content changes where it lies. */
export type Page = { readonly key: string; readonly shows: ReactNode };

/** `page` over what lies behind, or nothing; `leaves`: when it goes for good it slides off, and is not simply gone. */
export function Laid(props: { readonly page: Page | null; readonly leaves?: boolean }) {
  const { page, leaves = true } = props;
  const pace = usePace();
  const [now, setNow] = useState<{ readonly page: Page | null; readonly under: Page | null }>({ page, under: null });
  const seen = now.page?.key === page?.key ? now : { page, under: pace === 0 || (page === null && !leaves) ? null : now.page };
  if (seen !== now) setNow(seen);
  const { under } = seen;
  const moved = (e: AnimationEvent) => {
    if (e.target === e.currentTarget) setNow((n) => ({ ...n, under: null }));
  };
  return (
    <>
      {under !== null && (
        <div key={under.key} className="laid" data-laid={page === null ? "leaves" : "under"} aria-hidden="true" inert onAnimationEnd={page === null ? moved : undefined}>
          {under.shows}
        </div>
      )}
      {page !== null && (
        <div key={page.key} className="laid" data-laid="comes" onAnimationEnd={moved}>
          {page.shows}
        </div>
      )}
    </>
  );
}
