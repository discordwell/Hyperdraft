# Talok's fleet from its paintings into the game. python3 cut_last.py WORK ART name ...
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); W_, A_, *N_ = sys.argv[1:]; sys.argv = [sys.argv[0], W_, A_]; from cut_act1 import *
def infernal():
    f = Fit(load(f'{WORK}/cut/infernal.png'), 1400); save(f.whole(load(f'{WORK}/cut/infernal.png')), 'infernal-ink-page', ART); hull = f.whole(load(f'{WORK}/cut/infernal-hull.png')); save(hull, 'infernal-ink', ART); b, at = f.close(load(f'{WORK}/cut/infernal-blade.png')); save(b, 'infernal-ink-blade', ART); print('   blade lies', at, 'hinge', f.at(185, 418), 'tip', f.at(1245, 378), 'bow', f.at(62, 465)); fires(f, 'infernal_a'); halves(hull, 'infernal-ink', 760)
def looter():
    f = Fit(load(f'{WORK}/cut/looter.png')); save(f.whole(load(f'{WORK}/cut/looter.png')), 'looter-ink-page', ART); hull = load(f'{WORK}/cut/looter-hull.png'); save(f.whole(hull), 'looter-ink', ART); m = load(f'{WORK}/clay/looter_near-near.png').getchannel('A').filter(ImageFilter.MaxFilter(3)); a = np.asarray(hull).copy(); a[..., 3] = np.minimum(a[..., 3], np.asarray(m)); save(f.whole(Image.fromarray(a, 'RGBA')), 'looter-ink-near', ART)
    up, at = f.close(load(f'{WORK}/cut/looter-upper.png')); save(up, 'looter-ink-jaw', ART); print('   jaw lies', at, 'hinge', f.at(1058, 500), 'bow', f.at(48, 480), 'hold', f.at(640, 590)); fires(f, 'looter_b'); halves(f.whole(load(f'{WORK}/cut/looter-hull.png')), 'looter-ink', 640)
def maul():
    im = load(f'{WORK}/cut/maul-sheet.png'); f = Fit(im); w = f.whole(im); save(w, 'maul-ink', ART); fires(Fit(load(f'{WORK}/clay/maul_a.png')), 'maul_a', w.height); halves(w, 'maul-ink', 660)
if __name__ == '__main__':
    for n in N_: globals()[n]()
