// The site's build has no art folder and asks for every painting by its content (scripts/paintings.ts). Regression: the
// paintings that went into git as plain files are on no art server, and one painting out of reach leaves the whole build
// without pictures.

import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, expect, it } from "vitest";
import { removeDir, tempDir } from "../../../tmp/src/index.ts";
import { blobOf, paintingsByContent, sha } from "../../scripts/paintings.ts";

const repo = tempDir("yard-paintings-");
afterAll(() => removeDir(repo));

it("a painting that is a plain file in git comes out of the git its cache lies in", async () => {
  const git = (...a: string[]) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", ...a], { cwd: repo });
  const bytes = Buffer.from("a painting");
  git("init", "-q");
  writeFileSync(join(repo, "char.nobody.idle.webp"), bytes);
  git("add", "-A");
  git("commit", "-qm", "in");
  const cache = join(repo, "cache");
  mkdirSync(cache);
  const got = await paintingsByContent([[sha(bytes), bytes.length, blobOf(bytes)]], cache);
  expect(got.missing).toEqual([]);
  expect(readFileSync(got.at.get(sha(bytes))!)).toEqual(bytes);
});
