// Browser side of the still capture. Three renders the set at 2x, then a tiny
// canvas reduction gives the game its 1672×941 output without a flat canvas plane.
// @ts-expect-error three is resolved from packages/shell by the render bundler.
import * as THREE from 'three';
import { drawBbq } from './bbq.ts';
import { drawLosertown } from './losertown.ts';
import { HEIGHT, SCALE, WIDTH, type AssetMap } from './kit.ts';

declare global { interface Window { __lastTrainScene: { render(name: string): Promise<void> } } }
const config = (window as unknown as { __SCENE_CONFIG: { scene: string; assets: AssetMap; font: string } }).__SCENE_CONFIG;

async function loadAssets(map: AssetMap): Promise<Record<string, HTMLImageElement>> {
  const result: Record<string, HTMLImageElement> = {};
  await Promise.all(Object.entries(map).map(async ([key, src]) => {
    const img = new Image(); img.src = src;
    await new Promise<void>((resolve, reject) => { img.onload = () => resolve(); img.onerror = () => reject(new Error(`asset failed: ${key}`)); });
    result[key] = img;
  }));
  return result;
}

function lights(scene: any): void {
  scene.add(new THREE.HemisphereLight('#a7a3cf', '#39345b', 1.7));
  const moon = new THREE.DirectionalLight('#b8c7ef', 1.4); moon.position.set(-5, 11, 8); scene.add(moon);
  const fill = new THREE.DirectionalLight('#8c6c9c', .42); fill.position.set(8, 3, 6); scene.add(fill);
}

async function main(): Promise<void> {
  const assets = await loadAssets(config.assets);
  const font = new FontFace('Archivo', `url(${config.font})`);
  try { await font.load(); document.fonts.add(font); } catch { /* the local Arial fallback keeps labels readable */ }
  const highWidth = WIDTH * SCALE, highHeight = HEIGHT * SCALE;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'low-power' });
  renderer.setPixelRatio(1); renderer.setSize(highWidth, highHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;
  renderer.domElement.style.position = 'fixed'; renderer.domElement.style.left = '-10000px'; renderer.domElement.style.top = '0';
  document.body.appendChild(renderer.domElement);
  const low = document.createElement('canvas'); low.width = WIDTH; low.height = HEIGHT; low.style.width = `${WIDTH}px`; low.style.height = `${HEIGHT}px`; document.body.appendChild(low);
  const lowCtx = low.getContext('2d'); if (!lowCtx) throw new Error('2d reduction context unavailable');
  lowCtx.imageSmoothingEnabled = true; lowCtx.imageSmoothingQuality = 'high';
  const render = async (name: string): Promise<void> => {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#241a3f');
    lights(scene);
    const camera = new THREE.PerspectiveCamera(40, highWidth / highHeight, .1, 100);
    camera.position.set(0, 4.9, 19.5); camera.lookAt(0, 4.1, 0);
    if (name === 'bbq') await drawBbq({ T: THREE, scene, assets, camera });
    else if (name === 'losertown') await drawLosertown({ T: THREE, scene, assets, camera });
    else throw new Error(`unknown scene ${name}`);
    renderer.render(scene, camera);
    lowCtx.clearRect(0, 0, WIDTH, HEIGHT);
    lowCtx.drawImage(renderer.domElement, 0, 0, highWidth, highHeight, 0, 0, WIDTH, HEIGHT);
    await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
  };
  window.__lastTrainScene = { render };
  await render(config.scene);
}
main().catch(err => { console.error(err); throw err; });
