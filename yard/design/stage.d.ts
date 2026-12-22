export type Move = {
  who: string;
  pose: string;
  at?: string;
  slot?: number;
  hit?: boolean;
  defeat?: boolean;
};
export function createStage(canvas: HTMLCanvasElement, train: boolean): {
  place(act: number, cars: (string | null)[], cast: {id: string; kind: string; left: number}[]): void;
  frame(time: number, move: Move | undefined, progress: number, level: 'off' | 'light' | 'lively'): {id: string; x: number; y: number; top: number}[];
  dispose(): void;
};
