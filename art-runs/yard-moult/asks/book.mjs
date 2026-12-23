// Every picture of Moult over again, in one manner (manner.mjs). node art-runs/yard-moult/asks/book.mjs writes 101.json to 108.json.
// A picture that exists in the old manner is the model for its figure and pose; one that does not is asked for in its old words.
// New pictures come back under ../book/, with the names they always had.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { fileURLToPath } from "node:url";
import { END, PLATE, WHO } from "./cards.mjs";
import { HAND_NOW as M, LIMB } from "./manner.mjs";
import { BEAST, CUT, HAND, HER, KIN, PALE, SAME } from "./style.mjs";

const here = (f) => fileURLToPath(new URL(f, import.meta.url));
/** The first lists were made with an older end to PALE, and speak of the older hand's paper and washes. */
const said = (p) => p.replaceAll("Not a nude: no human skin below the neck, no breasts, no navel.", "From the neck to the feet it is the thick creased hide of an animal, like a wet rhinoceros, and nothing of a human body shows.")
  .replaceAll(" like a watercolour wash", "").replaceAll("bare vellum", "bare paper").replaceAll("chalk-coloured vellum with a hard cast shadow", "paper").replaceAll("vellum", "paper")
  .replaceAll("painted by the same hand", "drawn by the same hand")
  // The painter's filter refuses people said to have no skin; they are said by what they wear.
  .replaceAll("From the neck down she has no skin and wears no armour: she has grown a shell", "She is covered from the neck to the feet: she has grown a shell")
  .replaceAll(" From the neck down he is bareborn, with plain human skin on hands and arms.", " He wears a shirt and an apron.")
  .replace(/From the neck down people of this country have no skin: they have grown a shell/g, "From the neck to the feet people of this country are covered: they have grown a shell")
  .replaceAll("He is a bareborn: he has no shell of his own at all, only ordinary bare skin at the throat and wrists. ", "He wears ordinary clothes and no armour but one gauntlet. ")
  .replace(/He is a bareborn: no shell or armour of any kind on him, ordinary bare skin[^.;,]*/g, "He wears no shell and no armour of any kind")
  .replace(/; those called bareborn have none|, bareborn(?=[,. ])|bareborn /g, "");
const OLD = new Map();
for (const n of [1, 2, 3, 4, 5, 6, 7, 71, 72, 8, 81, 82, 83, 9, 20, 21, 22, 23, 24, 25, 61, 62, 63])
  for (const e of JSON.parse(readFileSync(here(`./${n}.json`), "utf8"))) OLD.set(e.out.slice("../in/".length, -".png".length), { ...e, prompt: said(e.prompt.replace(HAND, "")) });
/** Painted in the old manner: its webp is beside the others on this machine. `over.json` keeps the names for whoever has none. */
const WEBP = `${homedir()}/pictures/webp/`, KEEP = here("./over.json");
const painted = new Set(existsSync(WEBP) ? [...OLD.keys()].filter((k) => existsSync(`${WEBP}${k}.webp`)) : JSON.parse(readFileSync(KEEP, "utf8")));
writeFileSync(KEEP, `${JSON.stringify([...painted].sort(), null, 1)}\n`);

const SAMPLE = `../book/manner-${M.sample}.png`;
const BARE = `She has crawled out of her shell a minute ago and nothing on her is hard: a big heavy body in thick, creased, sagging hide, bunched at the knees and elbows; no plate, no rim, no fluting. The huge right claw is the same limp hide, its two fingers bent and dented, too heavy for her. Her tired human face with the broken nose is as ever, her cropped hair is wet. She is the bare print, before anybody coloured it: black line on paper and no colour at all on her.`;
/** An old prompt without the words that say how it is made, and who the old references were. */
const matter = (p) => [HAND, CUT, BEAST, KIN, SAME, PALE, HER, said(PLATE), END, ...Object.values(WHO).map((w) => w.words)].filter((x) => x !== "").sort((a, b) => b.length - a.length)
  .reduce((s, x) => s.replace(x, " "), p).replace(/(In|From) the reference picture,?|of the reference picture/g, "").replace(/\s+/g, " ").trim();

