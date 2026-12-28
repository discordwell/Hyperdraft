// Makes the beds' records off the page's own thread.
import type { Done, Order } from "./press.ts";
import { make } from "./records.ts";

const port = self as unknown as { onmessage: ((e: MessageEvent<Order>) => void) | null; postMessage(m: Done, t: Transferable[]): void };
port.onmessage = (e) => {
  const made = make(e.data.ask) as readonly Float32Array<ArrayBuffer>[];
  port.postMessage({ job: e.data.job, made }, made.map((d) => d.buffer));
};
