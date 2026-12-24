// The build's files may lie at another address than the page (ADDENDUM-470, 2026-12-24).

import { fileURLToPath } from "node:url";
import { afterEach, expect, it } from "vitest";
import { ownAddresses } from "../../../shell/test/addresses.ts";
import { HASHES, fileAt, hashed } from "../../src/shared/assets/carried.ts";

afterEach(() => void delete HASHES["bodies/one.webp"]);

// Regression: a picture laid in a sheet went on coming from the page's own server, for its address was begun from the page's.
it("a file the build carries is asked for beside the script that asks, in full", () => {
  HASHES["bodies/one.webp"] = "0123abcd";
  const scripts = new URL("../../src/shared/assets/carried.ts", import.meta.url);
  expect(fileAt("bodies/one.webp")).toBe(new URL(`../${hashed("bodies/one.webp", "0123abcd")}`, scripts).href);
  expect(fileAt("bodies/one.webp")).toMatch(/^file:.*\/assets\/bodies\/one-0123abcd\.webp$/);
});

it("nobody puts an address together from the page's own", () => {
  expect(
    ownAddresses(fileURLToPath(new URL("../../src", import.meta.url)), {
      "game.tsx": "the run log's address, and the page's own with a boss's door taken off",
      "shared/wiki/Frame.tsx": "the page the wiki leads back to",
      "shared/app/newest.ts": "the newest build at the page's address",
      "shared/assets/carried.ts": "where a build puts its files, for the build and for `fileAt`",
      "shared/assets/resolve.ts": "a checkout's lists, and those of a build without its paintings: they lie beside the page",
      "audio/files.ts": "a checkout's list of the sounds",
    }),
  ).toEqual([]);
});
