import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {witness} from '../skills/witness-plural-branches/scripts/witness.mjs';
const file = name => new URL('../skills/witness-plural-branches/examples/'+name+'.json',import.meta.url);
const sample = name => JSON.parse(readFileSync(file(name),'utf8'));
const by = report => Object.fromEntries(report.branches.map(b=>[b.selector,b.sample]));
test('exact selectors use the original value before applying the offset',()=>{
 const rows=by(witness(sample('invitation-offset')));
 assert.deepEqual(Object.values(rows).map(r=>r.input),[0,1,2,3]);
 assert.equal(rows.one.adjusted,1);assert.equal(rows['=1'].via,'exact');
});
test('ordinal overrides shadow one count and preserve the next eligible witness',()=>{
 const rows=by(witness(sample('ordinal-street')));assert.equal(rows.one.input,21);assert.equal(rows.few.input,3);
});
test('a decimal reaches Russian other and zero has no witness in this domain',()=>{
 const data=sample('russian-decimals');const report=witness(data);
 assert.equal(by(report).other.input,1.5);assert.equal(by(report).zero,null);
 assert.equal(report.candidatesChecked,28);delete data.domain.decimals;assert.equal(by(witness(data)).other,null);
});
test('unlisted locale category falls back to other',()=>{
 const report=witness({locale:'en',selectors:['other'],domain:{min:1,max:1}});
 assert.deepEqual(by(report).other,{input:1,adjusted:1,category:'one',via:'fallback'});
});
test('validates bounds, selectors and ambiguous exact duplicates',()=>{
 for(const value of [{selectors:['one']},{selectors:['other','=1','=1.0']},{offset:-1},{domain:{min:0,max:100000}},{domain:{min:1,max:1,decimals:[1.0000001]}}]) assert.throws(()=>witness({...sample('invitation-offset'),...value}));
});
test('CLI works from an unrelated directory with explicit paths',()=>{
 const script=fileURLToPath(new URL('../skills/witness-plural-branches/scripts/witness.mjs',import.meta.url));
 const run=spawnSync(process.execPath,[script,fileURLToPath(file('invitation-offset'))],{cwd:process.env.TEMP??'/',encoding:'utf8'});assert.equal(run.status,0);assert.equal(JSON.parse(run.stdout).branches.length,4);
});
