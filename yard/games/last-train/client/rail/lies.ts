// How the land's strips lie before the train moves: how large each is drawn at the land's scale, and the px of its picture
// that stands in the middle of the window. The stage draws them so (land.ts), and the page that stands before the stage
// paints them so (../night.tsx).

/** The px of a strip that stands in the window's middle where nothing has gone by yet. */
export const FROM = 836;
/** The sky's picture. */
export const SKY = { w: 1580, h: 366 } as const;
/** The sky is drawn to the window's top, and with the train's scale; the hills and the fences by less than what is near. */
export const airAt = (rail: number, scale: number): number => Math.max(rail / SKY.h, 0.52 + 0.26 * scale);
export const farAt = (scale: number): number => 0.81 + 0.19 * scale;
export const nearAt = (scale: number): number => 0.43 + 0.57 * scale;
