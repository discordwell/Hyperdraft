// The story's screens (story.tsx): which of its pictures a screen asks for.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import { forgetComing, hasLanded } from "../../../../packages/shell/src/art/coming.ts";
import { filesOf } from "../../../../packages/shell/src/art/resolve.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import client from "../index.tsx";
import { STORY } from "../story.tsx";

afterEach(() => {
  forgetComing();
  vi.unstubAllGlobals();
});

function drawn(at: number): string {
  const b = boxFor({ w: 1728, h: 934 }, "desk");
  if (!b.ok) throw new Error("no box");
  const page = STORY.draw!({ screen: STORY.screens![at]!, box: b.box, level: "light", skip: null, dots: null, go: null });
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: { game: client } as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, page)));
}

// Regression (measured on the owner's line, 2026-12-24): the second screen's picture shared the line with the first's, and
// the story's first page came three seconds later than it could.
it("asks for the next screen's picture only once that has come, and has it there unseen from then on", () => {
  vi.stubGlobal("Image", class {});
  const pictures = STORY.screens!.map((s) => filesOf(client.art, s.picture)[0]!);
  const asks = (html: string) => pictures.map((url) => html.includes(`src="${url}"`));
  expect(asks(drawn(0))).toEqual(pictures.map((_, i) => i === 0));
  hasLanded(pictures[0]!);
  expect(asks(drawn(0))).toEqual(pictures.map((_, i) => i === 0));
  hasLanded(pictures[1]!);
  expect(asks(drawn(0))).toEqual(pictures.map((_, i) => i <= 1));
  expect(drawn(0)).toContain("data-next");
  expect(drawn(pictures.length - 1)).not.toContain("data-next");
});
