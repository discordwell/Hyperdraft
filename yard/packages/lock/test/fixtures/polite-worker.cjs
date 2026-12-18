// polite.test.ts runs this: a thread that starts a worker, which takes the priority polite.ts gives it; it prints both.
const { Worker, isMainThread, parentPort } = require("node:worker_threads");
const os = require("node:os");
const { pathToFileURL } = require("node:url");
const { join } = require("node:path");
if (isMainThread) {
  const w = new Worker(__filename);
  w.on("message", (m) => console.log(JSON.stringify({ ...m, main: os.getPriority() })));
} else {
  import(pathToFileURL(join(__dirname, "..", "..", "src", "polite.ts")).href).then((p) => {
    const set = p.beNice();
    parentPort.postMessage({ set, worker: os.getPriority() });
  });
}
