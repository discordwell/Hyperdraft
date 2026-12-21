// Probe tool (probe/beast-balance, the digest of the owner's runs): a scratch copy of a commit's yard folder, made as
// the harness's readers make one (harness/run/on-build.ts `copyBuild`), but kept, under a folder named on the command
// line, so a reader of that build can be run in it more than once. Remove it by hand when done.
//
//   node tools/probe-digest/copy-build.ts <commit> <scratch folder>
import { resolve } from "node:path";
import { copyBuild } from "../../harness/run/on-build.ts";

const [commit, scratch] = process.argv.slice(2);
if (commit === undefined || scratch === undefined) throw new Error("usage: copy-build.ts <commit> <scratch folder>");
const yard = resolve(import.meta.dirname, "../..");
const made = copyBuild({ repo: resolve(yard, ".."), commit, yard, scratch: resolve(scratch) });
if ("why" in made) {
  console.error(made.why);
  process.exit(1);
}
console.log(made.yard);
