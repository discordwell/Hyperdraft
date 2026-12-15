// A harness test keeps its own worker-lock folder; it never waits on the machine's (2026-12-15).
//
// The lock's folder is the machine's, `~/.cache/yard/workers`, unless `YARD_LOCK_DIR` names another, and it holds the
// one browser slot too. A test that drives `advance` to a stage's end reached it: while a live game's look round held
// the browser, harness/brief/test/runner.test.ts stood until its timeout (twice 480 s, alone), and a stage of that same
// run could not end for it. A stage's end runs the suite under its own held slots, which it hands down as
// `YARD_LOCK_DIR` and `YARD_LOCK_COVER`, so an unset folder is not the only way in: the folder is replaced, not
// defaulted, and the cover and the kind go with it.
//
// The configs that drive `advance` or a stage's end load this file as a setup file. A test that plants holders sets its
// own folder after this, as before.

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dir = mkdtempSync(join(tmpdir(), "yard-test-lock-"));
process.env["YARD_LOCK_DIR"] = dir;
delete process.env["YARD_LOCK_COVER"];
delete process.env["YARD_LOCK_KIND"];
process.on("exit", () => rmSync(dir, { recursive: true, force: true }));
