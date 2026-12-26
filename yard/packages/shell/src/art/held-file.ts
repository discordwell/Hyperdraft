// A file as an address that holds it whole, which a drawing may stand in its scene (art/held.ts). Apart from what draws those,
// for the story that stands before the script (app/early-story.ts).

export const heldIn = (file: Blob): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("not read"));
    reader.readAsDataURL(file);
  });
