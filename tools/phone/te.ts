import { readFileSync, readdirSync } from "node:fs";
const { turnEndOf } = await import(process.env.YARD + "/games/mothlight/client/turn-end.ts");
for (const d of [process.env.HOME + "/moth-notes/phone/states", process.env.HOME + "/moth-tools/states"]) for (const f of readdirSync(d)) { try { turnEndOf(JSON.parse(readFileSync(d + "/" + f, "utf8"))); } catch (e: any) { console.log(f, e.stack.split("\n").slice(0, 5).join("\n")); } }
