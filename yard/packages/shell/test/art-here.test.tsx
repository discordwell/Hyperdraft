// A page that draws something of the next one unseen does so once that has come (art/use-coming.ts `useHere`): until then
// what he looks at has the line alone.

import { act } from "react";
import { beforeEach, expect, it, vi } from "vitest";
import { forgetComing, hasLanded } from "../src/art/coming.ts";
import { useHere } from "../src/art/use-coming.ts";
import { mounted } from "./mounted.ts";

const Next = (props: { readonly of: readonly string[] }) => <p>{useHere(props.of) ? "drawn" : "not yet"}</p>;
const here = (url: string) => act(async () => hasLanded(url));

beforeEach(() => {
  forgetComing();
  vi.stubGlobal("Image", class {});
});

it("is drawn again as the last of its pictures comes, in whichever order they do", async () => {
  const page = await mounted(<Next of={["a.webp", "b.webp"]} />);
  expect(page.says()).toBe("not yet");
  await here("b.webp");
  expect(page.says()).toBe("not yet");
  await here("a.webp");
  expect(page.says()).toBe("drawn");
});

it("waits for nothing where there is nothing, or all of it is here", async () => {
  expect((await mounted(<Next of={[]} />)).says()).toBe("drawn");
});
