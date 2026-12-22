/** What a cat wears. Drawn on the head's own sheet, where the origin is between the eyes and the chin is at 22. */
import type { Coat } from './coats';
import { part, type Leaf } from './fur';
import { TAU, curve, ell, furry, lerp, pathOf, rgba, type Brush, type Poly, type Rand } from './tools';

const cloth = (R: Rand, deep = 0.3) => ({ R, hair: 0, deep });

const line = (g: Brush, colour: string, width: number, draw: (g: Brush) => void) => {
  g.strokeStyle = colour;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.beginPath();
  draw(g);
  g.stroke();
};
const collar = (g: Brush, colour: string, width: number) => line(g, colour, width, (c) => c.ellipse(0, 11, 18, 12.4, 0, 0.35, Math.PI - 0.35));

/** Behind the head: what stands round the neck, and a light. */
export function wearBehind(L: Leaf, s: Coat, R: Rand) {
  const { g } = L;
  if (s.wear === 'ruff')
    for (let i = 0; i < 15; i++) {
      const t = Math.PI * (-0.08 + (1.16 * i) / 14);
      part(L, ell(Math.cos(t) * 25, 8 + Math.sin(t) * 19, 6.5, 4.6, t), '#f3ead8', null, cloth(R));
    }
  if (s.wear === 'boa')
    for (let i = 0; i < 13; i++) {
      const t = Math.PI * (-0.12 + (1.24 * i) / 12);
      part(L, furry(ell(Math.cos(t) * 23, 11 + Math.sin(t) * 17, 8, 6.5, t), 4, 3, R, 0.4), i % 2 ? '#d94f86' : '#ec7ba6', null, { R, hair: 1.2, deep: 0.4, len: 5 });
    }
  if (s.wear === 'corona') {
    const q = g.createRadialGradient(0, -2, 20, 0, -2, 46);
    q.addColorStop(0, 'rgba(255,214,92,.95)');
    q.addColorStop(0.35, 'rgba(255,196,61,.5)');
    q.addColorStop(1, 'rgba(255,196,61,0)');
    g.fillStyle = q;
    g.beginPath();
    g.arc(0, -2, 46, 0, TAU);
    g.fill();
  }
}

const crown = (L: Leaf, R: Rand, y: number) =>
  part(L, [[-9.5, y + 3], [-12, y - 10], [-5.6, y - 4], [0, y - 13], [5.6, y - 4], [12, y - 10], [9.5, y + 3], [0, y + 5]], '#f0c648', (c) => {
    const gem = (x: number, dy: number, r: number, colour: string) => {
      c.fillStyle = colour;
      c.beginPath();
      c.arc(x, y + dy, r, 0, TAU);
      c.fill();
    };
    gem(0, -1, 1.9, '#c93654');
    gem(-6, 0, 1.3, '#4c9bd6');
    gem(6, 0, 1.3, '#4c9bd6');
  }, cloth(R));

function monocle(g: Brush) {
  line(g, '#7a5a2a', 3, (c) => c.arc(10, 0, 9.4, 0, TAU));
  line(g, '#f0c648', 1.9, (c) => c.arc(10, 0, 9.4, 0, TAU));
  g.fillStyle = 'rgba(255,255,255,.22)';
  g.beginPath();
  g.arc(10, 0, 8.4, 0, TAU);
  g.fill();
  line(g, '#f0c648', 1.1, (c) => {
    c.moveTo(18, 5);
    c.quadraticCurveTo(25, 17, 17, 29);
  });
}

const knot = (L: Leaf, R: Rand, x: number, y: number, r: number, colour: string, light: string) => {
  for (const S of [-1, 1]) part(L, curve([[x, y], [x + S * r * 0.7, y - r * 0.55], [x + S * r, y], [x + S * r * 0.7, y + r * 0.55]]), colour, null, cloth(R));
  part(L, ell(x, y, r * 0.25, r * 0.25), light, null, cloth(R, 0.2));
};

