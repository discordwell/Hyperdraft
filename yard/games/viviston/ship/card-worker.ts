// Asks the graphics card from beside the page whether it has done what it was told (card.ts).
const at = self as unknown as { onmessage: (() => void) | null; postMessage(x: 0): void };
const gl = new OffscreenCanvas(1, 1).getContext('webgl2');
const dot = new Uint8Array(4);
at.onmessage = () => { gl?.clear(gl.COLOR_BUFFER_BIT); gl?.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, dot); at.postMessage(0); };
