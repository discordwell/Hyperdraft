// A harness test keeps its own worker-lock folder; it never waits on the machine's (2026-12-15).
//
// The lock's folder is the machine's, `~/.cache/yard/workers`, unless `YARD_LOCK_DIR` names another, and it holds the
// one browser slot too. A test that reached it stood until its timeout while a live game's look held the browser. A caller
// hands its held slots down as `YARD_LOCK_DIR` and `YARD_LOCK_COVER`, so an unset folder is not the only way in: the
// folder is replaced, not defaulted, and the cover and the kind go with it.
//
// The configs load this file as a setup file. A test that plants holders sets its own folder after this.

import { testDir } from "../../packages/tmp/src/test.ts";

const dir = testDir("yard-test-lock-");
process.env["YARD_LOCK_DIR"] = dir;
delete process.env["YARD_LOCK_COVER"];
delete process.env["YARD_LOCK_KIND"];
