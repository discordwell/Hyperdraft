// `pnpm yard <command> [arguments]`: runs `harness/cmd/<command>.ts`. A command is a file there that exports
// `main(argv): Promise<number>` (the exit code) and `about` (one line for this list). A new command is a new file;
// nothing here changes.
//
//   pnpm yard                 lists the commands
//   pnpm yard <command> ...   runs one

import { existsSync, readdirSync } from "node:fs";

type Command = { readonly main?: (argv: readonly string[]) => Promise<number> | number; readonly about?: string };

const CMD = new URL("../cmd/", import.meta.url);
const [name, ...argv] = process.argv.slice(2);
const names = (): readonly string[] =>
  existsSync(CMD) ? readdirSync(CMD).filter((f) => /^[a-z][a-z0-9-]*\.ts$/.test(f)).map((f) => f.slice(0, -3)).sort() : [];

async function list(): Promise<string> {
  const lines = await Promise.all(names().map(async (n) => `  ${n.padEnd(10)} ${((await import(new URL(`${n}.ts`, CMD).href)) as Command).about ?? ""}`));
  return ["usage: pnpm yard <command> [arguments]", "", ...lines].join("\n");
}

if (name === undefined || name === "help" || name === "--help") {
  console.log(await list());
  process.exitCode = name === undefined ? 2 : 0;
} else if (!/^[a-z][a-z0-9-]*$/.test(name) || !names().includes(name)) {
  console.error(`yard: no command '${name}'\n\n${await list()}`);
  process.exitCode = 2;
} else {
  const cmd = (await import(new URL(`${name}.ts`, CMD).href)) as Command;
  if (typeof cmd.main !== "function") {
    console.error(`yard: harness/cmd/${name}.ts exports no main(argv)`);
    process.exitCode = 2;
  } else
    try {
      process.exitCode = await cmd.main(argv);
    } catch (e) {
      if (!(e instanceof Error && "code" in e && String(e.code).startsWith("ERR_PARSE_ARGS_"))) throw e;
      console.error(`yard ${name}: ${e.message}\nusage: pnpm yard ${name} ${cmd.about ?? ""}`);
      process.exitCode = 2;
    }
}
