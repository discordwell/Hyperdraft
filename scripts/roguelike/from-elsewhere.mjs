// A game's files from a second, faster place: the page stays on the site, and what it loads comes from an address that answers
// the player's line better (the Mac, 2026-12-24: 2.3 MB a second for the owner, where the site gives 0.1 to 0.3).
//
//   node scripts/roguelike/from-elsewhere.mjs page  BUILD ADDRESS OUT      the second page of a build: OUT/index.html, importmap.json
//                                                                         and build.json, which name ADDRESS for the build's files
//   node scripts/roguelike/from-elsewhere.mjs pack  BUILD VERSION FOLDER   what is sent there: FOLDER/VERSION/ and, beside it,
//                                                                         _headers and 404.html; [--keep N] builds stay (6)
//   node scripts/roguelike/from-elsewhere.mjs prove BUILD ADDRESS          that every file lies there as the build has it, and is
//                                                                         sent with what a page of another address needs
//
// BUILD is a game's build folder as `pnpm shelf:build` makes it, ADDRESS the build's folder at the other place
// ("https://<project>/<version>/"). from-elsewhere.sh does all three for a game by its id, and puts the second page in.
//
// Nothing changes in a build. Its files name each other by where they lie, so it is enough that the page names the other place.
// What moves is `assets/` and what the page fetches of the wiki. The page itself, the saves (they belong to its address), the
// run log, the ask and the wiki's own pages stay on the site, and so does a copy of every file: where the other place does not
// answer, the page takes them from there (from-elsewhere.page.js).
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, linkSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { pathToFileURL } from "node:url";

/** What of a build is asked for there, by its name in the build. */
export const MOVED = /^(?:assets\/|wiki\/(?:entries|ask)\.json$)/;
/** Of those, what no page asks for: the maps of the scripts, and the copies the site's own server sends. */
const LEFT = /\.(?:map|br)$/;
/** How long the page waits for the other place's first answer, and how long it asks only its own server after there was none, ms. */
export const PATIENCE_MS = 3000;
export const SILENT_MS = 3_600_000;
/** The most files a project may hold (Cloudflare's free static hosting), and the largest of them. */
const MOST_FILES = 20_000;
const LARGEST = 25 * 1024 * 1024;

/** What the other place sends with every file. A file's name holds its content's hash or its build's name, so it is kept for good. */
export const HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Timing-Allow-Origin": "*",
  "Cross-Origin-Resource-Policy": "cross-origin",
  "Cache-Control": "public, max-age=31536000, immutable",
  "X-Robots-Tag": "noindex",
};

const folder = (address) => (address.endsWith("/") ? address : `${address}/`);

/** The page's own part as it goes into a page: without its comments and its indents. */
export const pagePart = () =>
  readFileSync(new URL("./from-elsewhere.page.js", import.meta.url), "utf8")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line !== "" && !line.startsWith("//") && !line.startsWith("/**"))
    .join("\n")
    .replace(/;$/, "");

