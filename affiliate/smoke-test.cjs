'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(__dirname+'/index.html','utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
new vm.Script(script);
const nodes=new Map();
const ctx=vm.createContext({URL,document:{getElementById(id){if(!nodes.has(id))nodes.set(id,{value:'',replaceChildren(){}});return nodes.get(id)}},localStorage:{getItem(){return null}}});
vm.runInContext(script,ctx);
vm.runInContext('runLinkChecks()',ctx);
assert.equal(nodes.get('testResult').textContent,'URL判定 10件成功');
assert.equal(vm.runInContext('expected({reward:1000,rate:80})',ctx),800);
assert.equal(vm.runInContext("validDate('2026-02-30')",ctx),false);
assert.equal(vm.runInContext('validRows([])',ctx),true);
console.log('URL 10 cases, expected reward, date, empty backup: PASS');

assert.deepEqual(Array.from(vm.runInContext('readinessChecks()',ctx)),[]);
assert.deepEqual(Array.from(vm.runInContext('metricChecks()',ctx)),[]);
assert.equal(vm.runInContext("addDisclosure('本文')",ctx),'【広告・PR】\n本文');
assert.equal(vm.runInContext("addDisclosure('【広告・PR】\\n本文')",ctx),'【広告・PR】\n本文');
assert.equal(vm.runInContext("inspectEdited('【広告・PR】\\n要確認').length",ctx),1);
console.log('Readiness, metrics and editorial regression checks: PASS');

// CI entry point: also run the six-network review-router regression tests.
const {execFileSync}=require('node:child_process');
execFileSync(process.execPath,['--test',__dirname+'/../affiliate-review-router.test.mjs'],{stdio:'inherit'});
console.log('Affiliate review router regression tests: PASS');

// Candidate scoring and editorial approval regression tests.
execFileSync(process.execPath,["--test",__dirname+"/planning.test.cjs"],{stdio:"inherit"});
