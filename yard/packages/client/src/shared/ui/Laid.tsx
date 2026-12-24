// A picture laid in a box as its background. The browser tells nobody when one fails, so it is asked for beside the box,
// and one that came only at a later asking (assets/retry.ts) is laid in anew.

import type { ComponentPropsWithoutRef } from "react";
import { useEffect, useState } from "react";
import { cameLate } from "../assets/retry.ts";

/** The `background-image` of a picture; null, none yet. */
export function useLaid(url: string | null): string {
  const [late, setLate] = useState<string | null>(null);
  useEffect(() => {
    if (url === null) return;
    let live = true;
    void cameLate(url).then((l) => {
      if (l && live) setLate(url);
    });
    return () => void (live = false);
  }, [url]);
  return url === null ? "none" : `url(${late === url ? `${url}#again` : url})`;
}

export function Laid({ url, style, ...rest }: { readonly url: string | null } & ComponentPropsWithoutRef<"span">) {
  return <span {...rest} style={{ ...style, backgroundRepeat: "no-repeat", backgroundImage: useLaid(url) }} />;
}
