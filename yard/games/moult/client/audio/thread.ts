// A browser starts no worker from a file of another place than its page. One of the page's own, which asks for that file, it does.
// Named as the browser's own is: the build finds a worker's file by the words `new Worker(new URL(...))`.

export const Worker = function (at: URL, how: WorkerOptions): globalThis.Worker {
  if (typeof location === "undefined" || at.origin === location.origin || at.protocol === "data:" || at.protocol === "blob:") return new globalThis.Worker(at, how);
  return new globalThis.Worker(URL.createObjectURL(new Blob([`import ${JSON.stringify(at.href)};`], { type: "text/javascript" })), how);
} as unknown as new (at: URL, how: WorkerOptions) => globalThis.Worker;
