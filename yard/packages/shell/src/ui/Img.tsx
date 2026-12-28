// A picture by its address, for a page that has nothing to stand in for it: one that did not come is asked for again
// (art/use-again.ts). A picture of the art table by its key is `Art`.

import type { ComponentProps } from "react";
import { useAgain } from "../art/use-again.ts";

export const Img = (props: Omit<ComponentProps<"img">, "src" | "onError"> & { readonly src: string }) => <img alt="" draggable={false} {...props} {...useAgain(props.src)} />;
