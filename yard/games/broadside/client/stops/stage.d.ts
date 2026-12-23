/** A part of the window, in its own pixels. */
export type Free = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
/** What a scene may show of this run: who was met, what was chosen. */
export type Facts = Readonly<Record<string, unknown>>;
export type Mouth = { readonly x: number; readonly y: number; readonly side: "up" | "left" | "right" };
export type SceneAt = {
  layout(w: number, h: number, free: Free): void;
  /** Where in the window the one who speaks is (`who`: one of several), and on which side of them their words cover nothing that matters. */
  mouth(who?: string): Mouth;
  /** Something the scene can do when asked by name: the horn at the end. */
  act(name: string, ...rest: unknown[]): unknown;
  readonly info: unknown;
  dispose(): void;
};
export function mountScene(canvas: HTMLCanvasElement, o: { readonly id: string; readonly phone: boolean; readonly still: boolean; readonly act?: string; readonly facts?: Facts; readonly drawn?: () => void }): SceneAt;
/** Draws each scene once into its canvas, one after the other. Returns what stops it. */
export function takePictures(list: readonly { readonly id: string; readonly canvas: HTMLCanvasElement; readonly w: number; readonly h: number }[], o: { readonly phone: boolean; readonly facts?: Facts; readonly act?: string; /** Nothing is said in it: the scene fills it to the top. */ readonly whole?: boolean; readonly onTaken?: (i: number, mouth: Mouth) => void }): () => void;
