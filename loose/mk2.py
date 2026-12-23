import os
h=os.path.expanduser
s=open(h('~/lab/draft2/go.mjs')).read()
i=s.index('const S = (mine'); j=s.index('const s = SCENES[scene]')
sc=s[i:j]
open(h('~/lab/m6/sc.mjs'),'w').write("// draft scenes (from draft2/go.mjs) and Magic ones: `d` lays a draft match, `lay` one of Magic\nconst N = (n, c) => Array(n).fill(c), D = ['golgari_midrange_netdeck', 'mono_red_netdeck'];\n"+sc+"export { SCENES, N, D };\n")