/** On the head and under the chin. */
export function wear(L: Leaf, s: Coat, R: Rand) {
  const { g } = L;
  switch (s.wear) {
    case 'crown': crown(L, R, -19); break;
    case 'monocle': monocle(g); break;
    case 'bowtie':
      for (const S of [-1, 1]) part(L, [[0, 23], [S * 13, 16.5], [S * 14.5, 23], [S * 13, 30]], '#c93654', null, cloth(R, 0.35));
      part(L, ell(0, 23, 3.4, 3.8), '#e2526c', null, cloth(R, 0.25));
      break;
    case 'bow': knot(L, R, 15, -20, 13, '#e88aa8', '#f4aec3'); break;
    case 'pearls':
      for (let i = 0; i < 11; i++) {
        const t = Math.PI * (0.06 + (0.88 * i) / 10);
        part(L, ell(Math.cos(t) * 20, 9 + Math.sin(t) * 17, 2.7, 2.7, 0, 14), '#fffaf0', null, cloth(R, 0.25));
      }
      break;
    case 'gem': collar(g, '#6a3f86', 3.4); break;
    case 'heart': {
      collar(g, '#2c1a22', 3);
      const y = 25;
      part(L, curve([[0, y + 8], [-8, y - 0.5], [-5, y - 5], [0, y - 2], [5, y - 5], [8, y - 0.5]]), '#e2324f', null, cloth(R));
      break;
    }
    case 'scarf':
      part(L, curve([[-19, 12], [-10, 20], [0, 22.5], [10, 20], [19, 12], [19, 19], [10, 27], [0, 29], [-10, 27], [-19, 19]]), '#e0a13c', (c) => {
        c.fillStyle = '#fff1cf';
        for (let i = -3; i <= 3; i++) c.fillRect(i * 5.4 - 0.8, 8, 1.6, 26);
      }, cloth(R, 0.35));
      part(L, [[8, 24], [16, 23], [20, 40], [11, 42]], '#e0a13c', (c) => {
        c.fillStyle = '#fff1cf';
        c.fillRect(6, 35, 18, 2);
      }, cloth(R, 0.35));
      break;
    case 'napkin':
      part(L, curve([[-15, 17], [0, 23], [15, 17], [17, 30], [0, 45], [-17, 30]]), '#fdf8ee', (c) => {
        c.fillStyle = '#d9425c';
        for (let i = -3; i <= 3; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2) c.fillRect(i * 6 - 3, 16 + j * 6, 6, 6);
      }, cloth(R, 0.4));
      break;
    case 'beret':
      part(L, curve([[-19, -13], [-22, -20], [-10, -29], [8, -30], [22, -22], [17, -14], [0, -17]]), '#a8323f', null, cloth(R, 0.5));
      part(L, ell(-9, -19, 3.4, 3.4), '#f0c648', null, cloth(R, 0.2));
      // a moustache of considerable bearing
      for (const S of [-1, 1]) part(L, furry(curve([[0, 10], [S * 9, 11], [S * 19, 5], [S * 17, 12], [S * 8, 17], [0, 13]]), 1.2, 2, R, 0.6), '#f6f2e8', null, { R, hair: 1, deep: 0.3 });
      break;
    case 'tophat':
      part(L, curve([[-22, -15], [-10, -19], [10, -19], [22, -15], [10, -12.5], [-10, -12.5]]), '#27242f', null, cloth(R, 0.3));
      part(L, [[-12, -16], [-13.5, -40], [13.5, -40], [12, -16], [0, -14]], '#2f2b39', (c) => {
        c.fillStyle = '#b0894a';
        c.fillRect(-20, -23, 40, 5);
      }, cloth(R, 0.6));
      break;
    case 'fez':
      part(L, [[-11, -16], [-8, -34], [8, -34], [11, -16], [0, -13.5]], '#3a5f9e', (c) => {
        c.fillStyle = '#f0c648';
        c.fillRect(-20, -20, 40, 2.6);
      }, cloth(R, 0.5));
      line(g, '#f0c648', 1.5, (c) => {
        c.moveTo(0, -34);
        c.quadraticCurveTo(11, -38, 14, -27);
      });
      part(L, curve([[12.6, -28], [15.6, -28], [17, -18], [11.4, -18]]), '#f0c648', null, cloth(R, 0.2));
      break;
    case 'mirror':
      line(g, '#3b5a78', 3.6, (c) => {
        c.moveTo(-21, -11);
        c.quadraticCurveTo(0, -19, 21, -11);
      });
      part(L, ell(0, -18, 7, 7), '#dfeaf2', (c) => {
        c.fillStyle = 'rgba(255,255,255,.9)';
        c.beginPath();
        c.ellipse(-2, -20, 3, 1.8, -0.5, 0, TAU);
        c.fill();
      }, cloth(R, 0.3));
      line(g, '#8aa2b4', 1.4, (c) => c.arc(0, -18, 7, 0, TAU));
      break;
    case 'beanie':
      part(L, curve([[-21, -12], [-17, -25], [0, -31], [17, -25], [21, -12], [0, -16]]), '#2c2937', (c) => {
        c.fillStyle = rgba('#5a5570', 0.8);
        for (let i = -4; i <= 4; i++) c.fillRect(i * 4.8 - 0.6, -40, 1.2, 40);
      }, cloth(R, 0.5));
      part(L, curve([[-22, -9], [0, -14], [22, -9], [22, -14.5], [0, -20], [-22, -14.5]]), '#3b3749', null, cloth(R, 0.25));
      break;
    case 'patch': {
      const strap: Poly = [[-22, -14], [4, -9], [24, 2]];
      line(g, '#1f1b28', 2.2, (c) => {
        c.moveTo(strap[0][0], strap[0][1]);
        c.quadraticCurveTo(strap[1][0], strap[1][1], strap[2][0], strap[2][1]);
      });
      g.fillStyle = '#1f1b28';
      g.fill(pathOf(curve([[3, -7], [18, -5], [17, 5], [10, 8.5], [3, 3]])));
      line(g, 'rgba(255,255,255,.22)', 1, (c) => c.arc(lerp(3, 18, 0.5), 1, 5, 3.6, 5));
      break;
    }
  }
}
