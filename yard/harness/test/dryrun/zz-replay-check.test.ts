// The checker's diagnostic copy of dryrun.test.ts "the replayed transitions": the same walk alone, printing the journal
// rows of the advance whose replay differs. Removed once read.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { NO_STOPS } from "./scripts.ts";
import { DryRun, step } from "./session.ts";

const maybe = (file: string): string => (existsSync(file) ? readFileSync(file, "utf8") : "");

it("replays", async () => {
  const run = new DryRun({ ...NO_STOPS, name: "replayed-check" });
  try {
    let replays = 0;
    for (let i = 0; i < 300 && replays < 40 && run.outs.at(-1)?.standing !== "finished"; i++) {
      const state = join(run.dir, "state.json");
      const before = readFileSync(state, "utf8");
      const rows = run.journal().length;
      const out = await run.advance();
      if (run.journal().length > rows) {
        const after = readFileSync(state, "utf8");
        const added = run.journal().slice(rows);
        writeFileSync(state, before);
        await run.advance();
        const again = readFileSync(state, "utf8");
        if (again !== after) {
          process.stderr.write(`REPLAY DIFFERS at step ${i} (${out.standing})\nfirst advance's rows:\n${added.map((r) => JSON.stringify(r).slice(0, 300)).join("\n")}\nreplay's rows:\n${run.journal().slice(rows + added.length).map((r) => JSON.stringify(r).slice(0, 300)).join("\n")}\n`);
          process.stderr.write(`before T1: ${JSON.stringify(JSON.parse(before).stages.T1).slice(0, 400)}\n`);
        }
        expect(again).toBe(after);
        replays += 1;
      }
      await step(run, () => {});
    }
    void maybe;
  } finally {
    run.remove();
  }
}, 900_000);
