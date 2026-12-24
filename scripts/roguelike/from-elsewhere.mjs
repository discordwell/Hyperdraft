// A game's files from a second, faster place: the page stays on the site, and what it loads comes from an address that answers
// the player's line better (the Mac, 2026-12-24: 2.3 MB a second for the owner, where the site gives 0.1 to 0.3).
//
//   node scripts/roguelike/from-elsewhere.mjs page   BUILD ADDRESS OUT       the second page of a build: OUT/index.html, build.json
//                                                                           and importmap.json, which name ADDRESS for its files
//   node scripts/roguelike/from-elsewhere.mjs pack   BUILD FOLDER            adds the build's files to FOLDER, which is what is
//                                                                           sent there; [--keep N] builds stay in it (20)
//   node scripts/roguelike/from-elsewhere.mjs prove  BUILD ADDRESS           that every file lies there as the build has it, and is
//                                                                           sent with what a page of another address needs;
//                                                                           [--known FILE] what was read there before is only looked for
//   node scripts/roguelike/from-elsewhere.mjs gather VERSION_JSON OUT DIR... lays the version's files in OUT, out of the builds in
//                                                                           DIR..., and says the names of those none of them has
//
// BUILD is a game's build folder as `pnpm shelf:build` makes it, ADDRESS the game's own project there ("https://<project>/").
// from-elsewhere.sh does it all for a game by its id, and puts the second page in and takes it out.
//
// Nothing changes in a build. Its files name each other by where they lie, so it is enough that the page names the other place.
// What moves is `assets/`. A file's name there holds the hash of what is in it, so all builds of a game lie in one folder: a page
// that is still open finds the files of its own build, and a new build costs a browser only what is new in it. The page itself,
// the saves (they belong to its address), the run log, the ask, the wiki's entries (their names say nothing of what is in them)
// and its pages stay on the site, and so does a copy of every file: where the other place does not answer, the page takes them
// from there (from-elsewhere.page.js).
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, linkSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, join, posix, relative } from "node:path";
import { pathToFileURL } from "node:url";

/** What of a build is asked for there, by its name in the build. */
export const MOVED = /^assets\//;
/** Of those, what no page asks for: the maps of the scripts, the copies the site's own server sends, and the front page's pictures. */
const LEFT = /\.(?:map|br)$|^assets\/shelf-[0-9a-f]{12}(?:-small)?\.webp$/;
/** How long the page waits for the other place's first answer, and how long it asks only its own server after there was none, ms. */
export const PATIENCE_MS = 3000;
export const SILENT_MS = 3_600_000;
/** The most files a project may hold (Cloudflare's free static hosting), and the largest of them. */
const MOST_FILES = 20_000;
const LARGEST = 25 * 1024 * 1024;

/** What the other place sends with every file. */
export const HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Timing-Allow-Origin": "*",
  "Cache-Control": "public, max-age=31536000, immutable",
  "X-Robots-Tag": "noindex",
};

const folder = (address) => (address.endsWith("/") ? address : `${address}/`);
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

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

