// What a page has to know of a sound before it is drawn stands in client/sound/numbers.ts, so that the drawings may come behind the title. It is written here, and never by hand: after a sound or a bed
// was added or its length changed, `npx vitest run games/viviston/test/sound-numbers.test.ts -u`, from yard/.
import { expect, test } from "vitest";
import { NUMBERS } from "../client/sound/drawings.ts";

const line = (of: Readonly<Record<string, unknown>>, by = "  "): string => Object.entries(of).map(([k, v]) => `${by}${/^\w+$/.test(k) ? k : JSON.stringify(k)}: ${JSON.stringify(v).replaceAll(",", ", ")},`).join("\n");
const text = `// Written by test/sound-numbers.test.ts, never by hand (\`-u\` writes it anew): what a page has to know of each sound and each bed before it is drawn. How they are drawn is in drawings.ts, which comes behind the title.
import type { TABLES } from "./drawings.ts";

/** Its bus, its takes, its length in ms, its level in dB. */
export type Told = readonly [bus: "effects" | "ui", takes: number, ms: number, level: number];
export const SOUNDS = {
${Object.entries(NUMBERS.SOUNDS).map(([name, of]) => `  ${name}: {\n${line(of, "    ")}\n  },`).join("\n")}
} as const satisfies { readonly [T in keyof typeof TABLES]: { readonly [id in keyof (typeof TABLES)[T]]: Told } };
/** How long each is, s. */
export const LENGTHS = {
${line(NUMBERS.BEDS)}
} as const;
/** Moments within a sound that something seen goes by; each is explained where it is drawn. */
export const AT = {
${line(NUMBERS.AT)}
} as const;
export const RATE = ${NUMBERS.RATE}, TAIL = ${NUMBERS.TAIL};
`;
test("every sound and bed is told as it is drawn", async () => {
  await expect(text).toMatchFileSnapshot("../client/sound/numbers.ts");
});
