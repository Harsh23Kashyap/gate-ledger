import fs from 'node:fs';
import assert from 'node:assert/strict';
import {world,threshold,parseCsv} from './site/math.mjs';
const data=JSON.parse(fs.readFileSync('site/index.json'));
const cache=new Map();let checked=0;
for(const r of data.results.rows) {
 if(!cache.has(r.seed))cache.set(r.seed,JSON.parse(fs.readFileSync(`site/inputs/${r.seed}.json`)));
 for(const policy of Object.keys(r.policies)) {
  const w=world(cache.get(r.seed),r.rho,r.shift,policy),p=r.policies[policy];
  assert.ok(Math.abs(w.cutoff-p.threshold)<1e-12,r.id+'/'+policy);
  for(const [key,value] of Object.entries(w.counts))assert.equal(value,p[key],r.id+'/'+policy+'/'+key);
  checked++;
 }
}
assert.equal(threshold([], .05),null);
assert.equal(threshold([1,2,3], .05),null);
assert.equal(threshold(Array.from({length:19},(_,i)=>i), .05),18);
assert.equal(parseCsv('score,gate\n1,0\n2,1').length,2);
for(const text of ['score,gate\nNaN,1','score,gate\n1,2','score,gate\n,1','score,gate\n1,1,2','wrong,gate\n1,1'])assert.throws(()=>parseCsv(text));
console.log(`All ${checked} policy thresholds/count masks match Python; CSV and finite-sample edge cases pass.`);
