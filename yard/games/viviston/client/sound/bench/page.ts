// Every sound and bed of HOLD FAST on one page, played by the shell's own player at the game's own levels.
import { AudioPlayer, browserWorld } from "../../../../../packages/shell/src/audio/player.ts";
import type { Settings } from "../../../../../packages/shell/src/game.ts";
import { DEFAULT_SETTINGS } from "../../../../../packages/shell/src/game.ts";
import type { Bed, Place, Sound } from "../index.ts";
import { SAID, SOUND } from "../index.ts";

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
const SOUNDS: readonly (readonly [string, readonly (readonly [Sound, string])[]])[] = [
  ["Her hands", [["arm", "An arm goes out"], ["grip", "Grip"], ["squeeze", "Presses"], ["letGo", "Lets go"], ["tumble", "Throws"]]],
  ["Shields", [["slides", "A hit slides off"], ["through", "A hand goes slowly through"], ["dies", "One dies in the grip"]]],
  ["Her body", [["breath", "Breath"], ["heart", "Heart"], ["rush", "An open wound, with each beat"], ["groan", "She stretches"], ["wound", "A wound opens"], ["shut", "Held shut"], ["seal", "Sealed"], ["brace", "Holds her breath"], ["eat", "Feeds on a wreck"], ["grow", "A part grows in"], ["aboard", "Somebody comes aboard"], ["home", "Somebody goes home"]]],
  ["Containers", [["leaves", "One leaves its rack"], ["rack", "One goes onto its rack"], ["burst", "One bursts"]]],
  ["Them", [["comes", "One comes alongside"], ["gun.1", "A hit"], ["gun.2", "Harder"], ["gun.3", "Hardest"], ["burn", "They burn us"], ["clicks", "They take hold"], ["dent", "One we hold is hit"], ["caught", "One is held fast"], ["hull", "One breaks"], ["dreadnought", "The last ship"]]],
  ["The radio", [["radio", "Somebody is on it"], ["word", "One word"], ["day", "A light goes out"]]],
  ["The page", [["take", "Taken up"], ["lay", "Laid down, pressed"], ["undo", "Undo"], ["choice", "A choice"], ["no", "No"]]],
];
for (const [name, list] of SOUNDS) {
  make("h2", main, name);
  const row = make("div", main, "", "row");
  for (const [id, says] of list) make("button", row, says).addEventListener("click", () => void play(id));
}
// A turn, to hear them against each other and against whatever plays.
const TURN: readonly (readonly [number, Sound])[] = [[0, "take"], [500, "arm"], [900, "through"], [1900, "grip"], [3100, "squeeze"], [3500, "dies"], [4900, "caught"], [7400, "take"], [7800, "leaves"], [9000, "tumble"], [9900, "burst"], [9960, "dent"], [12000, "brace"], [13300, "slides"], [14100, "gun.2"], [14180, "wound"], [16100, "rush"], [17000, "take"], [17300, "shut"], [19000, "arm"], [19700, "grip"], [20900, "squeeze"], [21300, "hull"], [25200, "eat"], [28600, "day"], [29400, "day"]];
make("h2", main, "A turn");
make("button", make("div", main, "", "row"), "Play a whole turn").addEventListener("click", async () => {
  if (now === null) {
    now = "fight.1";
    player.unlock();
    lay();
  }
  await play("no", { gain: -40 });
  await Promise.all(TURN.map(([, id]) => (player as unknown as { takesOf(id: string): Promise<unknown> }).takesOf(id)));
  const t0 = performance.now();
  for (const [at, id] of TURN) {
    await wait(Math.max(0, at - (performance.now() - t0)));
    void play(id);
  }
});
Object.assign(window, { player, play });
