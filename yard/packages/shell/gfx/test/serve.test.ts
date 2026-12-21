// The input specs' web server (gfx/serve.ts). Regression (ask T7-input-port, the second game's slice, 2026-12-11): the
// contract spec served on a fixed port, and a play server another session left there failed it with "address already
// in use" and then "Cannot read properties of undefined". Port 0 takes a free port, its address the one bound; a port
// another program holds is named.

import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { serve } from "../serve.ts";

const dir = mkdtempSync(join(tmpdir(), "yard-serve-"));
writeFileSync(join(dir, "index.html"), "<!doctype html><title>x</title>");
writeFileSync(join(dir, "manifest.webmanifest"), '{"name":"x"}');
afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe("the input specs' web server", () => {
  it("takes a free port for port 0, and its address names the port it bound", async () => {
    const s = await serve(0, dir);
    try {
      expect(s.url).toMatch(/^http:\/\/127\.0\.0\.1:\d+\//);
      expect(s.url).not.toMatch(/:0\//);
      expect((await fetch(`${s.url}index.html`)).status).toBe(200);
    } finally {
      s.close();
    }
  });

  // Regression (the YARD kit, harness-phone, 2026-12-19): the page's manifest was served as application/octet-stream.
  it("serves the page's manifest as a manifest", async () => {
    const s = await serve(0, dir);
    try {
      const r = await fetch(`${s.url}manifest.webmanifest`);
      expect(r.status).toBe(200);
      expect(r.headers.get("content-type")).toBe("application/manifest+json");
    } finally {
      s.close();
    }
  });

  it("names a port another program holds", async () => {
    const other = createServer();
    await new Promise<void>((done) => other.listen(0, "127.0.0.1", () => done()));
    const port = (other.address() as { port: number }).port;
    try {
      await expect(serve(port, dir)).rejects.toThrow(`port ${port} is taken by another program`);
    } finally {
      other.close();
    }
  });
});
