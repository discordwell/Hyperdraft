# @yard/lock: one worker lock for the machine

The sim's pool, the lab's pool and the loops' test runners take their worker threads from one count for the whole
machine, whoever started them (`docs/yard/harness/BUILD.md` E1; DESIGN.md 2.5, "Sim workers"). Jobs from different
sessions share the fast cores and never stack.

## The rules

- **Slots.** The machine has `machineSlots()`: the fast cores less 4, at least 1. That is 8 on this machine
  (`slots.sim-workers` in `harness/targets.ts`). `YARD_LOCK_SLOTS` sets another count; the tests use it to lower
  the cap.
- **The folder.** `~/.cache/yard/workers`, outside git. `YARD_LOCK_DIR` names another. Each holder has one file,
  named for its process id, with what it wants, the least it starts with, what it holds and when it asked.
- **A thread a slot.** A pool starts a worker thread for each slot it is granted, up to its `--workers`, and gives
  the slot back once the thread has ended. `--workers N` narrows a pool; asking for more than the machine has asks
  for the machine's slots.
- **Shares.** Each job first gets its least, in the order the jobs asked. The rest is split evenly. A job above its
  share while another waits gives slots back at its next job boundary, and grows back when slots are free. So a lab
  pass that holds every slot lets a loop in within one lab job.
- **Dead holders.** A holder whose process is gone frees its slots on the next poll of any waiter (polls are 100 ms
  apart). A file untouched for 10 minutes is dead too; a live holder touches its file every 30 s. This catches a
  reused process id or a zombie. A mutex left by a holder that died inside it is broken, at once or after 10 s.
- **Covered processes.** `withSlots(n, fn)` gives `fn` the slots and env vars for the processes it starts. A pool in
  such a process takes no slots of its own, because the loop has already counted them. Without this, a test that
  starts a pool under a loop holding the slots would wait for ever.
- **Waiting.** A job that has waited a second prints who holds the slots, and prints it again each minute.

## The API

```ts
import { lease, withSlots, holders } from "../../lock/src/index.ts";

// A pool: start a thread per granted slot, give it back when the thread ends.
const l = lease(workers, { what: "sim runs", onGrant: (n) => startThreads(n), onExcess: (n) => endIdleThreads(n) });
l.give(1);      // a thread ended; the lease may take the slot again later
l.setWant(k);   // the job needs at most k now (no jobs left for more)
l.release();    // in a finally

// A loop that starts a test runner: the runner is sized when it starts.
await withSlots(7, ({ slots, env }) => run("vitest", [`--maxWorkers=${slots}`], { env: { ...process.env, ...env } }));
```

A browser job (a graphics loop, a gate's records, a screens tool) holds one of the machine's browser slots
(`slots.browsers`, one; `YARD_BROWSER_SLOTS` raises it for a test) while it runs, in a folder of its own beside the
workers' (`<folder>/browsers`), with the same dead-holder rules. What it starts is covered by it:

```ts
import { withBrowser } from "../../lock/src/index.ts";

await withBrowser("pnpm gfx --game delve", (env) => run(cmd, { env: { ...process.env, ...env } }));
```

`node packages/lock/bin/lock.ts` prints the folder: the slots, each holder, what it holds and its share; then the
browser slots and who holds them.

## Tests

- `test/browsers.test.ts`: the browser slots (`withBrowser`, `slots.browsers`): one job at a time, a covered step, a dead holder.
- `test/shares.test.ts`, `test/lock.test.ts`, `test/pools.test.ts`: the fast tests, in a folder of their own with 2
  or 3 slots. They cover the split, killed and stale holders, the mutex, shares and shedding, the order of waiters,
  `withSlots` and covered processes, and the real sim and lab pools.
- `test/pools.soak.test.ts`: BUILD.md's check. Two processes each start a pool asking for 8, one the sim's and one the
  lab's. The operating system's thread count is sampled every 100 ms, and the live worker threads of both never pass
  the slots. The slots are lowered to 3, so the check never fills the machine.

Run them from `yard/` with `node_modules/.bin/vitest run --config packages/lock/vitest.config.ts`. Set
`YARD_LOCK_SOAK=1` to include the soak test.
