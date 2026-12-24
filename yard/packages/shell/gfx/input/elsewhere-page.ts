// A build in small for how a game's files come from a second place (scripts/roguelike/from-elsewhere.mjs; elsewhere.touch.spec.ts
// and test/elsewhere.test.ts): a page with one of each thing a game takes from its files, which says what it got, and two
// servers on ports of their own.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import type { Server } from "node:http";
import { createServer } from "node:http";
import type { AddressInfo, Socket } from "node:net";
import { extname, join } from "node:path";
import { TYPES, keeps } from "../serve.ts";

/** The program's own functions: plain JavaScript beside the site's scripts. */
export type Elsewhere = {
  readonly PATIENCE_MS: number;
  readonly HEADERS: Readonly<Record<string, string>>;
  readonly movedFiles: (build: string) => string[];
  readonly secondFiles: (build: string, address: string) => Readonly<Record<string, string>>;
  readonly secondPage: (html: string, there: string, first: string, read: (name: string) => string) => string;
};
export const PROGRAM = join(import.meta.dirname, "../../../../../scripts/roguelike/from-elsewhere.mjs");

/** One green dot. */
const DOT = Buffer.from("R0lGODlhAQABAIAAAAD/AP///ywAAAAAAQABAAACAkQBADs=", "base64");
/** A third of a second of a hum. */
function hum(): Buffer {
  const RATE = 8000, samples = Uint8Array.from({ length: RATE / 3 }, (_, i) => 128 + 40 * Math.sin((i / RATE) * 2 * Math.PI * 220)), head = Buffer.alloc(44);
  head.write("RIFF", 0), head.writeUInt32LE(36 + samples.length, 4), head.write("WAVEfmt ", 8), head.writeUInt32LE(16, 16), head.writeUInt16LE(1, 20), head.writeUInt16LE(1, 22);
  head.writeUInt32LE(RATE, 24), head.writeUInt32LE(RATE, 28), head.writeUInt16LE(1, 32), head.writeUInt16LE(8, 34), head.write("data", 36), head.writeUInt32LE(samples.length, 40);
  return Buffer.concat([head, samples]);
}

/** What the page says when each of its things came. */
export const WHOLE = { told: "a part", later: "a later part", drawn: "0 255 0 255", fetched: "a file", worker: "a worker with a file of its own", sheet: "rgb(0, 128, 0)", sheetKnown: true, sheetLater: "rgb(0, 0, 128)", first: 1, sound: "a hum" };
export const HUM = "assets/hum-aaaaaaaa.wav";
/** The files a page asks for one by one, each of which has a second way of its own. The sheet it links to stands in the second page itself. */
export const SINGLE = { drawn: "assets/drawn-aaaaaaaa.gif", fetched: "assets/told-aaaaaaaa.json", worker: "assets/worker-aaaaaaaa.js", sheetLater: "assets/later-aaaaaaaa.css", first: "assets/first-aaaaaaaa.gif" };

const SCRIPT = `import { told } from "./part.js";
const at = (name) => new URL(name, import.meta.url).href;
const drawn = async (name) => {
  const img = new Image();
  img.src = at(name);
  await img.decode();
  const c = document.createElement("canvas").getContext("2d");
  c.drawImage(img, 0, 0);
  return [...c.getImageData(0, 0, 1, 1).data].join(" ");
};
const hears = () => new Promise((on, no) => {
  const track = new Audio(at("hum-aaaaaaaa.wav"));
  track.preload = "auto"; track.loop = true; track.muted = true;
  track.onloadeddata = () => on("a hum"); track.onerror = () => no(new Error("no sound"));
  document.body.append(track); track.load();
});
const hires = () => new Promise((on, no) => {
  const worker = new Worker(new URL("./worker-aaaaaaaa.js", import.meta.url), { type: "module" });
  worker.onmessage = (e) => on(e.data); worker.onerror = (e) => no(new Error(e.message));
  worker.postMessage("a worker");
});
const links = () => new Promise((on, no) => {
  const sheet = document.createElement("link");
  sheet.rel = "stylesheet"; sheet.crossOrigin = ""; sheet.href = at("later-aaaaaaaa.css");
  sheet.onload = () => on(getComputedStyle(document.querySelector("#first")).color); sheet.onerror = () => no(new Error("no sheet"));
  document.head.append(sheet);
});
const things = {
  told: () => told, later: () => import("./later.js").then((m) => m.later), drawn: () => drawn("drawn-aaaaaaaa.gif"),
  fetched: () => fetch(at("told-aaaaaaaa.json")).then((r) => r.json()).then((j) => j.told), worker: hires, sound: hears, sheetLater: links,
  sheet: () => getComputedStyle(document.querySelector("#sheet")).color,
  // As the bundler's loader looks whether a sheet that a part of the script needs is linked already.
  sheetKnown: () => [...document.getElementsByTagName("link")].some((l) => l.rel === "stylesheet" && l.href === at("sheet-aaaaaaaa.css")), first: () => { const first = document.querySelector("#first"); return first.decode().then(() => first.naturalWidth); },
};
const said = {};
await Promise.all(Object.entries(things).map(async ([name, get]) => { said[name] = await Promise.race([Promise.resolve().then(get), new Promise((_, no) => setTimeout(() => no(new Error("nothing in 20 s")), 20000))]).catch((e) => "failed: " + e.message); }));
window.__said = said;
window.__draw = (name) => drawn(name).catch((e) => "failed: " + e.message);`;

