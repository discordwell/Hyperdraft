return (await S.go('w')).split('\n').map((l) => l.replace(/Bear Raid v Quick Money, Hard/, '').replace(/Rate today/, 'R').slice(0, 330)).join('\n');
