// The build's files may lie at another address than the page (the shell's lead, 2026-12-24).

import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";
import { ownAddresses } from "../../../../packages/shell/test/addresses.ts";

it("puts no address together from the page's own", () => {
  const asks = { "audio/thread.ts": "asks whether a worker's file is from there", "stage/fetched.ts": "asks whether a picture is" };
  expect(ownAddresses(fileURLToPath(new URL("..", import.meta.url)), asks)).toEqual([]);
});