/** A sheet the page links to, by its name in the build. */
const SHEET = /<link rel="stylesheet"[^>]*\shref="\.\/(assets\/[^"]+)"[^>]*>/g;
export const linkedSheets = (html) => [...html.matchAll(SHEET)].map((m) => m[1]);
/** The words of the sheet `name` as they read inside the page: what it names beside itself is named from there. */
const fromPage = (css, name) => css.replace(/url\((["']?)(?![a-z]+:|[/#])([^"')]+)\1\)/g, (_, quote, file) => `url(${quote}./${posix.join(posix.dirname(name), file)}${quote})`);
/** The page with the sheets it links to inside it. The link stays, switched off: a part of the script that needs the sheet finds it there and does not link it once more, behind the script's own. */
const sheetsIn = (html, read) => html.replace(SHEET, (link, name) => `<style>${fromPage(read(name), name)}</style>${link.replace("<link ", "<link disabled ")}`);

/**
 * The page `html` with its files at `there`. `first` is the file asked for before any other, by its name in the build: the
 * page's first script. `read` gives the words of a sheet the page links to, which go into the page: no browser draws a frame
 * while one is on its way, and Safari's engine drew none at all of a page with few words whose sheet never came, though the
 * script, come from here by then, had long stood its title up.
 */
export function secondPage(html, there, first, read) {
  const scripts = [], maps = [];
  // Nothing may be asked for before the page's part stands, and a map has both addresses in it: taken out first.
  const page = bothFaces(sheetsIn(html, read), there)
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
    "index.html": secondPage(read("index.html"), there, first, read),
    "build.json": secondBuildFile(read("build.json"), there),
    ...(existsSync(join(build, "importmap.json")) ? { "importmap.json": bothMaps(read("importmap.json"), there) } : {}),
  };
}

/** `name` of `from` under `into`: a link where the disk allows one. */
function lay(from, into, name) {
  const to = join(into, name);
  mkdirSync(dirname(to), { recursive: true });
  try {
    linkSync(join(from, name), to);
  } catch (e) {
    if (e.code === "EEXIST") rmSync(to);
    copyFileSync(join(from, name), to);
  }
}

function page(build, address, out) {
  const files = secondFiles(build, address);
  mkdirSync(out, { recursive: true });
  for (const [name, text] of Object.entries(files)) {
    // Never written through a link into the build it came from.
    rmSync(join(out, name), { force: true });
    writeFileSync(join(out, name), text);
  }
  console.log(`${join(out, "index.html")} takes its files from ${folder(address)}`);
}

/** Lays the build's files with those of the builds before it, whose names are kept beside `into`, and takes away what only builds before the last `keep` had. */
function pack(build, into, { keep = 20 }) {
  const files = movedFiles(build), list = `${into}.json`, first = JSON.parse(readFileSync(join(build, "build.json"), "utf8"));
  if (files.length === 0) throw new Error(`${build} holds no files that move`);
  let news = 0;
  for (const f of files) {
    const size = statSync(join(build, f)).size;
    if (size > LARGEST) throw new Error(`${f} is larger than ${LARGEST / 1024 / 1024} MB`);
    if (!existsSync(join(into, f))) news += (lay(build, into, f), 1);
    else if (statSync(join(into, f)).size !== size || sha256(readFileSync(join(into, f))) !== sha256(readFileSync(join(build, f))))
      throw new Error(`${f} is another file in a build before this one: their names do not say what is in them`);
  }
  const name = sha256(files.join("\n")).slice(0, 12), was = existsSync(list) ? JSON.parse(readFileSync(list, "utf8")).builds : [];
  const builds = [{ commit: first.commit ?? null, name, at: new Date().toISOString(), files }, ...was.filter((b) => b.name !== name)].slice(0, keep);
  while (new Set(builds.flatMap((b) => b.files)).size > MOST_FILES - 10 && builds.length > 1) builds.pop();
  const kept = new Set(builds.flatMap((b) => b.files));
  if (kept.size > MOST_FILES - 10) throw new Error(`${kept.size} files: the place holds ${MOST_FILES}`);
  const old = listed(into).filter((f) => MOVED.test(f) && !kept.has(f));
  for (const f of old) rmSync(join(into, f));
  writeFileSync(join(into, "_headers"), `/*\n${Object.entries(HEADERS).map(([name, value]) => `  ${name}: ${value}\n`).join("")}`);
  // Without a page of its own for what is not there, such a place answers a missing file with a page and 200.
  writeFileSync(join(into, "404.html"), "<!doctype html><title>404</title>not found\n");
  writeFileSync(list, JSON.stringify({ builds }));
  const mb = (all) => (all.reduce((sum, f) => sum + statSync(join(into, f)).size, 0) / 1e6).toFixed(0);
  console.log(`${into}: ${kept.size + 2} files, ${mb([...kept])} MB, of ${builds.length} build${builds.length === 1 ? "" : "s"}; ${news} of them new with ${first.commit}, ${old.length} gone`);
}

const SCRIPT = /^(?:text|application)\/(?:x-)?javascript\b/;

async function prove(build, address, { known, lanes = 24 }) {
  const there = folder(address), files = movedFiles(build), wrong = [];
  if (files.length === 0) throw new Error(`${build} holds no files that move`);
  const before = known !== undefined && existsSync(known) ? JSON.parse(readFileSync(known, "utf8")) : {}, seen = new Set(before.address === there ? before.files : []);
  const one = async (name) => {
    // As a page of another address asks.
    const r = await fetch(there + name.split("/").map(encodeURIComponent).join("/"), { method: seen.has(name) ? "HEAD" : "GET", headers: { Origin: "https://example.org" }, signal: AbortSignal.timeout(120_000) });
    if (r.status !== 200) return `${name}: ${r.status}`;
    if (!seen.has(name) && sha256(Buffer.from(await r.arrayBuffer())) !== sha256(readFileSync(join(build, name)))) return `${name}: other bytes than the build's`;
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
  const looked = files.filter((f) => seen.has(f)).length;
  if (known !== undefined) writeFileSync(known, JSON.stringify({ address: there, files: [...new Set([...seen, ...files])] }));
  console.log(`${files.length} files lie at ${there}${looked > 0 ? `, ${files.length - looked} read whole now and the others before` : ", byte for byte"}`);
}

/** The files of the version `said` tells of, each by its hash, out of the builds in `from`; the names of the rest go to stdout. */
function gather(said, out, ...from) {
  const { files } = JSON.parse(readFileSync(said, "utf8"));
  for (const [name, hash] of Object.entries(files)) {
    if (existsSync(join(out, name)) && sha256(readFileSync(join(out, name))) === hash) continue;
    const has = from.find((d) => existsSync(join(d, name)) && sha256(readFileSync(join(d, name))) === hash);
    if (has === undefined) console.log(name);
    else lay(has, out, name);
  }
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2), said = {};
  for (const [flag, read] of [["--keep", Number], ["--known", String]]) {
    const at = args.indexOf(flag);
    if (at >= 0) said[flag.slice(2)] = read(args.splice(at, 2)[1]);
  }
  const [step, ...given] = args, [does, needs, most] = { page: [page, 3, 3], pack: [pack, 2, 2], prove: [prove, 2, 2], gather: [gather, 2, 99] }[step] ?? [];
  if (does === undefined || given.length < needs || given.length > most || (said.keep !== undefined && !(said.keep >= 1))) {
    console.error(readFileSync(new URL(import.meta.url), "utf8").split("\n").slice(3, 13).map((l) => l.replace(/^\/\/ ?/, "")).join("\n"));
    process.exit(2);
  }
  try {
    await (does === gather || does === page ? does(...given) : does(...given, said));
  } catch (e) {
    console.error(`ERROR: ${basename(import.meta.url)} ${step}: ${e.message}`);
    process.exit(1);
  }
}
