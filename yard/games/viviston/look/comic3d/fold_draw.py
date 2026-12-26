# Ink, hatching and paper over the plain frames, then the loop. python3 fold_draw.py out/fold N
import sys, os, subprocess; import numpy as np; from PIL import Image; from scipy import ndimage as nd; from multiprocessing import Pool
D, N = sys.argv[1], int(sys.argv[2]); os.makedirs(D+'/d', exist_ok=True)
rng = np.random.default_rng(3); paper = None
def ground(h, w):
    p = np.asarray(Image.open('bodies/b-opening.png').convert('RGB').crop((0, 780, 1672, 935)).resize((w, 155*w//1672), Image.LANCZOS)).astype(float); t = np.concatenate([p, p[::-1], p, p[::-1], p, p[::-1], p, p[::-1]])[:h]; m = nd.gaussian_filter(t, (60, 60, 0)); return np.clip(np.array([250, 233, 208])+(t-m)*.9, 0, 255)
def one(n):
    f = np.asarray(Image.open(f'{D}/f{n:02d}.png').convert('RGBA')).astype(float); s = np.asarray(Image.open(f'{D}/s{n:02d}.png').convert('RGBA')).astype(float); h, w = f.shape[:2]; a = f[..., 3:]/255; G = ground(h, w); y, x = np.mgrid[0:h, 0:w].astype(float)
    lf, ls = f[..., :3].mean(2), s[..., :3].mean(2); L = nd.gaussian_filter(ls/np.maximum(lf, 30), 2.0); on = a[..., 0] > .5; q = np.percentile(L[on], [4, 60]); dark = np.clip((q[1]-L)/(q[1]-q[0]), 0, 1.2)*on
    wob = nd.gaussian_filter(np.random.default_rng(5).normal(size=(h, w)), 9)*42; u = (x*.50+y*.87+wob*.55)/8.6; tri = np.abs((u % 1)-.5)*2; v = (x*.87-y*.50+wob)/60; br = (np.sin(v*6.28+np.floor(u)*2.4) > -.82)
    hatch = np.clip((dark-.42)*1.15, 0, .50)*2; ink = np.clip((hatch-(1-tri)*1.0-.0)*4+.0, 0, 1) if False else np.clip((tri-(1-hatch*.62))*7, 0, 1)*br*(dark > .42)
    ink = nd.gaussian_filter(ink, .6)
    wash = 1-.14*np.clip((dark-.35)*3, 0, 1); mott = 1+nd.gaussian_filter(np.random.default_rng(9).normal(size=(h, w)), 14)*.55; C = f[..., :3]*(wash*mott)[..., None]; C = C*(.55+.45*G/np.array([250, 233, 208]))
    line = (lf < 82) & on; edge = nd.binary_dilation(on, iterations=3) & ~nd.binary_erosion(on, iterations=1); g = np.abs(nd.sobel(nd.gaussian_filter(lf, 1), 0))+np.abs(nd.sobel(nd.gaussian_filter(lf, 1), 1))
    K = np.maximum.reduce([nd.gaussian_filter(line.astype(float), .7), nd.gaussian_filter(edge.astype(float), .8)*1.0, ink*.82, np.clip((g-70)/160, 0, 1)*.0]); K = np.clip(K, 0, 1)[..., None]
    A = np.clip(a, 0, 1); out = G*(1-A)+C*A; out = out*(1-K)+np.array([38, 34, 42])*K; Image.fromarray(out.clip(0, 255).astype('uint8')).resize((w//2, h//2), Image.LANCZOS).save(f'{D}/d/{n:02d}.png'); return n
if __name__ == '__main__':
    with Pool(4) as p: list(p.imap_unordered(one, range(N)))
    if N > 10:
        seq = [0]*9+list(range(N))+[N-1]*11+list(range(N-2, 0, -1)); fps = len(seq)/4.0*.92; os.makedirs(D+'/seq', exist_ok=True)
        for i, k in enumerate(seq): os.system(f'ln -sf ../d/{k:02d}.png {D}/seq/{i:03d}.png')
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', f'{fps:.2f}', '-i', f'{D}/seq/%03d.png', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '17', '-preset', 'slow', '-movflags', '+faststart', sys.argv[3] if len(sys.argv) > 3 else 'out/fold.mp4']); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', f'{fps:.2f}', '-i', f'{D}/seq/%03d.png', '-c:v', 'libwebp_anim', 'out/x.webp']) if 0 else None; print(len(seq), 'frames', round(fps, 1), 'a second')
