import { defineConfig } from "vitest/config";
export default defineConfig({ test: { include: ["games/x4bcut/check/**/*.test.ts"], testTimeout: 600_000 } });
