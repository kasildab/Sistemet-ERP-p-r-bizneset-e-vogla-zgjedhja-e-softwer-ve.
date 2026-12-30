import {readFileSync,writeFileSync} from 'node:fs';
const read = name => readFileSync(new URL(name,import.meta.url),'utf8');
const html = read('src/demo.html').replace('/* PURCHASE_LOGIC */',()=>read('src/purchase.mjs').replace(/^export function /gm,'function '));
writeFileSync(new URL('demo.html',import.meta.url),html);
