for (const g of ['hearthstone', 'cats', 'pokemon', 'draft']) { await D.page.goto(B + '/draft/' + g); await wait(3500); await D.shot('level-' + g); await P.page.goto(B + '/draft/' + g); await wait(2500); await P.shot('level-phone-' + g) }
return [await D.problems()]
