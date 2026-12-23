// The lines said over the stage as a fight opens (packages/shell/src/ui/Caption.tsx; L61-dress): the opening line of
// the story's scene the fight plays (bible/story.ts, by content/keys.ts `FIGHTS`), by who says it, in breaths a caption
// holds. Every word of the bible's line is kept: a sentence too long for one caption with its speaker's name is cut at
// its comma nearest the middle, else at the word nearest it (screen.dress holds a caption to CAPTION_WORDS words, the
// speaker's name counted). Regression (T7 r1 verifier finding 1): no fight's line reached the screen, so after the
// intro a player heard the story only at the shop, the water tower and the ending.

import { CAPTION_WORDS } from "../../../packages/shell/src/page.ts";
import type { Said } from "../../../packages/shell/src/ui/Caption.tsx";
import { story } from "../bible/story.ts";
import { FIGHTS, FIGHT_KEYS, fight } from "../content/keys.ts";

/** The person who says a line, by the bible's cast, as a caption names them: "Clinker", "The Brand Inspector". */
export function castName(id: string): string {
  const name = story.cast.find((c) => c.id === id)?.name ?? id;
  return name[0]!.toUpperCase() + name.slice(1);
}

const wordsIn = (s: string): readonly string[] => s.split(/\s+/).filter((w) => w !== "");

/** A line's sentences, each with its own stop. */
export function sentences(text: string): readonly string[] {
  return text.match(/[^.?!]+[.?!]+["')]*\s*|[^.?!]+$/g)?.map((x) => x.trim()).filter((x) => x !== "") ?? [text];
}

/** A sentence in parts of at most `most` words: cut at the comma nearest its middle, else at the word nearest it. */
export function cutWithin(text: string, most: number): readonly string[] {
  const ws = wordsIn(text);
  if (ws.length <= Math.max(1, most)) return [text];
  const mid = ws.length / 2;
  let at = -1;
  ws.forEach((w, i) => {
    if (i < ws.length - 1 && /[,;:]$/.test(w) && (at < 0 || Math.abs(i + 1 - mid) < Math.abs(at - mid))) at = i + 1;
  });
  if (at < 0) at = Math.ceil(mid);
  return [...cutWithin(ws.slice(0, at).join(" "), most), ...cutWithin(ws.slice(at).join(" "), most)];
}

/** One speaker's line in caption breaths: the speaker named on the first, each breath within CAPTION_WORDS with the name. */
export function captionBreaths(by: string, text: string): readonly Said[] {
  const most = CAPTION_WORDS - wordsIn(by).length;
  return sentences(text)
    .flatMap((s) => cutWithin(s, most))
    .map((t, i) => ({ by: i === 0 ? by : null, text: t }));
}

/** The scene each case plays, by the case's id. */
const SCENE_OF: ReadonlyMap<string, string> = new Map(FIGHT_KEYS.map((k) => [fight(k) as string, FIGHTS[k].scene]));

const sceneOfCase = (caseId: string) => {
  const key = SCENE_OF.get(caseId);
  return key === undefined ? undefined : story.scenes.find((s) => s.key === key);
};

/** The fights whose foe comes alongside, says his line and only then lets the train run: each act's boss. */
const BOSSES: ReadonlySet<string> = new Set(FIGHT_KEYS.filter((k) => FIGHTS[k].tier === "boss").map((k) => fight(k) as string));

/** The opening line of the fight a case plays, in caption breaths; none for a case that opens with nobody speaking. */
export function openingOf(caseId: string): readonly Said[] {
  const line = sceneOfCase(caseId)?.opening;
  return line === undefined || line.text === "" ? [] : captionBreaths(castName(line.by), line.text);
}

/** How long a boss's line is held before the train runs, in ms: as long as it takes to hear it said. None elsewhere. */
export function lineHold(caseId: string): number {
  if (!BOSSES.has(caseId)) return 0;
  const words = openingOf(caseId).flatMap((s) => wordsIn(s.text)).length;
  return words === 0 ? 0 : 900 + 260 * words;
}

/** What a foe says as it falls (the last boss alone): his scene's line for it, by his case; null for any other fight. */
export function lastWordsOf(caseId: string): { readonly by: string; readonly text: string } | null {
  const s = caseId === (fight("a3_devil") as string) ? sceneOfCase(caseId) : undefined;
  const line = s?.lines?.findLast((l) => l.by === s.opening?.by);
  return line === undefined ? null : { by: castName(line.by), text: line.text };
}

/** What is said as the fight a case plays closes, as the page that says it is beaten says it: by anybody but the foe himself. None for most. */
export function closingOf(caseId: string): readonly { readonly by: string; readonly text: string }[] {
  const s = sceneOfCase(caseId);
  if (s === undefined) return [];
  return [...(s.lines ?? []).filter((l) => l.by !== s.opening?.by), ...(s.close === undefined ? [] : [s.close])].filter((l) => l.text !== "").map((l) => ({ by: castName(l.by), text: l.text }));
}
