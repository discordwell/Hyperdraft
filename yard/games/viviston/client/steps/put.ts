// The steps on a card that is not drawn by React.

import { createElement } from "react";
import { flushSync } from "react-dom";
import type { Root } from "react-dom/client";
import { createRoot } from "react-dom/client";
import { Steps } from "./draw.tsx";
import type { Frame } from "./play.ts";

/** A place that shows the steps it is given last, at once, so that it can be measured. */
export class Shelf {
  private readonly el = document.createElement("span");
  private readonly root: Root = createRoot(this.el);
  private shown: readonly Frame[] | null = null;
  /** null: there is nothing to see. */
  put(frames: readonly Frame[] | null): HTMLElement | null {
    if (frames !== this.shown) flushSync(() => this.root.render(createElement(Steps, { frames })));
    this.shown = frames;
    return frames === null ? null : this.el;
  }
}
