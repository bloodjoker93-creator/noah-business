/* Local planning and approval records only. No external calls or publishing. */
(function(root){
'use strict';
const legacyWeights={demand:25,intent:25,relevance:20,difference:15,season:10,results:5};
const weights=Object.freeze({velocity:25,intent:25,price:15,season:10,demand:15,difference:10});
const categories=Object.freeze(['家電・ガジェット','生活用品・収納','キッチン・調理','ファッション・美容雑貨','レジャー・アウトドア','ペット用品','食品・ギフト','庭・外構・DIY','その他（要確認）']);
const riskStates=['pending','review','clear','blocked'];
const defaultRisk=()=>({status:'pending',source:'',note:''});
function validRisk(r){return !!r&&riskStates.includes(r.status)&&string(r.source,400)&&publicUrl(r.source)&&string(r.note,1500)&&(r.status!=='clear'||!!(r.source&&r.note.trim()));}
const keys=Object.keys(weights);
const names=['ソーラーガーデンライト','宅配ボックス・機能門柱','置くだけ人工木ウッドデッキ','固まる土','小型物置','レーザー墨出し器','花壇ブロック','表札'];
const external=[86,83,82,82,75,75,72,63];
const channels=['article','threads'];
const statuses=['draft','review','revision','approved'];
const blankScores=()=>Object.fromEntries(keys.map(k=>[k,null]));
const fail=msg=>{throw Error(msg);};
const string=(v,max)=>typeof v==='string'&&v.length<=max;
const required=(v,max)=>string(v,max)&&v.trim().length>0;
const int=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max;
const idFormat=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(v);
const date=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
function publicUrl(v){if(v==='')return true;try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password&&!u.search&&!u.hash&&!!u.hostname;}catch{return false;}}
function score(values){
 if(!values||Object.keys(values).length!==keys.length||keys.some(k=>!Object.hasOwn(values,k)||!(values[k]===null||int(values[k],weights[k]))))fail('配点範囲外・不正な採点');
 const known=keys.filter(k=>values[k]!==null), subtotal=known.reduce((a,k)=>a+values[k],0), covered=known.reduce((a,k)=>a+weights[k],0);
 return {total:known.length===keys.length?subtotal:null,subtotal,covered,count:known.length};
}
function seed(){return {version:2,candidates:names.map((title,i)=>({id:'zeus-'+(i+1),title,origin:'ゼウス提供（総合点のみ・未独立検証）',externalScore:external[i],reportedPublished:i===0,category:'庭・外構・DIY',risk:defaultRisk(),sourceUrl:'',checkedAt:'2026-12-30',evidence:'',scores:blankScores()})),queue:[]};}
function validCandidateBase(c,weightsToUse){
 if(!c||!idFormat(c.id)||!required(c.title,120)||!required(c.origin,120)||!(c.externalScore===null||int(c.externalScore,100))||typeof c.reportedPublished!=='boolean'||!string(c.sourceUrl,400)||!publicUrl(c.sourceUrl)||!date(c.checkedAt)||!string(c.evidence,1500))return false;
 const ks=Object.keys(weightsToUse);return !!c.scores&&Object.keys(c.scores).length===ks.length&&ks.every(k=>Object.hasOwn(c.scores,k)&&(c.scores[k]===null||int(c.scores[k],weightsToUse[k])))&&(ks.every(k=>c.scores[k]===null)||!!(c.sourceUrl&&c.evidence.trim()));
}
function validCandidate(c){return validCandidateBase(c,weights)&&categories.includes(c.category)&&validRisk(c.risk)&&(c.legacy===undefined||validCandidateBase({...c,...c.legacy},legacyWeights));}
const canonical=s=>s.normalize('NFKC').trim().replace(/\s+/g,' ').toLocaleLowerCase('ja');
function validItem(q,candidates){
 if(!q||!idFormat(q.id)||!candidates.some(c=>c.id===q.candidateId)||!channels.includes(q.channel)||!statuses.includes(q.status)||!Number.isSafeInteger(q.revision)||q.revision<1||!string(q.body,16000))return false;
 if(q.status!=='draft'&&!q.body.trim())return false;
 if(q.status==='approved'){
  const a=q.approval;
  if(!a||a.revision!==q.revision||a.body!==q.body||!Number.isSafeInteger(a.at)||a.at<=0||a.at>8640000000000000||a.confirmed!==true||!disclosure(q.body))return false;
 }else if(q.approval!==null)return false;
 return !(q.channel==='article'&&candidates.find(c=>c.id===q.candidateId).reportedPublished);
}
function validShape(s,validator){
 return !!s&&Array.isArray(s.candidates)&&s.candidates.length<=300&&s.candidates.every(validator)&&new Set(s.candidates.map(c=>c.id)).size===s.candidates.length&&new Set(s.candidates.map(c=>canonical(c.title))).size===s.candidates.length&&Array.isArray(s.queue)&&s.queue.length<=600&&s.queue.every(q=>validItem(q,s.candidates))&&new Set(s.queue.map(q=>q.id)).size===s.queue.length&&new Set(s.queue.map(q=>q.candidateId+'|'+q.channel)).size===s.queue.length;
}
function validState(s){return s?.version===2&&validShape(s,validCandidate)&&s.queue.every(q=>q.status!=='approved'||s.candidates.find(c=>c.id===q.candidateId).risk.status==='clear');}
function migrate(s){
 if(validState(s))return s;
 if(s?.version!==1||!validShape(s,c=>validCandidateBase(c,legacyWeights)))fail('旧保存データが不正です');
 const next={version:2,candidates:s.candidates.map(c=>({...c,category:c.id.startsWith('zeus-')?'庭・外構・DIY':'その他（要確認）',risk:defaultRisk(),legacy:{scores:c.scores,sourceUrl:c.sourceUrl,checkedAt:c.checkedAt,evidence:c.evidence},scores:blankScores(),sourceUrl:'',evidence:''})),queue:s.queue.map(q=>q.status==='approved'?{...q,status:'review',legacyApproval:q.approval,approval:null}:q)};
 if(!validState(next))fail('移行結果が不正です');return next;
}
function updateRisk(s,id,risk,category){
 ensure(s);const c=s.candidates.find(x=>x.id===id);if(!c||!validRisk(risk)||!categories.includes(category))fail('リスク確認・カテゴリが不正です。確認済みには根拠URLとメモが必要です');
 const changed=JSON.stringify(risk)!==JSON.stringify(c.risk)||category!==c.category;
 return {...s,candidates:s.candidates.map(x=>x.id===id?{...x,risk,category}:x),queue:s.queue.map(q=>changed&&q.candidateId===id&&q.status==='approved'?{...q,status:'review',legacyApproval:q.approval,approval:null}:q)};
}
function ensure(s){if(!validState(s))fail('保存データが不正です。操作を停止しました。');}
function createCandidate(s,c){ensure(s);if(!validCandidate(c)||s.candidates.some(x=>x.id===c.id||canonical(x.title)===canonical(c.title)))fail('候補が重複、または入力が不正です');if(s.candidates.length>=300)fail('候補上限');return {...s,candidates:[...s.candidates,c]};}
function updateScores(s,id,patch){
 ensure(s);const c=s.candidates.find(x=>x.id===id);if(!c)fail('候補なし');
 const revised={...c,scores:patch.scores,evidence:patch.evidence,sourceUrl:patch.sourceUrl,checkedAt:patch.checkedAt};
 if(!validCandidate(revised))fail('採点には公開根拠URL・確認日・根拠メモが必要です');
 return {...s,candidates:s.candidates.map(x=>x.id===id?revised:x)};
}
function rank(s,mode='reference'){
 ensure(s);return s.candidates.map(c=>({...c,computed:score(c.scores)})).sort((a,b)=>{
 const value=x=>mode==='computed'?x.computed.total:x.externalScore;
 return (value(b)??-1)-(value(a)??-1)||a.title.localeCompare(b.title,'ja');
 });
}
function createDraft(s,{id,candidateId,channel}){
 ensure(s);const c=s.candidates.find(x=>x.id===candidateId);
 if(!c||!idFormat(id)||!channels.includes(channel)||s.queue.some(q=>q.id===id||q.candidateId===candidateId&&q.channel===channel))fail('対象・原稿が重複または不正');
 if(c.risk.status==='blocked')fail('規制・掲載条件の対象外候補は新規起票不可');
 if(channel==='article'&&c.reportedPublished)fail('公開済みと報告された記事の重複起票を禁止');
 const q={id,candidateId,channel,revision:1,body:'',status:'draft',approval:null};
 if(s.queue.length>=600)fail('原稿上限');return {...s,queue:[...s.queue,q]};
}
function changeItem(s,id,fn){ensure(s);const q=s.queue.find(x=>x.id===id);if(!q)fail('原稿なし');const result={...s,queue:s.queue.map(x=>x.id===id?fn(q):x)};ensure(result);return result;}
function editDraft(s,id,body){return changeItem(s,id,q=>{if(!string(body,16000))fail('原稿が長すぎます');if(body===q.body)return q;return {...q,body,revision:q.revision+1,status:'draft',approval:null};});}
function requestReview(s,id){return changeItem(s,id,q=>{if(!['draft','revision'].includes(q.status)||!q.body.trim())fail('原稿を保存してから確認待ちにしてください');return {...q,status:'review',approval:null};});}
function requestRevision(s,id){return changeItem(s,id,q=>{if(!['review','approved'].includes(q.status))fail('確認待ち・承認済みのみ差し戻し可');return {...q,status:'revision',approval:null};});}
function disclosure(body){return /^\s*【広告・PR】/.test(body);}
function approve(s,id,{confirmed,revision,body,at}){
 ensure(s);const item=s.queue.find(q=>q.id===id);if(!item||s.candidates.find(c=>c.id===item.candidateId)?.risk.status!=='clear')fail('規制・掲載条件未確認のため承認不可');
 return changeItem(s,id,q=>{if(q.status!=='review'||confirmed!==true||revision!==q.revision||body!==q.body||!disclosure(q.body)||!Number.isSafeInteger(at)||at<=0||at>8640000000000000)fail('確認条件不足・原稿変更・PR表記不足');return {...q,status:'approved',approval:{confirmed:true,revision:q.revision,body:q.body,at}};});
}
const api={weights,categories,defaultRisk,migrate,updateRisk,blankScores,score,seed,validState,rank,createCandidate,updateScores,createDraft,editDraft,requestReview,requestRevision,approve};
if(typeof module==='object'&&module.exports)module.exports=api;else root.noahPlanning=api;
})(globalThis);
