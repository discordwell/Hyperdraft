/** A cell of the frame's own drawings, whole pixels of the screen. */
export const cellAt = (px: number, phone: boolean): number => Math.max(1, Math.round((phone ? 1.35 : 1.9) * px)) / px;
