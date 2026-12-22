// The parts of the drawing library its renderer asks for only as a stage opens: named here so the title can fetch them
// (fetch-ahead.ts). On a slow line they came one after another with the room already up.

export { WebGLRenderer } from "pixi.js";
import { loadEnvironmentExtensions } from "pixi.js";

void loadEnvironmentExtensions(false);
