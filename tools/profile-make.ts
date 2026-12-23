// profile-make.ts OUT: what a player who has won once on Hard keeps in the browser: no run under way, three offers laid out.
import { writeFileSync } from "node:fs";
const Y = process.env.YARD + "/"; const core = await import(Y + "packages/core/src/index.ts"); const { game } = await import(Y + "games/mothlight/content/index.ts"); const t = core.dealTable(game);
const profile = t.opened(core.NEW_PROFILE); console.log(JSON.stringify(profile.deals), t.offered(profile).map((d: { id: string }) => d.id).join(" "));
writeFileSync(process.argv[2]!, JSON.stringify({ v: 2, game: "mothlight", schema: core.SCHEMA, contentHash: core.contentHash(core.gameForRun(game, {}).content), variant: null, state: null, profile, kept: null, rec: null, undo: null }));
