
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = file => fs.readFileSync(path.join(__dirname, file), 'utf8').replace(/^\uFEFF/, '');
const script = '(() => {\n"use strict";\n' + ['models.js', 'content.js', 'ui.js'].map(read).join('\n') + '\n})();';
new vm.Script(script, { filename: 'MI_Learning_Hub.html' });
if (/<\/(script|style)/i.test(script)) throw new Error('Închidere HTML neprevăzută în script.');
const html = read('layout.html').replace('@@CSS@@', () => read('style.css')).replace('@@SCRIPT@@', () => script);
fs.writeFileSync(path.join(__dirname, 'MI_Learning_Hub.html'), html);

