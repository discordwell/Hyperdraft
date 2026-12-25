// The pages between two fights come behind the title (laid.tsx): one she goes to is waited for, and drawn once it is here. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/laid.test.tsx

import type { ComponentType } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ViewProps } from "../../../../packages/shell/src/game.ts";
import type { Shape } from "../shape.tsx";

/** laid.tsx as a page has it that has just come, with the pages on their way until `come`. */
async function justCome() {
  vi.resetModules();
  let come = (): void => undefined;
  const way = new Promise<void>((ok) => (come = ok));
  const page = (what: string) => () => createElement("i", null, what);
  const all = (what: string) => ({ run: page(what), reward: page(what), rest: page(what), fence: page(what), study: page(what), ending: page(what), deck: page(what), map: page(what) });
  vi.doMock("../between.ts", async () => (await way, { DESK_PAGES: all("the desk's"), PHONE_PAGES: all("a phone's"), PhoneFight: page("a phone's fight") }));
  return { ...(await import("../laid.tsx")), come };
}

const drawn = (view: unknown, form: "desk" | "phone"): string =>
  renderToStaticMarkup(createElement(view as ComponentType<ViewProps<Shape>>, { model: { obs: null, shown: null, legal: [], scene: 0 }, send: () => undefined, box: { form } } as unknown as ViewProps<Shape>));

const onPhone = (yes: boolean): void => void vi.stubGlobal("document", { querySelector: (q: string) => (yes && q === '[data-form="phone"]' ? {} : null) });

afterEach(() => {
  vi.unstubAllGlobals();
  vi.doUnmock("../between.ts");
});

describe("the pages between two fights", () => {
  it("are waited for by whoever goes to one, and stand there once they are here", async () => {
    const { pageNeeds, viewsOf, come } = await justCome();
    const { run } = viewsOf(null);
    onPhone(false);
    for (const page of ["title", "newRun", "fight"]) expect(pageNeeds(page), page).toBeNull();
    const waits = pageNeeds("reward:trophy");
    expect(waits).not.toBeNull();
    expect(drawn(run, "desk")).toBe("");
    come();
    await waits;
    expect(pageNeeds("run")).toBeNull();
    expect(drawn(run, "desk")).toBe("<i>the desk&#x27;s</i>");
    expect(drawn(run, "phone")).toBe("<i>a phone&#x27;s</i>");
  });

  it("bring a phone's fight with them, which waits for them too", async () => {
    const { pageNeeds, viewsOf, come } = await justCome();
    onPhone(true);
    expect(pageNeeds("title")).toBeNull();
    const waits = pageNeeds("fight");
    expect(waits).not.toBeNull();
    come();
    await waits;
    expect(drawn(viewsOf(null).fight, "phone")).toBe("<i>a phone&#x27;s fight</i>");
  });
});
