// The owner, 12-24: "every game should have a "Regular" and a "Hard" difficulty options, as well as a tutorial that you can click on".

import { createElement } from "react";
import { expect, test, vi } from "vitest";
import { TitlePage, onceSeen } from "../title.tsx";
import { RUN, drawn } from "./drawn.tsx";

const page = (run?: Parameters<typeof drawn>[4]) => drawn({ w: 1440, h: 800 }, "desk", (p) => createElement(TitlePage, p), {}, run);
const controls = (html: string) => [...html.matchAll(/<button[^>]*data-control="([^"]+)"[^>]*>/g)].map(([tag, c]) => (tag.includes("pid-first") ? `${c}*` : c));

test("the first page starts a run by one key, and who has never played has TUTORIAL lit", () => expect(controls(page())).toEqual(["new-regular", "new-hard", "lesson*", "settings", "rules"]));

// After the press the page stood still for a second and nothing answered: the run was worked out before the key was drawn pressed (12-24).
test("a run begins only when the key that was pressed has been seen to stay down", () => {
  const did: string[] = [];
  vi.stubGlobal("document", { visibilityState: "visible" });
  vi.stubGlobal("requestAnimationFrame", (f: () => void) => void (did.push("frame"), f()));
  vi.useFakeTimers({ toFake: ["setTimeout"] });
  onceSeen(() => did.push("run"));
  expect(did).toEqual(["frame"]);
  vi.runAllTimers();
  expect(did).toEqual(["frame", "run"]);
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
