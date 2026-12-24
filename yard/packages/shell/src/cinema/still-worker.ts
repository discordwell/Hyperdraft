// Writes the figures' pictures out beside the page (still.ts draws them there and sends each on): reading a canvas back
// waits for all the graphics card has to do, and a page that waits stands still.

/** A figure as it was drawn. */
export type Drawn = { readonly key: string; readonly picture: ImageBitmap };
/** What comes back for it: its PNG as a `data:` URL, which a picture drawn in code may hold too, or why there is none. */
export type Written = { readonly key: string; readonly url: string } | { readonly key: string; readonly wrong: string };

/** The one part of a worker's own names the page's types lack. */
declare const FileReaderSync: new () => { readAsDataURL(blob: Blob): string };

async function written({ key, picture }: Drawn): Promise<Written> {
  try {
    const sheet = new OffscreenCanvas(picture.width, picture.height), pen = sheet.getContext("2d");
    if (pen === null) throw new Error("no canvas to be had");
    pen.drawImage(picture, 0, 0);
    picture.close();
    return { key, url: new FileReaderSync().readAsDataURL(await sheet.convertToBlob({ type: "image/png" })) };
  } catch (wrong) {
    return { key, wrong: String(wrong) };
  }
}

self.onmessage = async ({ data }: MessageEvent<Drawn>) => self.postMessage(await written(data));
