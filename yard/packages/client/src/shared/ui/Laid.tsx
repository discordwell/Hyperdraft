// A picture laid in a box as its background. The browser tells nobody when one fails, so it is asked for beside the box,
// and one that came only at a later asking (assets/retry.ts) is laid in anew.

import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { useEffect, useState } from "react";
import { cameLate } from "../assets/retry.ts";

function useAsked(url: string | null): { readonly image: string; readonly lost: boolean } {
  const [late, setLate] = useState<string | null>(null);
  const [lost, setLost] = useState<string | null>(null);
  useEffect(() => {
    if (url === null) return;
    let live = true;
    void cameLate(url).then((l) => {
      if (l !== false && live) (l === null ? setLost : setLate)(url);
    });
    return () => void (live = false);
  }, [url]);
  return { image: url === null ? "none" : `url(${late === url ? `${url}#again` : url})`, lost: url !== null && lost === url };
}

/** The `background-image` of a picture; null, none yet. */
export const useLaid = (url: string | null): string => useAsked(url).image;

/** `without`: what stands in the box where the picture never came. */
export function Laid({ url, without, style, ...rest }: { readonly url: string | null; readonly without?: ReactNode } & Omit<ComponentPropsWithoutRef<"span">, "children">) {
  const { image, lost } = useAsked(url);
  return (
    <span {...rest} style={{ ...style, backgroundRepeat: "no-repeat", backgroundImage: image }}>
      {lost && without}
    </span>
  );
}
