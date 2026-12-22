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
css.textContent = `body{margin:0;background:#e9e4da;color:#2b2327;font:16px/1.45 Georgia,serif}main{max-width:1000px;margin:0 auto;padding:28px 24px 60px}h1{font-weight:400;font-size:34px;margin:0 0 6px}h2{font-weight:400;font-size:20px;margin:26px 0 8px;color:#6d2438}
.row{display:flex;flex-wrap:wrap;gap:8px}button{font:inherit;border:0;border-radius:20px 14px 22px 12px;background:#d3cabb;color:inherit;padding:9px 16px;cursor:pointer}button:hover{background:#c6b9a6}button.on{background:#6d2438;color:#f6efe4}button.waits{background:#a88a90;color:#fff}
label{display:inline-flex;align-items:center;gap:10px;margin:8px 26px 0 0}input{accent-color:#6d2438;width:170px}`;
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
  ["Places", [["title", "Title"], ["chart.1", "The Lanes"], ["chart.2", "The Ring"], ["chart.3", "The Roads"], ["quiet", "Quiet water"], ["port", "A port"]]],
  ["Fights", [["fight.1", "In the Lanes"], ["fight.2", "In the Ring"], ["fight.3", "In the Roads"], ["hard", "A hard one"], ["boss.1", "First boss"], ["boss.2", "Second boss"], ["boss.3", "The dreadnought"]]],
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
  ["Her", [["breath", "Breath"], ["heart", "Heart"], ["groan", "Groan"], ["arm", "An arm goes out"], ["grip", "Grip"], ["squeeze", "Presses"], ["letGo", "Lets go"], ["wound", "A wound opens"], ["shut", "Held shut"], ["seal", "Sealed"], ["leaves", "Container leaves its rack"], ["tumble", "Tumbles"], ["burst", "Bursts"], ["eat", "Eats a wreck"], ["grow", "A part grows in"], ["aboard", "Somebody comes aboard"], ["home", "Somebody goes home"]]],
  ["The Orders", [["bell", "The bell"], ["clicks", "Clicks"], ["chord", "A polite chord"], ["gun.1", "A gun"], ["gun.2", "Bigger"], ["gun.3", "Biggest"], ["dent", "A hull is hit"], ["caught", "A ship is held fast"], ["hull", "A hull breaks"], ["dreadnought", "The dreadnought"]]],
  ["The page", [["take", "Card up"], ["lay", "Card down"], ["undo", "Undo"], ["day", "A light goes out"], ["choice", "A choice"], ["no", "No"]]],
];
for (const [name, list] of SOUNDS) {
  make("h2", main, name);
  const row = make("div", main, "", "row");
  for (const [id, says] of list) make("button", row, says).addEventListener("click", () => void play(id));
}
// A turn, to hear them against each other and against whatever plays.
const TURN: readonly (readonly [number, Sound])[] = [[0, "take"], [500, "lay"], [900, "arm"], [1700, "grip"], [2500, "caught"], [3000, "take"], [3300, "lay"], [3600, "leaves"], [4700, "tumble"], [5700, "burst"], [5720, "dent"], [8000, "bell"], [8700, "clicks"], [9700, "gun.2"], [9900, "wound"], [11200, "gun.1"], [11900, "shut"], [13400, "arm"], [14200, "grip"], [14800, "squeeze"], [15100, "hull"], [18400, "eat"], [22000, "day"], [22700, "day"]];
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
