// The event log builder. Unit: engine (U1).
//
// Every top-level entry is a block, so an event emitted with no block open is
// a bug in its caller and throws (enabled logs only). `step` opens a block for
// every action it applies.

import type { EventLog } from "../rules.ts";
import type { BlockKind, EventBlock, GameEvent, LogEntry } from "../events.ts";

type OpenBlock = { readonly block: BlockKind; readonly label: string; readonly children: LogEntry[] };

const quiet: EventLog = {
  enabled: false,
  emit() {},
  open() {},
  close() {},
  take() {
    return [];
  },
};

/** A log that nests blocks; with `enabled` false every method is a no-op and take() returns []. */
export function createLog(enabled: boolean): EventLog {
  if (!enabled) return quiet;
  let done: EventBlock[] = [];
  const open: OpenBlock[] = [];
  return {
    enabled: true,
    emit(event: GameEvent) {
      const top = open.at(-1);
      if (top === undefined) throw new Error(`event ${event.e} emitted outside a block`);
      top.children.push(event);
    },
    retract(event: GameEvent) {
      const top = open.at(-1);
      const at = top === undefined ? -1 : top.children.lastIndexOf(event);
      if (at !== -1) top!.children.splice(at, 1);
    },
    open(block: BlockKind, label: string) {
      open.push({ block, label, children: [] });
    },
    close() {
      const top = open.pop();
      if (top === undefined) throw new Error("close() with no open block");
      const finished: EventBlock = { block: top.block, label: top.label, children: top.children };
      const parent = open.at(-1);
      if (parent === undefined) done.push(finished);
      else parent.children.push(finished);
    },
    take() {
      if (open.length > 0) throw new Error(`take() with ${open.length} block(s) still open: ${open.map((b) => b.block).join(", ")}`);
      const out = done;
      done = [];
      return out;
    },
  };
}
