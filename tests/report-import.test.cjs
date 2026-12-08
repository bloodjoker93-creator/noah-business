// Run: node --test tests/report-import.test.cjs
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const source=html.slice(html.indexOf('function validReport('),html.indexOf('async function restore('));
function setup({accept=true,fail=false}={}){
 const initial={reports:[{date:'2026-12-01',text:'original'}],products:[{id:1}],sales:[],tasks:[{id:2}]};
 let stored=JSON.stringify(initial),writes=0;
 const ctx=vm.createContext({d:initial,key:'test',page:'reports',show(){},alert(){},confirm:()=>accept,localStorage:{setItem(k,v){writes++;if(fail)throw Error('quota');stored=v;}}});
 vm.runInContext(source,ctx);
 return {ctx,initial,stored:()=>stored,writes:()=>writes,run:reports=>ctx.importReports(JSON.stringify({reports}))};
}
const fresh={date:'2026-12-02',text:'new'};
test('saved: preserves other data and rejects overwrite',()=>{const x=setup();const r=x.run([fresh,fresh,{date:'2026-12-01',text:'conflict'}]);assert.equal(r.status,'saved');assert.equal(r.added,1);assert.equal(r.duplicates,1);assert.equal(r.conflicts,1);assert.deepEqual(JSON.parse(x.stored()),{...x.initial,reports:[...x.initial.reports,fresh]});});
test('unchanged: no write for duplicate or conflict',()=>{const x=setup();assert.equal(x.run(x.initial.reports).status,'unchanged');assert.equal(x.writes(),0);});
test('cancelled: no write',()=>{const x=setup({accept:false});assert.equal(x.run([fresh]).status,'cancelled');assert.equal(x.writes(),0);assert.equal(x.ctx.d,x.initial);});
test('save_failed: retains memory and storage',()=>{const x=setup({fail:true});assert.equal(x.run([fresh]).status,'save_failed');assert.equal(x.ctx.d,x.initial);assert.equal(x.stored(),JSON.stringify(x.initial));});
test('invalid: malformed JSON and impossible date',()=>{const x=setup();assert.equal(x.ctx.importReports('{').status,'invalid');assert.equal(x.run([{date:'2026-02-30',text:'bad'}]).status,'invalid');assert.equal(x.writes(),0);});
