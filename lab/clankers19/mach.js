const out = []; for (const size of ['desk', 'phone']) { const p = await S.scene(size, 19031, 'mirth', 'bulwark'); out.push(p.wrong.splice(0).join('|')) } return out.join('\n')
