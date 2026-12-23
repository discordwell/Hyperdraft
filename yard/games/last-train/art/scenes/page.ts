// @ts-expect-error three is resolved from packages/shell by the render bundler.
import * as THREE from 'three';
import { drawBbq } from './bbq.ts';
import { drawLosertown } from './losertown.ts';
import { HEIGHT, SCALE, WIDTH, type AssetMap, type SceneContext } from './kit.ts';

declare global {
  interface Window { __lastTrainScene: { render(name: string): Promise<void> } }
}

const config = (window as unknown as { __SCENE_CONFIG: { scene: string; assets: AssetMap; font: string } }).__SCENE_CONFIG;

async function loadAssets(map: AssetMap): Promise<Record<string, HTMLImageElement>> {
  const result: Record<string, HTMLImageElement> = {};
  await Promise.all(Object.entries(map).map(async ([key, src]) => {
    const img = new Image();
    img.src = src;
    await new Promise<void>((resolve, reject) => { img.onload = () => resolve(); img.onerror = () => reject(new Error(`asset failed: ${key}`)); });
    result[key] = img;
  }));
  return result;
}

async function main(): Promise<void> {
  const assets = await loadAssets(config.assets);
  const font = new FontFace('Archivo', `url(${config.font})`);
  try { await font.load(); document.fonts.add(font); } catch { /* Arial remains a local fallback. */ }
  const high = document.createElement('canvas');
  high.width = WIDTH * SCALE; high.height = HEIGHT * SCALE;
  high.style.width = `${WIDTH}px`; high.style.height = `${HEIGHT}px`;
  const ctx = high.getContext('2d');
  if (!ctx) throw new Error('2d context unavailable');
  ctx.scale(SCALE, SCALE);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 10);
  camera.position.z = 1;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'low-power' });
  renderer.setPixelRatio(1);
  renderer.setSize(WIDTH, HEIGHT, false);
  renderer.domElement.style.width = `${WIDTH}px`; renderer.domElement.style.height = `${HEIGHT}px`;
  renderer.domElement.style.display = 'block';
  document.body.appendChild(renderer.domElement);
  const texture = new THREE.CanvasTexture(high);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: texture }));
  scene.add(plane);
  const draw = async (name: string) => {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    const context: SceneContext = { ctx, assets };
    if (name === 'bbq') drawBbq(context); else if (name === 'losertown') drawLosertown(context); else throw new Error(`unknown scene ${name}`);
    texture.needsUpdate = true;
    renderer.render(scene, camera);
    await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
  };
  window.__lastTrainScene = { render: draw };
  await draw(config.scene);
}
main().catch(err => { console.error(err); throw err; });