const attributes = (tag) => Object.fromEntries([...tag.matchAll(/\s([a-z][a-z-]*)(?:="([^"]*)")?/g)].map(([, name, value]) => [name, value ?? ""]));

/** An import map that serves the scripts of both places, each its own. */
export function bothMaps(text, there) {
  const map = JSON.parse(text), at = (name) => name.replace(/^\.\//, there);
  const theirs = Object.fromEntries(Object.entries(map.imports ?? {}).map(([name, file]) => [at(name), at(file)]));
  return JSON.stringify({ ...map, imports: { ...map.imports, ...theirs } });
}

/** The letters a page itself declares, with both addresses: a browser takes the second where the first gives nothing. */
const bothFaces = (page, there) =>
  page.replace(/@font-face\s*\{[^{}]*\}/g, (face) =>
    face.replace(/url\((["']?)\.\/(assets\/[^"')]+)\1\)(\s*format\([^)]*\))?/g, (own, _, file, format = "") => `url("${there}${file}")${format},${own}`));

/**
 * The page `html` with its files at `there`. `first` is the file asked for before any other, by its name in the build: the
 * page's first script.
 */
export function secondPage(html, there, first) {
  const scripts = [], maps = [];
  // Nothing may be asked for before the page's part stands, and a map has both addresses in it: taken out first.
  const page = bothFaces(html, there)
    .replace(/<script type="module"[^>]*\ssrc="\.\/assets\/[^"]*"[^>]*><\/script>/g, (tag) => (scripts.push(attributes(tag.replace("./assets/", `${there}assets/`))), ""))
    .replace(/(<script type="importmap"[^>]*>)([\s\S]*?)(<\/script>)/g, (_, open, map, close) => `${open}\0${maps.push(bothMaps(map, there)) - 1}\0${close}`)
    .replace(/(,url\(["']?)?\.\/assets\//g, (found, second) => (second === undefined ? `${there}assets/` : found))
    .replace(/\0(\d+)\0/g, (_, n) => maps[Number(n)]);
  const part = `${pagePart()}(${[JSON.stringify(there), String(MOVED), JSON.stringify(first), JSON.stringify(scripts), PATIENCE_MS, SILENT_MS].join(", ")})`;
  const head = /<head[^>]*>(?:\s*<meta charset=[^>]*>)?/i.exec(page);
  if (head === null) throw new Error("the page has no head");
  const at = head.index + head[0].length;
  return `${page.slice(0, at)}\n    <script>${part.replaceAll("</", "<\\/")}</script>${page.slice(at)}`;
}

/** build.json, whose first script is named in full: a page left open finds by it that another build stands at its address. */
export const secondBuildFile = (text, there) => {
  const said = JSON.parse(text);
  return `${JSON.stringify({ ...said, page: typeof said.page === "string" ? there + said.page : said.page })}\n`;
};

const listed = (root, at = root) => readdirSync(at, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? listed(root, join(at, e.name)) : [relative(root, join(at, e.name))]));

/** What of the build in `folder` moves. */
export const movedFiles = (build) => listed(build).filter((f) => MOVED.test(f) && !LEFT.test(f)).sort();

/** The files that differ in the second page of the build in `build`, by their names. */
export function secondFiles(build, address) {
  const there = folder(address), read = (name) => readFileSync(join(build, name), "utf8");
  const first = JSON.parse(read("build.json")).page;
  if (typeof first !== "string" || !existsSync(join(build, first))) throw new Error(`${join(build, "build.json")} names no first script of the build`);
  return {
    "index.html": secondPage(read("index.html"), there, first),
    "build.json": secondBuildFile(read("build.json"), there),
    ...(existsSync(join(build, "importmap.json")) ? { "importmap.json": bothMaps(read("importmap.json"), there) } : {}),
  };
}

function page(build, address, out) {
  mkdirSync(out, { recursive: true });
  for (const [name, text] of Object.entries(secondFiles(build, address))) writeFileSync(join(out, name), text);
  console.log(`${join(out, "index.html")} takes its files from ${folder(address)}`);
}

/** Lays the build's files under `into/version`, by a link where the disk allows one, and takes away all but the newest `keep` builds. */
function pack(build, version, into, keep) {
  const at = join(into, version), files = movedFiles(build);
  for (const f of files) {
    const [from, to] = [join(build, f), join(at, f)];
    if (statSync(from).size > LARGEST) throw new Error(`${f} is larger than ${LARGEST / 1024 / 1024} MB`);
    mkdirSync(dirname(to), { recursive: true });
    if (existsSync(to)) continue;
    try {
      linkSync(from, to);
    } catch {
      copyFileSync(from, to);
    }
  }
  writeFileSync(join(at, ".sent"), `${new Date().toISOString()}\n`);
  const sent = (v) => statSync(join(into, v, ".sent")).mtimeMs;
  const builds = readdirSync(into, { withFileTypes: true }).filter((e) => e.isDirectory() && existsSync(join(into, e.name, ".sent"))).map((e) => e.name).sort((a, b) => sent(b) - sent(a));
  let count = 0;
  const kept = builds.filter((v, i) => {
    const has = listed(join(into, v)).length;
    if (i > 0 && (i >= keep || count + has > MOST_FILES - 10)) {
      rmSync(join(into, v), { recursive: true });
      return false;
    }
    count += has;
    return true;
  });
  writeFileSync(join(into, "_headers"), `/*\n${Object.entries(HEADERS).map(([name, value]) => `  ${name}: ${value}\n`).join("")}`);
  // Without a page of its own for what is not there, such a place answers a missing file with a page and 200.
  writeFileSync(join(into, "404.html"), "<!doctype html><title>404</title>not found\n");
  console.log(`${into}: ${files.length} files of ${version}, ${count + 2} in all, of ${kept.length} build${kept.length === 1 ? "" : "s"}: ${kept.join(", ")}`);
}

const SCRIPT = /^(?:text|application)\/(?:x-)?javascript\b/;

async function prove(build, address, lanes = 16) {
  const there = folder(address), files = movedFiles(build), wrong = [];
  if (files.length === 0) throw new Error(`${build} holds no files that move`);
  const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
  const one = async (name) => {
    // As a page of another address asks.
    const r = await fetch(there + name.split("/").map(encodeURIComponent).join("/"), { headers: { Origin: "https://example.org" } });
    if (r.status !== 200) return `${name}: ${r.status}`;
    if (sha(Buffer.from(await r.arrayBuffer())) !== sha(readFileSync(join(build, name)))) return `${name}: other bytes than the build's`;
    if (r.headers.get("access-control-allow-origin") !== "*") return `${name}: without Access-Control-Allow-Origin: *`;
    if (name.endsWith(".js") && !SCRIPT.test(r.headers.get("content-type") ?? "")) return `${name}: sent as ${r.headers.get("content-type")}, which no page runs`;
    return null;
  };
  const queue = [...files];
  await Promise.all(Array.from({ length: lanes }, async () => {
    for (let name = queue.shift(); name !== undefined; name = queue.shift()) {
      const why = await one(name).catch((e) => `${name}: ${e.cause?.code ?? e.message}`);
      if (why !== null) wrong.push(why);
    }
  }));
  if (wrong.length > 0) {
    console.error(`ERROR: ${wrong.length} of ${files.length} files are not there as the build has them:\n  ${wrong.slice(0, 12).join("\n  ")}`);
    process.exit(1);
  }
  console.log(`${files.length} files lie at ${there}, byte for byte`);
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2), at = args.indexOf("--keep"), keep = at < 0 ? 6 : Number(args.splice(at, 2)[1]);
  const [step, ...given] = args, steps = { page: [page, 3], pack: [(b, v, f) => pack(b, v, f, keep), 3], prove: [prove, 2] };
  const [does, needs] = steps[step] ?? [];
  if (does === undefined || given.length !== needs || !(keep >= 1)) {
    console.error(readFileSync(new URL(import.meta.url), "utf8").split("\n").slice(3, 10).map((l) => l.replace(/^\/\/ ?/, "")).join("\n"));
    process.exit(2);
  }
  await does(...given);
}
