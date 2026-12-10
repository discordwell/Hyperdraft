// The proof that the art catalog reads the print's packet (LN31 (1)): it finds it by the manifest's `art.style`
// (tools/art/catalog.ts packetFile), and the one format's reader (tools/art/packets.ts readPacket) reads every block
// the catalog asks for, each word for word as packet.md has it, while a place's plate is refused (the print draws its
// places in code). It writes nothing; it exits 1 on the first block that is missing or differs.
//
//   node art-runs/yard-delve/jobs/packet-proof.mts

import { readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { readManifest } from "../../../yard/packages/core/node/manifest.ts";
import { packetFile } from "../../../yard/tools/art/catalog.ts";
import { readPacket } from "../../../yard/tools/art/packets.ts";

const m = readManifest("delve");
const style = m.art?.style ?? "";
const path = packetFile(m, style);
const faults: string[] = [];
const want = join(m.root, "docs/yard/delve/style/packet-print.md");
if (path !== want) faults.push(`the catalog finds ${path === null ? "no packet" : relative(m.root, path)} for "${style}", not docs/yard/delve/style/packet-print.md`);
const r = readPacket(want, style);
const record = readFileSync(join(m.root, "docs/yard/delve/style/packet.md"), "utf8").replace(/\n> /g, " ");
const none = { hero: false, accent: "" };
const core = r.cleared?.core(1) ?? "";
const after = (layer: "figure" | "card" | "icon"): string => r.style(layer, 1, none)[0]!.slice(core.length + 1);
const blocks: Record<string, string> = {
  "core block": core,
  "figure closing": after("figure"),
  "card closing": after("card"),
  "object closing": after("icon"),
  "sprite background": r.spriteBackground,
  "object background": r.objectBackground,
  "sheet background": r.sheetBackground,
  "no-text line": r.framing,
};
for (const [name, text] of Object.entries(blocks)) if (!record.includes(text)) faults.push(`${name} is not packet.md's words: ${text.slice(0, 80)}`);
for (const act of [2, 3]) if (r.cleared?.core(act) !== core) faults.push(`act ${act}'s core block is not the one core block`);
if (r.cleared?.objectFrame !== "A single object for a 2D game, about 60% of the canvas height, centred, seen from slightly above.") faults.push("the relic frame line is not round 1's");
for (const n of ["Wren", "Aldous Stowe", "Agnes Keld", "Risen Stone", "Salt-Eel", "Heat-Hungry"]) {
  const p = r.paint(n);
  if (p === null || !record.includes(p)) faults.push(`${n}'s line is ${p === null ? "missing" : "not packet.md's words"}`);
}
if (r.paint("Starving Wolf") === null) faults.push("the Starving Wolf has no line");
for (const [what, call] of [["a stage line", () => r.cleared?.stage(1, false)], ["a place's closing", () => r.style("scenery", 1, none)]] as const) {
  try {
    call();
    faults.push(`the packet gives ${what}, but the print paints no places`);
  } catch {
    // refused, as the print draws its places in code
  }
}
console.log(faults.length === 0 ? `the catalog reads ${relative(m.root, want)} for "${style}": every block, word for word` : faults.join("\n"));
process.exitCode = faults.length === 0 ? 0 : 1;