const kindOf = (k) => (/^ground\/|^page\/|^scene\/|^event\//.test(k) ? "scene" : /^card\//.test(k) ? "card" : /^(relic|jar)\//.test(k) ? "thing" : "figure");
const isSoft = (k) => /^hero\/(soft|out)/.test(k);
const frame = (k) => ({
  figure: `${CUT} ${LIMB}`,
  thing: `${CUT} It is drawn to be seen as small as a thumbnail: few lines, a strong plain shape.`,
  card: "A WIDE picture in landscape format, 3 to 2, to be printed as small as a matchbox: one thing happening, seen close, large in the frame, a strong simple shape on bare paper and almost nothing else.",
  scene: "",
})[kindOf(k)];
const ground = (k) => (/^ground\//.test(k) ? ` ${M.ground}` : "");

/** `as`: the old picture that is the model where it has another name. `her`: Gunnora is in it, so her own new sheet goes along. */
function over(k, { as = k, her = /^card\//.test(k) && /idle|soft-a/.test(JSON.stringify(OLD.get(k)?.refs ?? [])), more = "" } = {}) {
  const old = OLD.get(as);
  if (old === undefined) throw new Error(`no such picture: ${as}`);
  const bare = isSoft(k) || (/^card\//.test(k) && old.prompt.includes(PALE)) ? ` ${BARE}` : "";
  const end = kindOf(k) === "card" ? ` ${END}` : "";
  if (painted.has(as)) {
    const refs = [`../in/${as}.png`, SAMPLE, ...(her && k !== "hero/idle" ? ["../book/hero/idle.png"] : [])];
    return { out: `../book/${k}.png`, size: old.size, ...(old.transparent ? { transparent: true } : {}), refs,
      prompt: `${frame(k)} Make the FIRST reference picture again from the beginning in another manner: the same figures in the same pose, seen from the same side, with the same proportions and the same parts in the same places, filling the sheet the same way. The SECOND reference picture is a page of the same book and shows the manner only: the weight of the line, the way of shading, the colour.${refs.length > 2 ? " The THIRD is the woman as this book draws her; she looks like that wherever she is seen." : ""} What it is: ${isSoft(k) ? "" : matter(old.prompt)}${bare}${ground(k)} ${more} ${M.hand}${end}`.replace(/\s+/g, " ").trim() };
  }
  const refs = [...(old.refs ?? []).map((r) => r.replace("../in/", "../book/").replace("hero/soft-a", "hero/soft")), SAMPLE];
  const pale = old.prompt.includes(PALE) ? old.prompt.replace(PALE, BARE) : old.prompt;
  const words = pale.replace(HAND, "").replace(said(PLATE), `${frame("card/x")} Every beast in it is the real animal, very large, with no human expression.`).replace(END, "");
  return { ...old, out: `../book/${k}.png`, refs, prompt: `${kindOf(k) === "figure" ? LIMB : ""} ${words}${ground(k)} The LAST reference picture is a page of the same book and shows the manner only: the weight of the line, the way of shading, the colour. ${more} ${M.hand}${end}`.replace(/\s+/g, " ").trim() };
}

const rest = (...ids) => ids.map((i) => `foe/${i}`);
const LISTS = {
  // What the first fights need, whole: her, the shell behind her, Hanger wood and who lives in it.
  101: ["hero/idle", "hero/crush", "hero/jab", "hero/guard", "hero/hurt", ["hero/soft", { as: "hero/soft-a" }], "hero/soft-jab", "hero/soft-hurt", "hero/out", "hero/soft-out", "cast/stand", "cast/fallen",
    "ground/hanger-wood", "ground/hollow-beech", "ground/chalk-hole", "ground/sand-pit", "ground/fallen-oak",
    ...rest("watchman/rest", "ked/rest", "squire/rest", "pismire/rest", "trapjaw/rest", "bombardier/rest", "grub/rest", "slater/rest", "snail-hunter/rest", "corpse-carrier", "sexton", "sexton-hen/rest", "antlion/rest", "stag", "wallfish/rest", "hornet/rest", "annis/rest")],
  // What they strike with and what the blow leaves: the poses pins cannot give.
  102: rest("watchman/charge", "watchman/back", "trapjaw/shut", "trapjaw/sting", "corpse-carrier/stab", "corpse-carrier/half", "corpse-carrier/bare", "bombardier/spray", "sexton/bite", "sexton/lift", "pismire/bite", "snail-hunter/reach", "squire/dressed", "squire/down", "antlion/snap", "slater/whole", "slater/bare",
    "stag/throw", "stag/land", "stag/dead", "wallfish/dart", "wallfish/shut", "hornet/sting", "hornet/carries", "hornet/dead", "annis/windup", "annis/crush", "annis/done"),
  103: ["ground/hasp-street", "ground/hasp-stair", "ground/hasp-kitchen", "ground/hasp-front",
    ...rest("victuallers-man", "victuallers-man-2", "victuallers-man-3", "blackbeetle", "blackbeetle-headless", "sabre-wasp", "chinch", "chinch-full", "dubber", "spitter", "long-legs", "chucker-out", "chucker-out-2", "earwig", "earwig-bare", "earwig-young", "thumb-splitter", "queue-1", "queue-2", "queue-3", "queue-4", "death-watch", "number-nine", "number-nine-shut", "robber", "victualler")],
  104: ["ground/king-stairs", "ground/king-back", "ground/king-door", ["person/loy", {}],
    ...rest("vinegaroon", "seam-louse", "courser", "doorhead", "doorhead-open", "master-gunner", "barber-surgeon", "taster", "headsman", "petitioner", "sir-aubrey", "bet-hannaway", "kings-leg", "kings-tongue", "dowager-1", "dowager-2", "king-at-nineteen", "loy-kings-shell", "loy-hers", "loy-running", "loy-sitting", "loy-walks", "loy-gauntlet")],
  105: [...OLD.keys()].filter((k) => k.startsWith("card/")),
  106: [...OLD.keys()].filter((k) => /^(page|person)\//.test(k) && k !== "person/loy"),
  107: [...OLD.keys()].filter((k) => /^(scene|event)\//.test(k)),
  108: [...OLD.keys()].filter((k) => /^(relic|jar)\//.test(k)),
};
let all = 0;
for (const [n, keys] of Object.entries(LISTS)) {
  const l = keys.map((k) => (typeof k === "string" ? over(k) : over(k[0], k[1])));
  writeFileSync(here(`./${n}.json`), `${JSON.stringify(l, null, 1)}\n`);
  all += l.length;
  console.log(`${n}: ${l.length} pictures, ${l.filter((e) => e.refs[0].startsWith("../in/")).length} made over`);
}
console.log(`${all} in all`);
