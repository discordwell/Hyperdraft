// The pages between two fights come behind the title (laid.tsx): one she goes to is waited for, and drawn once it is here. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/laid.test.tsx

import type { ComponentType } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ViewProps } from "../../../../packages/shell/src/game.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import type { Shape } from "../shape.tsx";

/** laid.tsx as a page has it that has just come, with the pages on their way until `come`. */
async function justCome() {
  vi.resetModules();
  let come = (): void => undefined;
  const way = new Promise<void>((ok) => (come = ok));
  const page = (what: string) => () => createElement("button", { "data-action-key": "goes" }, what);
  const all = (what: string) => ({ run: page(what), reward: page(what), rest: page(what), fence: page(what), study: page(what), ending: page(what), deck: page(what), map: page(what) });
  vi.doMock("../between.ts", async () => (await way, { DESK_PAGES: all("the desk's"), PHONE_PAGES: all("a phone's"), PhoneFight: page("a phone's fight") }));
  return { ...(await import("../laid.tsx")), come };
}

const page = (view: unknown, form: "desk" | "phone") => createElement(view as ComponentType<ViewProps<Shape>>, { model: { obs: null, shown: null, legal: [], scene: 0 }, send: () => undefined, box: { form } } as unknown as ViewProps<Shape>);
/** What a page says. */
const drawn = (view: unknown, form: "desk" | "phone"): string => renderToStaticMarkup(page(view, form)).replace(/<[^>]*>/g, "").replaceAll("&#x27;", "'");

const onPhone = (yes: boolean): void => void vi.stubGlobal("document", { querySelector: (q: string) => (yes && q === '[data-form="phone"]' ? {} : null) });

// What it stands in for on the page is given back by mounted.ts.
afterEach(() => void vi.doUnmock("../between.ts"));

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
    expect(drawn(run, "desk")).toBe("the desk's");
    expect(drawn(run, "phone")).toBe("a phone's");
  });

  it("bring a phone's fight with them, which waits for them too", async () => {
    const { pageNeeds, viewsOf, come } = await justCome();
    onPhone(true);
    expect(pageNeeds("title")).toBeNull();
    const waits = pageNeeds("fight");
    expect(waits).not.toBeNull();
    come();
    await waits;
    expect(drawn(viewsOf(null).fight, "phone")).toBe("a phone's fight");
  });
});

describe("a control that makes a move", () => {
  // Regression (2026-12-24): with the replay speed at Instant a double click that played a card on the stage landed the line
  // on the foe behind it and ended her turn, and one on the map's next stop took up a card of the fight.
  it.each(["run", "fight"] as const)("makes one of a double click on the page of the %s: the second goes to nothing that came to stand there", async (name) => {
    const { pageNeeds, viewsOf, come } = await justCome();
    onPhone(true);
    const waits = pageNeeds("run");
    come();
    await waits;
    const at = await mounted(page(viewsOf(null)[name], "phone"));
    /** Whether a click on the window, there and then, goes on to what it lands on. */
    const goesOn = async (clientX: number, timeStamp: number): Promise<boolean> => {
      let goes = true;
      await at.tells("click", { detail: 1, clientX, clientY: 300, timeStamp, preventDefault: () => (goes = false), stopImmediatePropagation() {} });
      return goes;
    };
    await at.point("data-action-key", "goes");
    await at.click({ detail: 1, clientX: 600, clientY: 300, timeStamp: 5_000 });
    expect(await goesOn(604, 5_150), "the second of the two").toBe(false);
    expect(await goesOn(200, 5_150), "a press somewhere else").toBe(true);
    expect(await goesOn(604, 5_900), "one made there later").toBe(true);
  });
});
