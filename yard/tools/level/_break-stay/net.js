// Keeps the address of everything the page asked for and did not get; says what it has so far.
if (!globalThis.lost404) {
  globalThis.lost404 = [];
  page.on("response", (r) => { if (r.status() >= 400) globalThis.lost404.push(r.status() + " " + r.url()); });
  page.on("requestfailed", (r) => globalThis.lost404.push("failed " + r.url()));
}
return JSON.stringify(globalThis.lost404, null, 1) + " errs " + JSON.stringify(errs);
