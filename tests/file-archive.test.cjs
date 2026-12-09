const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const source=html.slice(html.indexOf('async function importFileArchive('),html.indexOf('let fileDb;'));
function entry(overrides={}) {return {id:'f1',productId:1,name:'test.txt',created:'2026-12-10T00:00:00Z',type:'text/plain',size:3,data:'data:text/plain;base64,YWJj',...overrides}}
async function run(files,{existing=[],accept=true,abort=false}={}){
 const messages=[], stored=new Map(existing.map(x=>[x.id,x])), pending=new Map(stored);let opened=0;
 const context={Blob,Uint8Array,atob,d:{products:[{id:1}]},alert:x=>messages.push(x),confirm:()=>accept,openFileDb:async()=>{opened++;return {transaction(){const tx={objectStore(){return {getKey(id){const req={};queueMicrotask(()=>{req.result=pending.has(id)?id:undefined;req.onsuccess()});return req},add(row){const req={};pending.set(row.id,row);queueMicrotask(()=>req.onsuccess());return req}}}};setImmediate(()=>{if(abort){tx.error=Error('simulated abort');tx.onabort()}else{for(const [k,v] of pending)stored.set(k,v);tx.oncomplete()}});return tx}}}};
 vm.createContext(context);vm.runInContext(source,context);
 const input={files:[new Blob([JSON.stringify({format:'noah-product-files',version:1,files})])],value:'x',disabled:false};
 await context.importFileArchive(input);assert.equal(input.disabled,false);return {messages,stored,opened};
}
test('valid archive restores bytes',async()=>{const r=await run([entry()]);assert.equal(await r.stored.get('f1').blob.text(),'abc');assert.match(r.messages[0],/復元完了/)});
test('existing ID is not overwritten',async()=>{const old={id:'f1',name:'original'};const r=await run([entry()],{existing:[old]});assert.equal(r.stored.get('f1'),old);assert.match(r.messages[0],/スキップ：1/)});
for(const [name,files] of [['duplicate IDs',[entry(),entry()]],['invalid bytes',[entry({data:'data:text/plain;base64,YQ=='})]],['unknown product',[entry({productId:99})]],['oversize',[entry({size:51*1024*1024})]]])test(name,async()=>{const r=await run(files);assert.equal(r.opened,0);assert.match(r.messages[0],/復元失敗/)});
test('cancel does not open database',async()=>{assert.equal((await run([entry()],{accept:false})).opened,0)});
test('transaction abort retains existing records',async()=>{const r=await run([entry()],{existing:[{id:'old'}],abort:true});assert.deepEqual([...r.stored.keys()],['old']);assert.match(r.messages[0],/復元失敗/)});
