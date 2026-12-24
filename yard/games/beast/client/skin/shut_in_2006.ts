import { ellipse, flat, stroke } from "../lines.ts";
import { inTheCell } from "./shut_in_939.ts";

// Act 1's close in a run that shut SCP-2006 in (2026-12-24), drawn into the cell as SCP-939 is: it sits with its knees at its
// chin and the sheet pulled round it, so that its eyes, the points of its horns and its toes are all one sees. As dark and as
// plain as its figure in the fight (scp_2006.ts); a painting of its own, `whole.scene.a1-close-2006`, takes this one's place.

const INK = "#01191f", SHEET = "#2f414d", LIT = "#465d6b", FOLD = "#1f2e38", HIDE = "#17242d", BONE = "#e9e2c6", EYE = "#f3efdc";

function sits(): string {
  const inked = (d: string, fill: string, w = 3): string => flat(d, fill) + stroke(d, INK, w);
  const sheet = "M30 -14C14 -60 14 -120 34 -168C44 -196 52 -214 58 -232L46 -300C64 -286 78 -270 88 -254C110 -262 138 -262 160 -254C170 -272 184 -288 204 -302L190 -230C202 -206 214 -180 220 -152C230 -108 228 -56 216 -14C190 -22 172 -10 150 -18C126 -26 104 -10 84 -18C62 -24 48 -8 30 -14Z";
  const folds = "M70 -150C58 -110 56 -64 60 -30M106 -126C100 -90 100 -58 104 -26M148 -124C156 -90 156 -58 152 -26M188 -146C200 -108 200 -64 194 -28M64 -228C70 -238 78 -244 88 -250M188 -230C180 -240 172 -246 162 -252";
  const lit = "M40 -150C46 -180 58 -206 66 -222C58 -186 52 -150 50 -110C48 -80 46 -50 48 -24C28 -60 30 -110 40 -150Z";
  const eye = (x: number, y: number, r: number): string => flat(ellipse(x, y, r * 1.25, r * 1.3), INK) + flat(ellipse(x, y, r, r * 1.04), EYE) + flat(ellipse(x + r * 0.35, y, r * 0.42, r * 0.46), INK);
  const toes = [62, 88, 114, 146, 172, 198].map((x) => inked(ellipse(x, -9, 15, 11), HIDE, 2.6) + inked(`M${x - 7} -9C${x - 10} -2 ${x - 7} 4 ${x - 2} 5C${x + 3} 2 ${x + 5} -4 ${x + 4} -10Z`, BONE, 1.6)).join("");
  return inked(sheet, SHEET) + flat(lit, LIT) + stroke(folds, FOLD, 3) + eye(130, -156, 20) + eye(188, -162, 14) + toes;
}

/** What is laid over the painting. */
export const scp2006ShutIn = (): string => inTheCell("scp-2006", sits());
