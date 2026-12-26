// A page whose drawing threw (src/app/stopped.tsx): one line and one way on in place of an empty page, and no going round
// where it stops at the same thing again. The page itself, loaded anew into its run, is gfx/input/stopped.spec.ts.

import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { AGAIN_MS, Stopped } from "../src/app/stopped.tsx";
import { mounted } from "./mounted.ts";

beforeEach(() => void vi.spyOn(console, "error").mockImplementation(() => {}));
afterEach(() => void vi.restoreAllMocks());

let broken = false;
function Fight() {
  if (broken) throw new Error("planted");
  return <p>The fight.</p>;
}
/** A page of a fight, `back` as it came, and what its button asked for. */
async function page({ back = false, saved = true } = {}) {
  let now = 1000;
  const loads: string[] = [];
  broken = false;
  const Page = ({ n }: { readonly n: number }) => (
    <Stopped back={back} saved={() => saved} load={(into) => loads.push(into)} now={() => now}>
      <Fight key={n} />
    </Stopped>
  );
  const p = await mounted(<Page n={0} />);
  return {
    ...p,
    loads,
    stops: async (after: number) => {
      now += after;
      broken = true;
      await p.after(() => p.draw(<Page n={1} />));
    },
    press: async () => {
      await p.point("type", "button");
      await p.click();
    },
  };
}

// Regression (a stranger's run, 2026-12-24): a throw as the page was drawn left it empty, in every game.
it("says that it stopped and that the run is saved, and one press goes on into the run", async () => {
  const p = await page();
  expect(p.says()).toBe("The fight.");
  await p.stops(60_000);
  expect(p.says()).toBe("The page stopped. Your run is saved.Go on");
  await p.press();
  expect(p.loads).toEqual(["run"]);
});

it("offers the title where the page he went on to stops again within seconds, and goes on by itself nowhere", async () => {
  const p = await page({ back: true });
  await p.stops(3000);
  expect(p.says()).toBe("The page stopped again. Your run is saved.To the title");
  expect(p.loads).toEqual([]);
  await p.press();
  expect(p.loads).toEqual(["title"]);
  const late = await page({ back: true });
  await late.stops(AGAIN_MS + 1);
  expect(late.says()).toContain("Go on");
});
