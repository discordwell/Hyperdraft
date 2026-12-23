// laid.ts OUT ENERGY LIT ROOM HP,HP CARD CARD...: a Hard fight laid out as a test lays it out (test/table.ts), as a saved state.
import { writeFileSync } from "node:fs";
const { fight, withEnergy } = await import(process.env.YARD + "/games/mothlight/test/table.ts");
const [out, energy, lit, room, foes, ...cards] = process.argv.slice(2);
const s = withEnergy(fight(cards, { room, lit: Number(lit), foes: foes!.split(",").map(Number), hp: 64 }), Number(energy));
writeFileSync(out!, JSON.stringify(s)); console.log(out);
