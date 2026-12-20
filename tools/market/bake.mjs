// node tools/market/bake.mjs   work out the thousand clones once and store them in js/market.json (run after pack.py)
import { readFileSync, writeFileSync } from 'node:fs';
import { openMarket, EXAMS } from '../../js/core.js';
const file = new URL('../../js/market.json', import.meta.url), data = JSON.parse(readFileSync(file, 'utf8')); delete data.crowd;
const M = openMarket(data), r = a => a.map(v => Math.round(v * 1000) / 1000), crowd = {};
for (const [a, b] of Object.values(EXAMS)) { const c = M.crowd(a, b); crowd[a + '-' + b] = { order: c.order, ends: r(c.ends), low: r(c.low), mid: r(c.mid), high: r(c.high), years: c.years.map(r) }; }
writeFileSync(file, JSON.stringify({ ...data, crowd })); console.log('baked');
