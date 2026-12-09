// Writes the shelf's list, <out>/games.json (docs/yard/site/DESIGN.md 3.2), from each built game's entry.json
// (yard's `pnpm shelf:build`) and its release pin, as build-yard.sh gathered them:
//
//   node games-json.mjs <out> <pins.jsonl>
//
// Each pins.jsonl line: {id, commit, art, note, pinned (when the pin was first committed: [epoch seconds, its
// commit's place in history], the second breaking a tie), date (the pinned commit's)}. The games are listed in the order their pins were first committed, so No. 01 is the first
// released. The server serves exactly these games, the shelf page and the front door draw them, and the deploy
// checks them.
//
// Refused, and the build with it: a game whose build holds no page (its row's Play would open a blank page), two games
// with one id, one save key or one storage prefix (localStorage is the whole site's, so the second would overwrite the
// first's save, settings, runs or queue; the prefix is the build's entry.storage, or for a build made before entries
// named it, its save key less the last name), an
// id another game was formerly served under (its redirect would hide the game), a run log format the run log service
// does not read (<out>/_runlog/service.json), and an art folder outside art-runs/.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [out, pinsFile] = process.argv.slice(2);
if (out === undefined || pinsFile === undefined) {
  console.error("usage: node games-json.mjs <out> <pins.jsonl>");
  process.exit(2);
}

const read = (f) => JSON.parse(readFileSync(f, "utf8"));
const service = read(join(out, "_runlog", "service.json"));
const pins = readFileSync(pinsFile, "utf8")
  .split("\n")
  .filter((l) => l.trim() !== "")
  .map((l) => JSON.parse(l));

const problems = [];
const games = pins.map((pin) => {
  const e = read(join(out, pin.id, "entry.json"));
  if (e.id !== pin.id) problems.push(`${pin.id}'s build names itself ${e.id}`);
  if (!existsSync(join(out, pin.id, "index.html"))) problems.push(`${pin.id}'s build has no page (${pin.id}/index.html)`);
  if (pin.art !== null && (!/^art-runs\/[A-Za-z0-9_][A-Za-z0-9_./-]*$/.test(pin.art) || pin.art.split("/").includes("..")))
    problems.push(`${pin.id}'s pin names art ${JSON.stringify(pin.art)}: a folder under art-runs/, or null`);
  if (!service.runlogFormat.includes(e.runlogFormat))
    problems.push(`${pin.id} sends run log format ${e.runlogFormat}; the run log service reads ${service.runlogFormat.join(", ")}`);
  return {
    id: e.id,
    game: e.game,
    title: e.title,
    hook: e.hook,
    formerly: e.formerly,
    cover: e.cover,
    difficulties: e.difficulties,
    screen: e.screen,
    contentHash: e.contentHash,
    saveKey: e.saveKey,
    storage: typeof e.storage === "string" ? e.storage : e.saveKey.slice(0, e.saveKey.lastIndexOf(".") + 1),
    runlogFormat: e.runlogFormat,
    // Whether the build holds its rules wiki (a game may have none): the shelf links it only then.
    wiki: existsSync(join(out, pin.id, "wiki", "index.html")),
    art: pin.art === null || e.artStyle === null ? null : { folder: pin.art, style: e.artStyle },
    commit: pin.commit,
    note: pin.note,
    date: pin.date,
    pinned: pin.pinned,
  };
});

const twice = (key, what) => {
  const seen = new Map();
  for (const g of games) {
    const k = g[key];
    if (seen.has(k)) problems.push(`${seen.get(k)} and ${g.id} share one ${what} (${k})`);
    else seen.set(k, g.id);
  }
};
twice("id", "id");
twice("saveKey", "save key");
twice("storage", "storage prefix");
for (const g of games)
  for (const old of g.formerly) {
    const other = games.find((x) => x.id === old || (x !== g && x.formerly.includes(old)));
    if (other !== undefined) problems.push(`${g.id} was formerly ${old}, which ${other.id === old ? "is another game's id" : `${other.id} was formerly too`}`);
  }

if (problems.length > 0) {
  for (const p of problems) console.error(`ERROR: ${p}`);
  process.exit(1);
}

games.sort((a, b) => a.pinned[0] - b.pinned[0] || a.pinned[1] - b.pinned[1] || (a.id < b.id ? -1 : 1));
writeFileSync(join(out, "games.json"), `${JSON.stringify({ games: games.map(({ pinned, ...g }) => g) }, null, 1)}\n`);
console.log(`games.json: ${games.length} game${games.length === 1 ? "" : "s"}${games.map((g) => `\n  ${g.id} (${g.title}) at ${g.commit}`).join("")}`);
