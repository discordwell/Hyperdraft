// node count/dump.mjs <hills> <from> <hard|regular> <names>, in the hill's folder. The facts of every hill as JSON, on the output.
import { pathToFileURL } from "node:url";
const { count } = await import(pathToFileURL(`${process.cwd()}/table.mjs`));
const [many = 420, from = 1, which = "hard", names = "sneak,race,hunt"] = process.argv.slice(2);
process.stdout.write(JSON.stringify(await count({ names: names.split(","), many: Number(many), from: Number(from), hard: which !== "regular" })));
