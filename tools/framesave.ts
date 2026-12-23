// framesave.ts ID OUT: one of the client's scripted frames as a save.
import { writeFileSync } from "node:fs";
const Y = (process.env.YARD || "~/Hyperdraft/yard") + "/";
const { loadShellClient } = await import(Y + "packages/shell/node/load.ts"); const { loopGame } = await import(Y + "loops/steps.ts");
const client = await loadShellClient(loopGame(["--game", "mothlight"])) as any;
const f = client.frames.scripted().find((x: any) => x.id === process.argv[2]); writeFileSync(process.argv[3]!, JSON.stringify(f.save)); console.log("ok");
