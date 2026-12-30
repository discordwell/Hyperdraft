/** Figures and pictures of Make Them Work! Plain JS, no imports from outside; nothing needs a browser but the draw... functions. */
export type Place = "head" | "torso" | "pants" | "feet" | "gloves";
export type Gear = Readonly<Partial<Record<Place, string>>>;
/** Pixels, four numbers each (RGBA). `feet`: where somebody stands in it. */
export type Picture = { readonly w: number; readonly h: number; readonly data: Uint8ClampedArray<ArrayBuffer>; readonly feet: readonly [number, number] };
export type PersonAsk = {
  /** Him only: 0 the first day, 1 the last, with all its decimals. */ readonly day?: number;
  /** Him only: the ids of content/gear.ts by their place. */ readonly gear?: Gear;
  /** One of POSES_DRAWN, for the others also of WORK_POSES. Default "idle". "mow" is drawn on MOW_SHEET, which is wider. */ readonly pose?: string;
  /** Seconds since the pose began. */ readonly t?: number;
  /** 1: a man is about 95 pixels high. Take fit(). */ readonly zoom?: number;
  /** 0 to 1: how much of the colour is gone. Whoever works for him has all of his. For him, over 0 means: on the first day only the hoodie has colour. */ readonly grey?: number;
  /** Turned further, in degrees; -60 looks to the left. */ readonly yaw?: number;
  /** The head so far down. */ readonly nod?: number;
  /** Sitting: false where there is something to sit on already. */ readonly chair?: false;
  /** Waiting on the chair: 0 just sat down, 1 for ages. */ readonly wait?: number;
  /** Two of a kind that should not move alike; for "mow" also the colour of the mower. */ readonly seed?: number;
  /** The Rule Keeper at it: her paper, 1 a sheet in her hands, 2 down to the floor, 3 (default) on along the floor, 4 off the edge of her sheet. */ readonly long?: number;
  /** Him only: false leaves the sign, or the tag, away. */ readonly sign?: boolean; readonly tag?: boolean;
  /** Him only: he left the house in slippers and has shoes from the second city on (day 0.245). Say it yourself if your run knows better. */ readonly slippers?: boolean;
  /** Him only: his rucksack, with a ribbon for everybody he has signed (14 at most are seen). A number, or their colours by name ("ribbon0" to "ribbon7"). Left out: no rucksack. */ readonly ribbons?: number | readonly string[];
  /** Him only: the staff cards of the people he has signed, on their lanyards round his shoulder. Their ids (fight/people.ts) in the order they signed: each has the person's own colour and face; the last six are seen. A number does too, with any colours. */ readonly lanyards?: number | readonly string[];
};
export type SceneName = "first" | "last" | "tag" | "bus" | "lost" | "pass";
export type SceneAsk = { readonly t?: number; readonly w?: number; readonly h?: number; readonly day?: number; readonly gear?: Gear; /** "pass": whose staff cards he has, by the same ids, in their order. */ readonly lanyards?: readonly string[]; /** "last": who was signed, by the ids of fight/people.ts, the last first; nine at most are seen. */ readonly strivers?: readonly string[] };
export type Mood = "calm" | "glad" | "angry" | "grit" | "asleep" | "startled";
export const HERO: "doug";
export const PLACES: readonly Place[];
export const GEAR_DRAWN: readonly { readonly id: string; readonly place: Place; readonly name: string }[], GEAR_SPARE: typeof GEAR_DRAWN;
export const POSES_DRAWN: readonly { readonly id: string; readonly says: string; readonly seconds: number; readonly kind: string }[], WORK_POSES: typeof POSES_DRAWN, /** Hers alone, beside POSES_DRAWN. */ TESS_POSES: typeof POSES_DRAWN;
export const MOODS_DRAWN: readonly Mood[], SCENES: readonly SceneName[], SCENE_SIZE: { readonly w: 375; readonly h: 203 };
type Sheet = { readonly w: number; readonly h: number; readonly feet: number };
/** What somebody is drawn on at zoom 1; their feet are in its middle, `feet` down. */ export const SHEET: Sheet, /** For the pose "mow". */ MOW_SHEET: Sheet;
/** Pose "mow": a pace takes so many seconds, and brings them on by `far` times their height. */ export const MOW_PACE: { readonly seconds: number; readonly far: number };
export function people(): readonly string[];
export function person(who: string, ask?: PersonAsk): Picture;
export function portrait(who: string, ask?: PersonAsk & { readonly mood?: Mood; readonly w?: number; readonly h?: number; readonly workShirt?: boolean }): Picture;
export function piece(gearId: string, ask?: { readonly zoom?: number; readonly day?: number }): Picture;
export type ThingName = "gnome" | "money" | "tree" | "letter" | "sprout" | "storeys";
export const THINGS_DRAWN: readonly ThingName[];
/** A thing of somebody's that stands by itself. "gnome": Surveygirl's, `writes` with his board (default) or without. "money": the Serial Founder's, `left` 3 (large), 2 (half), 1 (a few notes) or 0 (none). "tree": the one of the careful place, `grown` 0 (a seedling) to 8, always in the same small pot with the same label; from 5 on it is higher than a room. "letter": the one everybody signs, `long` 1 to 3. "sprout": the plant beside whoever the Gardener waters, `grown` 1 to 4. "storeys": what the Worried Builder is building, `high` 0 to 5. */
export function thing(id: ThingName, ask?: { readonly zoom?: number; readonly grey?: number; readonly t?: number; readonly writes?: boolean; readonly left?: number; readonly grown?: number; readonly long?: number; readonly high?: number }): Picture;
export function scene(name: SceneName, ask?: SceneAsk): Picture;
export function paint(canvas: HTMLCanvasElement, picture: Pick<Picture, "w" | "h" | "data">, k?: number): void;
export function drawPerson(canvas: HTMLCanvasElement, who: string, ask?: PersonAsk & { readonly k?: number }): boolean;
export function drawScene(canvas: HTMLCanvasElement, name: SceneName, ask?: SceneAsk & { readonly k?: number }): boolean;
export function fit(high: number, k?: number): number;