const FILES: Readonly<Record<string, string | Buffer>> = {
  "assets/index-aaaaaaaa.js": SCRIPT,
  "assets/part-aaaaaaaa.js": `export const told = "a part";`,
  "assets/later-aaaaaaaa.js": `import { told } from "./part.js";\nexport const later = told.replace("a", "a later");`,
  "assets/worker-aaaaaaaa.js": `onmessage = (e) => fetch(new URL("./tool-aaaaaaaa.json", self.location.href)).then((r) => r.json()).then((j) => postMessage(e.data + " with " + j.tool));`,
  "assets/tool-aaaaaaaa.json": `{"tool":"a file of its own"}`,
  "assets/told-aaaaaaaa.json": `{"told":"a file"}`,
  "assets/sheet-aaaaaaaa.css": `#sheet { color: rgb(0, 128, 0); background: url("./named-aaaaaaaa.gif") }`,
  "assets/later-aaaaaaaa.css": `#first { color: rgb(0, 0, 128) }`,
  "assets/drawn-aaaaaaaa.gif": DOT,
  "assets/first-aaaaaaaa.gif": DOT,
  "assets/named-aaaaaaaa.gif": DOT,
  "assets/late-aaaaaaaa.gif": DOT,
  "assets/late2-aaaaaaaa.gif": DOT,
  [HUM]: hum(),
  "build.json": `{"commit":"aaaaaaaa","page":"assets/index-aaaaaaaa.js"}\n`,
};
const MAP = JSON.stringify({ imports: { "./assets/part.js": "./assets/part-aaaaaaaa.js", "./assets/later.js": "./assets/later-aaaaaaaa.js" } });
const HEAD = `<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="utf-8">\n    <title>Its files are elsewhere</title>\n    <style>@font-face { font-family: Own; src: url("./assets/own-aaaaaaaa.woff2") format("woff2") }</style>\n    <link rel="stylesheet" crossorigin href="./assets/sheet-aaaaaaaa.css">`;
/** As many words as a title and its buttons have: Safari's engine draws no frame of a page with fewer than two hundred letters while one of its own is not here, needed or not. */
const TITLE = "A small game of cards. ".repeat(12);
const BODY = `<body><p id="sheet">A word</p><p>${TITLE}</p><img id="first" alt="" src="./assets/first-aaaaaaaa.gif"></body>\n</html>\n`;
/** The two ways a game's page starts its script: out of the template, as the shell's does once its title is on the glass, and by a tag in its head. */
const WAYS = {
  template: `${HEAD}
    <template data-early-script><script type="importmap">${MAP}</script><link rel="modulepreload" crossorigin href="./assets/index-aaaaaaaa.js"><link rel="modulepreload" crossorigin href="./assets/part-aaaaaaaa.js"></template>
    <script>addEventListener("DOMContentLoaded", () => { const files = document.querySelector("template").content, link = files.querySelector("link"); document.head.append(files.querySelector("script")); document.head.append(files); const script = document.createElement("script"); script.type = "module"; script.crossOrigin = link.crossOrigin; script.src = link.href; document.head.append(script); });</script>
  </head>
  ${BODY}`,
  tag: `${HEAD}\n    <script type="importmap">${MAP}</script>\n    <script type="module" crossorigin src="./assets/index-aaaaaaaa.js"></script>\n  </head>\n  ${BODY}`,
} as const;
export type Way = keyof typeof WAYS;

/** Lays the build out in `dir`. */
export function plant(dir: string, way: Way = "template"): void {
  mkdirSync(join(dir, "assets"), { recursive: true });
  for (const [name, what] of Object.entries({ ...FILES, "index.html": WAYS[way] })) writeFileSync(join(dir, name), what);
}

export type Place = {
  readonly port: number;
  /** What it was asked for, by the files' names in the build. */
  readonly asked: string[];
  /** How it answers from now on: `up`; `silent`, taking what is asked and saying nothing; `down`, refusing; or without the files named. */
  answers(how: "up" | "silent" | "down" | readonly string[]): Promise<void>;
  close(): Promise<void>;
};

/** Each place by a name of its own: Safari's engine opens two such files at a time from one host, whatever the port, and those of a place that says nothing would hold up the page's own. */
export const HOSTS = { own: "127.0.0.1", other: "localhost" } as const;

/** A server of its own for the build in `dir`, with `head` on every answer; `files` are given instead of the build's own of that name. */
export async function place(dir: string, head: Readonly<Record<string, string>>, files: () => Readonly<Record<string, string>> = () => ({})): Promise<Place> {
  const asked: string[] = [], open = new Set<Socket>();
  let how: "up" | "silent" | "down" | readonly string[] = "up";
  const server: Server = createServer((req, res) => {
    const name = decodeURIComponent(new URL(req.url ?? "/", "http://x").pathname.slice(1)) || "index.html";
    if (name !== "favicon.ico") asked.push(name);
    if (how === "silent") return;
    try {
      if (Array.isArray(how) && how.includes(name)) throw new Error("not here");
      const body = files()[name] ?? readFileSync(join(dir, name));
      res.writeHead(200, { "content-type": TYPES[extname(name)] ?? "image/gif", "cache-control": keeps(name), ...head }).end(body);
    } catch {
      res.writeHead(404).end("not found");
    }
  });
  server.on("connection", (s) => (open.add(s), s.on("close", () => open.delete(s))));
  const listen = (port: number) => new Promise<void>((on) => void server.listen(port, "127.0.0.1", on));
  const stop = () => new Promise<void>((on) => (server.listening ? void server.close(() => on()) : on(), open.forEach((s) => s.destroy())));
  await listen(0);
  const { port } = server.address() as AddressInfo;
  return {
    port,
    asked,
    answers: async (next) => {
      how = next;
      if (next === "down") await stop();
      else if (!server.listening) await listen(port);
    },
    close: stop,
  };
}
