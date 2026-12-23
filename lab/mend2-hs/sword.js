await shot('start'); console.log(await box('.hs-threat'));
if (size === 'desk') { await hover('.hs-hero[data-who=you] .hs-threat', 1200); await shot('sword'); await page.mouse.move(850, 500); await wait(400); await hover('.hs-hero[data-who=you] .hs-health', 1200); await shot('hero') } else { await press('.hs-hero[data-who=you] .hs-threat'); await shot('sword'); await page.keyboard.press('Escape'); await wait(300); await click('.hs-hero[data-who=you] .hs-threat', 900); await shot('tapped') }
console.log(await box('.t-note, .t-inspect'))
