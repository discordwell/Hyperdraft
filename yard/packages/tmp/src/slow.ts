// The globalSetup entry of every vitest config in yard/ that says at the end of a run, last of all, which of its failures
// only ran out of time. A limit in time says how busy the machine was, and not that a thing is wrong. From 19 to 27 December
// about thirty commits each gave one test more of it, in seven games and the shell.
//
// The run stays red: what was not done in time is not known. Landing (harness/run/land-check.ts) and the loops
// (loops/steps.ts) tell the two apart by themselves.

import { availableParallelism, loadavg } from "node:os";
import { relative } from "node:path";
import type { TestProject } from "vitest/node";

/** What a test or a hook that was stopped by its limit says. */
export const OUT_OF_TIME = /^(?:Error: |TestTimeoutError: )?(?:Test|Hook) timed out in \d+ ?ms/;

const isSlow = (e: { readonly message: string }): boolean => OUT_OF_TIME.test(e.message);

/** On the run itself, once it has been said: a config may name this for all its projects or for each of them. */
const SAID = Symbol.for("yard: what was only slow");

export default function setup(project: TestProject): () => void {
  return () => {
    const run = project.vitest as TestProject["vitest"] & { [SAID]?: true };
    if (run[SAID] === true) return;
    run[SAID] = true;
    const slow = new Set<string>();
    let [tests, wrong] = [0, 0];
    for (const m of run.state.getTestModules()) {
      const failed = [...m.children.allTests("failed")].map((t) => t.result()?.errors ?? []);
      // A hook that ran out of time takes its tests with it: they are skipped, and the error is the group's or the file's.
      const hooks = [m, ...m.children.allSuites()].map((x) => x.errors()).filter((all) => all.length > 0);
      for (const errors of [...failed, ...hooks]) {
        if (errors.length > 0 && errors.every(isSlow)) tests++, slow.add(relative(process.cwd(), m.moduleId));
        else wrong++;
      }
    }
    if (tests === 0) return;
    const [load, cores] = [loadavg()[0]!, availableParallelism()], busy = load > cores;
    console.log(
      `\n${busy ? "TOO SLOW TODAY, and not wrong" : "NOT DONE IN TIME"}: ${tests} ran past ${tests === 1 ? "its" : "their"} time limit and failed at nothing else${wrong === 0 ? "" : `; the other ${wrong} did fail`}.\n` +
        `${busy ? `This machine has ${Math.round(load)} jobs for ${cores} cores.` : `This machine is not busy (${Math.round(load)} jobs for ${cores} cores): it may hang.`} Once more, alone:\n` +
        `  pnpm vitest run ${run.vite.config.configFile === undefined ? "" : `--config ${relative(process.cwd(), run.vite.config.configFile)} `}--maxWorkers=1 --testTimeout=600000 --hookTimeout=600000 ${[...slow].join(" ")}\n`,
    );
  };
}
