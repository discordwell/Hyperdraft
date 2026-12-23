const b = await board(); await drag(by(b, b.you.hand, 'Call Them Back'), FIELD, 2500); await shot('asked')
console.log('one', await box('.t-choice-one')); console.log('choice', await box('.t-choice')); console.log('undo', await box('.t-undo, .t-end, .hs-power .hs-cost'))
const c = (await box('.t-choice-one'))[1].split(' ').map(Number); await click([c[0] + c[2] / 2, c[1] + c[3] / 2], 1200); await shot('asked-one'); console.log(await last())
