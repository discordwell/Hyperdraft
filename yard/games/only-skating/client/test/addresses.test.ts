// The build's files may lie at another address than the page (ADDENDUM-470, 2026-12-24).

import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";
import { ownAddresses } from "../../../../packages/shell/test/addresses.ts";

it("nobody puts an address together from the page's own", () => {
  expect(ownAddresses(fileURLToPath(new URL("..", import.meta.url)))).toEqual([]);
});
