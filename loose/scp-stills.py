p='~/scp-lab/look/acts.mjs'
s=open(p).read()
a=s.index("for (const at of [300, 620])"); b=s.index("await page.goto(`${base}/draft`); break",a)
s=s[:a]+"""const gives = /Helix/.test(name) ? 430 : /Venn|Kane/.test(name) ? 510 : 600
      for (const at of [gives - 40, gives + 40, gives + 110, gives + 180, gives + 300, gives + 520]) {
        await page.evaluate((t) => { for (const a of document.querySelector('.scp-scene')?.getAnimations({ subtree: true }) ?? []) { a.pause(); a.currentTime = t } }, at); await shot(`${tag}-${slug}-${String(at).padStart(4, '0')}`); out.push(`${tag}-${slug}-${at} ${hit.label}`)
      }
      """+s[b:]
open('~/scp-lab/look/stills.mjs','w').write(s)
