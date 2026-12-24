// Serves a built game the way the site does, for what is measured of its first minute (slow.ts): HTTP/2, text packed with
// brotli, `assets/` kept for a year and everything else asked for anew. packages/shell/gfx/serve.ts speaks HTTP/1.1, where a
// browser asks for six files at a time and the line is shared otherwise.
//
// A browser speaks HTTP/2 over TLS alone. The key is made as the server starts, in a folder that goes with the process, and
// the browser is told to trust this one (`trust`): it keeps no file of a page whose certificate it was told to overlook, and
// a second visit would be measured as a first.

import { spawnSync } from "node:child_process";
import { X509Certificate, createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createSecureServer } from "node:http2";
import type { AddressInfo } from "node:net";
import { extname, join, normalize, resolve } from "node:path";
import { brotliCompressSync, constants } from "node:zlib";
import { SUBPATH, TYPES, keeps } from "../../packages/shell/gfx/serve.ts";
import { removeDir, tempDir } from "../../packages/tmp/src/index.ts";

/** What the site packs: the rest is packed already. */
const TEXT = new Set([".html", ".js", ".css", ".json", ".svg", ".webmanifest"]);

type Key = { readonly key: string; readonly cert: string };
function makeKey(): Key {
  const dir = tempDir("yard-key-");
  try {
    const [key, cert] = [join(dir, "key.pem"), join(dir, "cert.pem")];
    const r = spawnSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "2", "-subj", "/CN=127.0.0.1", "-keyout", key, "-out", cert], { encoding: "utf8" });
    if (r.status !== 0) throw new Error(`openssl made no key to serve HTTP/2 with: ${r.error?.message ?? r.stderr.trim().split("\n").at(-1)}`);
    return { key: readFileSync(key, "utf8"), cert: readFileSync(cert, "utf8") };
  } finally {
    removeDir(dir);
  }
}

/** The browser's flag that trusts a certificate, by its public key. Chrome hears it only with a profile folder of its own, which Playwright gives it. */
const trustOf = (cert: string): string => `--ignore-certificate-errors-spki-list=${createHash("sha256").update(new X509Certificate(cert).publicKey.export({ type: "spki", format: "der" })).digest("base64")}`;

export type SiteServer = { readonly url: string; /** What a browser that opens it is started with. */ readonly trust: string; close(): void };

/** Serves the build in `dir` under SUBPATH, on a free port with 0. A run's record is taken and dropped. */
export async function serveAsSite(port: number, dir: string): Promise<SiteServer> {
  const root = resolve(dir), pem = makeKey(), packed = new Map<string, Buffer>();
  const server = createSecureServer({ ...pem, allowHTTP1: true }, (req, res) => {
    const end = (status: number, head: Record<string, string | number> = {}, body?: Buffer): void => {
      res.writeHead(status, head);
      if (body === undefined) res.end();
      else res.end(body);
    };
    const { pathname } = new URL(req.url, "https://x");
    if (pathname === "/favicon.ico" || req.method === "POST") return end(204);
    const rel = pathname.startsWith(SUBPATH) ? decodeURIComponent(pathname.slice(SUBPATH.length)).replace(/(^|\/)$/, "$1index.html") : null;
    const file = rel === null ? null : normalize(join(root, rel));
    if (rel === null || file === null || !file.startsWith(root)) return end(404);
    readFile(file).then((body) => {
      const ext = extname(file), etag = `"${createHash("sha1").update(body).digest("hex").slice(0, 16)}"`;
      const head = { "content-type": TYPES[ext] ?? "application/octet-stream", "cache-control": keeps(rel), etag };
      if (req.headers["if-none-match"] === etag) return end(304, head);
      // Music is asked for in parts, and one that starts in the middle of a file is given its part, as the site does.
      const part = /^bytes=(\d+)-(\d*)$/.exec(String(req.headers["range"] ?? ""));
      if (part !== null && Number(part[1]) < body.length) {
        const [from, to] = [Number(part[1]), part[2] === "" ? body.length - 1 : Math.min(Number(part[2]), body.length - 1)];
        return end(206, { ...head, "accept-ranges": "bytes", "content-range": `bytes ${from}-${to}/${body.length}`, "content-length": to - from + 1 }, body.subarray(from, to + 1));
      }
      if (!TEXT.has(ext) || !/\bbr\b/.test(String(req.headers["accept-encoding"] ?? ""))) return end(200, { ...head, "content-length": body.length }, body);
      const small = packed.get(etag) ?? brotliCompressSync(body, { params: { [constants.BROTLI_PARAM_QUALITY]: 9 } });
      packed.set(etag, small);
      end(200, { ...head, "content-encoding": "br", "content-length": small.length }, small);
    }).catch(() => end(404));
  });
  const sessions = new Set<{ destroy(): void }>();
  server.on("session", (s) => void (sessions.add(s), s.once("close", () => sessions.delete(s))));
  await new Promise<void>((done, fail) => void server.once("error", fail).listen(port, "127.0.0.1", done));
  return {
    url: `https://127.0.0.1:${(server.address() as AddressInfo).port}${SUBPATH}`,
    trust: trustOf(pem.cert),
    close: () => {
      server.close();
      for (const s of sessions) s.destroy();
    },
  };
}
