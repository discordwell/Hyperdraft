// There is no canvas here: a beast that has no picture yet is as large as its outline, and nothing is drawn of it.
import { vi } from "vitest";

vi.mock(import("../stage/outline.ts"), async (real) => {
  const { standIn, ...rest } = await real();
  return { ...rest, standIn: (pic: string) => (({ w, h, foot, tall }) => ({ w, h, foot, tall, canvas: { toDataURL: () => "outline" } as HTMLCanvasElement }))(standIn(pic)) };
});
