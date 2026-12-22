await S.shot('now'); return (await S.info()).slice(0, 900) + '\n' + JSON.stringify(await S.problems());
