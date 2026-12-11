// locked.ts N -- cmd args...: holds N slots of the machine's worker lock while the command runs.
import { spawn } from "node:child_process";
import { withSlots } from "../packages/lock/src/index.ts";
const n = Number(process.argv[2]);
const cmd = process.argv.slice(4);
const code = await withSlots(n, ({ env }) => new Promise<number>((res) => {
  const p = spawn(cmd[0]!, cmd.slice(1), { stdio: "inherit", env: { ...process.env, ...env } });
  p.on("exit", (c) => res(c ?? 1));
}), { what: "delve T3 r5 synthesis" });
process.exit(code);
