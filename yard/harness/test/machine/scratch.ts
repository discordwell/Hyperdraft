// Scratch folders and processes for the machine's tests. Everything lives under one folder in the OS temp folder, removed by
// `cleanup()`, and every process started here is killed there too, whatever a test did.

import { type ChildProcess, spawn } from "node:child_process";
import { mkdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { testDir } from "../../../packages/tmp/src/test.ts";

export type Scratch = {
  readonly root: string;
  /** A folder under the root. */
  dir(name: string): string;
  write(path: string, text: string): string;
  /** A process kept for cleanup. */
  start(cmd: string, args: readonly string[], opts?: { cwd?: string; detached?: boolean; env?: NodeJS.ProcessEnv }): ChildProcess;
  /** A pid to kill at cleanup (a grandchild a test learned of). */
  track(pid: number): void;
  cleanup(): void;
};

/** `tag` names the test file's folder inside. */
export function scratch(tag: string): Scratch {
  const root = join(realpathSync(testDir("yard-n4a-")), tag);
  mkdirSync(root);
  const procs: ChildProcess[] = [];
  const pids = new Set<number>();
  return {
    root,
    dir(name) {
      const d = join(root, name);
      mkdirSync(d, { recursive: true });
      return d;
    },
    write(path, text) {
      const f = join(root, path);
      mkdirSync(dirname(f), { recursive: true });
      writeFileSync(f, text);
      return f;
    },
    start(cmd, args, opts = {}) {
      const p = spawn(cmd, [...args], { cwd: opts.cwd ?? root, detached: opts.detached ?? false, stdio: "ignore", env: opts.env ?? process.env });
      procs.push(p);
      if (p.pid !== undefined) pids.add(p.pid);
      return p;
    },
    track(pid) {
      pids.add(pid);
    },
    cleanup() {
      // Each by its own id, never a group: an id given out again names someone else's group.
      for (const pid of pids)
        try {
          process.kill(pid, "SIGKILL");
        } catch {
          // gone
        }
      rmSync(dirname(root), { recursive: true, force: true });
    },
  };
}
