// The site's build has no art folder and asks for every painting by its content (scripts/paintings.ts). Regression: the
// paintings that went into git as plain files are on no art server, and one painting out of reach leaves the whole build
// without pictures.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { testDir } from "../../../tmp/src/test.ts";
import { paintingsByContent, plainName, sha } from "../../scripts/paintings.ts";

it("a painting that is a plain file in git is found in art/plain, in a copy that lies in no git", async () => {
  const copy = testDir("yard-paintings-");
  const bytes = Buffer.from("a painting");
  const [plain, cache] = [join(copy, "plain"), join(copy, "cache")];
  mkdirSync(plain);
  writeFileSync(join(plain, plainName(sha(bytes))), bytes);
  const got = await paintingsByContent([[sha(bytes), bytes.length]], cache, plain);
  expect(got.missing).toEqual([]);
  expect(readFileSync(got.at.get(sha(bytes))!)).toEqual(bytes);
});
