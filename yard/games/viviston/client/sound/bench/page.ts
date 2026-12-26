// Every sound and bed of HOLD FAST on one page, played by the shell's own player at the game's own levels.
import { AudioPlayer, browserWorld } from "../../../../../packages/shell/src/audio/player.ts";
import type { Settings } from "../../../../../packages/shell/src/game.ts";
import { DEFAULT_SETTINGS } from "../../../../../packages/shell/src/game.ts";
import type { Bed, Place } from "../index.ts";
import { SOUND } from "../index.ts";
import type { Sound } from "../sounds.ts";
import { SAID } from "../sounds.ts";
import type { People } from "../../peoples.ts";

let settings: Settings = DEFAULT_SETTINGS;
const player = new AudioPlayer({ sounds: SAID, beds: SOUND.beds, ...(SOUND.mix === undefined ? {} : { mix: SOUND.mix }), bed: () => null }, browserWorld(), settings);
document.addEventListener("visibilitychange", () => player.shown(document.visibilityState !== "hidden"));
const wait = (ms: number): Promise<void> => new Promise((ok) => setTimeout(ok, ms));

/** Plays it; the first press of all has to wait for the sound to be drawn, and asks again. */
async function play(sound: Sound, how: { readonly gain?: number; readonly dip?: number; readonly rate?: number } = {}): Promise<void> {
  player.unlock();
  for (let i = 0; i < 60; i++) {
    player.probe();
    player.onCue({ cue: { t: "panel", panel: sound, edge: "start" }, beats: [], at: 0, dur: 0, seq: 0, snap: false, replay: 0 }, [{ sound, from: "event", ...how }], 0);
    let said = player.probe().log[0];
    while (said === undefined) {
      await wait(30);
      said = player.probe().log[0];
    }
    if (said.outcome !== "late") return;
  }
}

const css = document.createElement("style");
css.textContent = `:root{color-scheme:dark}body{margin:0;background:#04060a;color:#ece5d8;font:16px/1.45 Barlow,"Helvetica Neue",Arial,sans-serif}main{max-width:1000px;margin:0 auto;padding:32px 24px 60px}h1{font:400 34px/1.1 Spectral,Georgia,serif;margin:0 0 10px}h2{font:400 21px/1.2 Spectral,Georgia,serif;margin:30px 0 4px}p{margin:0 0 10px;color:#a9a294;max-width:62ch}
.row{display:flex;flex-wrap:wrap;gap:2px 18px}button{font:inherit;border:0;border-bottom:1px solid #4a4a4c;background:none;color:inherit;padding:9px 2px;cursor:pointer}button:hover,button:focus-visible{border-color:#ece5d8;outline:0}button.on{color:#ffab6b;border-color:#ffab6b}button.waits{color:#a9a294}
label{display:inline-flex;align-items:center;gap:10px;margin:8px 26px 0 0}input{accent-color:#ffab6b;width:170px}`;
document.head.append(css);
function make<K extends keyof HTMLElementTagNameMap>(tag: K, into: Element, text = "", cls = ""): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (text !== "") e.textContent = text;
  if (cls !== "") e.className = cls;
  into.append(e);
  return e;
}
const main = make("main", document.body);
make("h1", main, "HOLD FAST: the sound");
make("p", main, "Nothing outside makes a sound. All of this comes through her body, or over the radio, or is the four hundred people in her, humming.");
function slider(name: string, from: number, does: (v: number) => void): void {
  const l = make("label", main, name);
  const i = make("input", l);
  i.type = "range";
  i.min = "0";
  i.max = "1";
  i.step = "0.01";
  i.value = String(from);
  i.addEventListener("input", () => does(Number(i.value)));
}
slider("Music", settings.music, (music) => player.setSettings((settings = { ...settings, music })));
slider("Sounds", settings.effects, (effects) => player.setSettings((settings = { ...settings, effects })));
let step = 0;
slider("How grown she is", 0, (v) => {
  const next = Math.round(v * 3);
  if (next === step) return;
  step = next;
  lay();
});
let share: number | null = null;
let beating: ReturnType<typeof setTimeout> | undefined;
slider("Her blood (moves her heart)", 1, (v) => {
  const first = share === null;
  share = v;
  if (first) beat();
});
function beat(): void {
  clearTimeout(beating);
  if (share === null) return;
  const low = (1 - share) ** 1.6;
  void play("heart", { gain: -11 + 12 * low, rate: 0.94 + 0.16 * low });
  beating = setTimeout(beat, 4100 + (860 - 4100) * low);
}

const PLACES: readonly (readonly [string, readonly (readonly [Place, string])[]])[] = [
  ["Places", [["title", "Title"], ["chart.1", "The Approach"], ["chart.2", "The Cordon"], ["chart.3", "The Shadow"], ["quiet", "The drift"], ["port", "A dock"]]],
  ["Fights", [["fight.1", "In the Approach"], ["fight.2", "In the Cordon"], ["fight.3", "In the Shadow"], ["hard", "A hard one"], ["boss.1", "First boss"], ["boss.2", "Second boss"], ["boss.3", "The last ship"]]],
  ["Ends", [["won", "Won"], ["lost", "Lost"]]],
];
const buttons = new Map<Place, HTMLButtonElement>();
let now: Place | null = null;
const bed = (): Bed | null => (now === null ? null : step === 0 ? now : (`${now}+${step}` as Bed));
function lay(): void {
  const id = bed();
  player.setBeds(id === null ? [] : [id]);
  show();
}
function show(): void {
  const on = player.probe(false).bed?.playing === true;
  for (const [id, e] of buttons) {
    e.classList.toggle("on", id === now && on);
    e.classList.toggle("waits", id === now && !on);
  }
  if (now !== null && !on) setTimeout(show, 150);
}
for (const [name, list] of PLACES) {
  make("h2", main, name);
  const row = make("div", main, "", "row");
  for (const [id, says] of list) {
    const b = make("button", row, says);
    buttons.set(id, b);
    b.addEventListener("click", () => {
      player.unlock();
      now = now === id ? null : id;
      lay();
    });
  }
}
const of = (who: People): readonly (readonly [Sound, string])[] => [[`comes.${who}`, "Comes alongside"], [`grip.${who}`, "A hand closes on a small one"], [`grasp.${who}`, "On a great one"], [`bends1.${who}`, "It bends"], [`bends2.${who}`, "More"], [`bends3.${who}`, "One more hand would do it"], [`caught.${who}`, "Held fast"], [`hull.${who}`, "Breaks"]];
const SOUNDS: readonly (readonly [string, readonly (readonly [Sound, string])[]])[] = [
  ["Her hands", [["out", "A new one comes out"], ["arm", "An arm goes out"], ["more", "What it holds is more"], ["letGo", "Lets go"], ["tumble", "Throws"]]],
  ["Shields", [["stops", "Something fast stops"], ["burn", "Two of them rub"]]],
  ["Their weapons", [["ram.melk", "Ram, Melk"], ["ram.court", "Ram, Court"], ["hammer.melk", "Hammer, Melk"], ["hammer.bitaxi", "Hammer, Bitaxi"], ["hammer.court", "Hammer, Court"], ["saw.melk", "Saw, Melk"], ["saw.bitaxi", "Saw, Bitaxi"], ["press.melk", "Press, Melk"], ["press.court", "Press, Court"], ["guillotine.melk", "Guillotine, Melk"], ["guillotine.court", "Guillotine, Court"], ["weight.melk", "Weight, Melk"], ["weight.court", "Weight, Court"], ["lance.bitaxi", "Lance, Bitaxi"], ["lance.court", "Lance, Court"], ["drill.melk", "Drill, Melk"], ["drill.bitaxi", "Drill, Bitaxi"], ["blade.bitaxi", "Blade, Bitaxi"], ["blade.court", "Blade, Court"], ["shears.bitaxi", "Shears, Bitaxi"], ["creeps", "A missile creeps"], ["missile.melk", "Missile, Melk"], ["missile.bitaxi", "Missile, Bitaxi"]]],
  ["What they take with", [["hook", "Hook"], ["magnet", "Magnet"], ["scoop", "Scoop"], ["net", "Net"], ["noose", "Noose"]]],
  ["The Melk", of("melk")],
  ["The Bitaxi", of("bitaxi")],
  ["The Lishanist Court", [...of("court"), ["absolute", "The last ship is met"]]],
  ["Her body", [["breath", "Breath"], ["breath.out", "She lets go of a breath she has held"], ["heart", "Heart"], ["rush", "An open wound, with each beat"], ["groan", "She stretches"], ["wound", "A wound opens"], ["deep", "A blow that drives her down"], ["knocks", "Her wrist is struck aside"], ["shut", "Held shut"], ["seal", "Sealed"], ["brace", "Holds her breath"], ["eat", "Feeds on a wreck"], ["grow", "A part grows in"], ["aboard", "Somebody comes aboard"], ["home", "Somebody goes home"]]],
  ["Containers", [["box.leaves", "One is lifted out"], ["stows.box", "One is set down in her"], ["box.stands", "Or before her"], ["box.holds", "And holds a blow there"], ["burst", "One bursts"]]],
  ["The radio", [["radio", "Somebody is on it"], ["word", "One word"], ["day", "A light goes out"]]],
  ["The page", [["take", "Taken up"], ["lay", "Laid down, pressed"], ["undo", "Undo"], ["choice", "A choice"], ["no", "No"]]],
];
for (const [name, list] of SOUNDS) {
  make("h2", main, name);
  const row = make("div", main, "", "row");
  for (const [id, says] of list) make("button", row, says).addEventListener("click", () => void play(id));
}
// A turn with each of them, to hear the sounds against each other and against the bed they are heard over.
const WITH = { melk: "ram.melk", bitaxi: "lance.bitaxi", court: "guillotine.court" } as const satisfies Record<People, Sound>;
const turn = (who: People): readonly (readonly [number, Sound])[] => [[0, "take"], [500, "arm"], [1900, `grip.${who}`], [3100, `bends1.${who}`], [3500, `caught.${who}`], [6200, "take"], [6600, "leaves"], [7800, "tumble"], [8700, "burst"], [8760, `bends3.${who}`], [10800, "burn"], [12300, "brace"], [13600, "stops"], [14600, WITH[who]], [14680, "wound"], [16400, "rush"], [17300, "take"], [17600, "shut"], [19300, "arm"], [20000, `grip.${who}`], [21200, `bends3.${who}`], [21600, `hull.${who}`], [25500, "eat"], [28900, "day"], [29700, "day"]];
make("h2", main, "A whole turn");
const turns = make("div", main, "", "row");
for (const [who, says, over] of [["melk", "With the Melk", "fight.1"], ["bitaxi", "With the Bitaxi", "fight.2"], ["court", "With the Court", "fight.3"]] as const)
  make("button", turns, says).addEventListener("click", async () => {
    player.unlock();
    now = over;
    lay();
    await play("no", { gain: -40 });
    const all = turn(who);
    await Promise.all(all.map(([, id]) => (player as unknown as { takesOf(id: string): Promise<unknown> }).takesOf(id)));
    const t0 = performance.now();
    for (const [at, id] of all) {
      await wait(Math.max(0, at - (performance.now() - t0)));
      void play(id);
    }
  });
Object.assign(window, { player, play });
