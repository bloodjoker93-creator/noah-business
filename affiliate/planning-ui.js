(function(){
'use strict';
const api=globalThis.noahPlanning,$=id=>document.getElementById(id),storageKey='noah-affiliate-planning-v1';
const labels={velocity:'トレンド伸長速度',intent:'購買意欲',price:'公開価格の魅力',season:'季節性',demand:'需要規模',difference:'競合差別化'};
const riskNames={pending:'未確認',review:'要確認',clear:'確認済み（申告）',blocked:'対象外'};
const statusNames={draft:'下書き',review:'確認待ち',revision:'修正依頼',approved:'承認記録あり'};
const channelNames={article:'記事',threads:'Threads投稿'};
const el=(tag,value,cls)=>{const n=document.createElement(tag);if(value!==undefined)n.textContent=value;if(cls)n.className=cls;return n;};
const button=(title,action,secondary=false)=>{const n=el('button',title,secondary?'secondary':'');n.type='button';n.addEventListener('click',()=>attempt(action));return n;};
const id=()=>globalThis.crypto?.randomUUID?.()||'local-'+Date.now()+'-'+Math.random().toString(36).slice(2);
const today=()=>{const now=new Date();return new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);};
let state,raw,blocked=false;
function message(t){$('status').textContent=t;}
function stop(t){blocked=true;message(t);document.querySelectorAll('button,input,select,textarea').forEach(n=>n.disabled=true);}
function attempt(fn){if(blocked)return;try{fn();}catch(e){message(e.message);}}
function commit(next,info){
 if(blocked||!api.validState(next))throw Error('保存できないデータです');
 try{if(localStorage.getItem(storageKey)!==raw)throw Error('別画面で変更されました。再読み込みしてください。');const encoded=JSON.stringify(next);localStorage.setItem(storageKey,encoded);state=next;raw=encoded;}catch(e){stop('保存停止：'+e.message);return;}
 render();message(info);
}
function addQueue(c,channel){commit(api.createDraft(state,{id:id(),candidateId:c.id,channel}),channelNames[channel]+'を下書きキューへ追加しました。');}
function renderCandidates(){
 const list=$('candidates');list.replaceChildren();
 for(const c of api.rank(state,$('ranking').value).filter(c=>!$('categoryFilter').value||c.category===$('categoryFilter').value)){
  const node=el('div',undefined,'candidate'),desc=el('div'),name=el('div',c.title,'title'),tags=el('div',undefined,'tags');
  tags.append(el('span',c.category,'tag'),el('span','規制：'+riskNames[c.risk.status],'tag'));
  if(c.reportedPublished)tags.append(el('span','記事公開済み（報告）','tag gold'));
  tags.append(el('span',c.externalScore===null?'参考点なし':'旧提供参考 '+c.externalScore+'点','tag'));
  tags.append(el('span',c.computed.total===null?'採点 '+c.computed.count+'/6':'採点済み','tag'));
  desc.append(name,tags,el('small',c.origin+' · '+c.checkedAt));
  if(c.legacy){const d=el('details');d.append(el('summary','旧配点・根拠（参考保管）'),el('p',Object.entries(c.legacy.scores).map(([k,v])=>k+': '+(v===null?'未評価':v)).join(' / ')),el('p',c.legacy.sourceUrl+' '+c.legacy.checkedAt+' '+c.legacy.evidence));desc.append(d);}
  const value=el('div',c.computed.total===null?'—':String(c.computed.total),'num');value.append(el('small','計算点 /100'));
  const acts=el('div',undefined,'actions');
  acts.append(button('採点する',()=>{$('candidateSelect').value=c.id;loadScore();$('scoreSection').scrollIntoView({block:'start'});},true));
  for(const channel of ['article','threads']){const b=button(channelNames[channel]+' 下書き',()=>addQueue(c,channel),true);b.disabled=c.risk.status==='blocked'||(channel==='article'&&c.reportedPublished)||state.queue.some(q=>q.candidateId===c.id&&q.channel===channel);acts.append(b);}
  node.append(desc,value,acts);list.append(node);
 }
}
function loadScore(){
 const c=state.candidates.find(x=>x.id===$('candidateSelect').value);if(!c)return;
 for(const k of Object.keys(api.weights))$('score-'+k).value=c.scores[k]===null?'':String(c.scores[k]);
 $('source').value=c.sourceUrl;$('checked').value=c.checkedAt;$('evidence').value=c.evidence;
 $('reviewCategory').value=c.category;$('riskStatus').value=c.risk.status;$('riskSource').value=c.risk.source;$('riskNote').value=c.risk.note;
}
function renderSelect(){
 const list=$('candidateSelect'),old=list.value;list.replaceChildren();
 for(const c of state.candidates){const o=el('option',c.title);o.value=c.id;list.append(o);}
 if(state.candidates.some(c=>c.id===old))list.value=old;loadScore();
}
function renderQueue(){
 const list=$('queue');list.replaceChildren();
 if(!state.queue.length)list.append(el('p','まだ原稿がありません。候補から記事・Threadsの下書きを追加できます。','sub'));
 for(const q of state.queue){
  const c=state.candidates.find(x=>x.id===q.candidateId),node=el('article',undefined,'draft');
  node.append(el('div',c.title+'｜'+channelNames[q.channel],'title'),el('span',statusNames[q.status]+' · 第'+q.revision+'版','tag gold'));
  const label=el('label','原稿（広告コード・秘密情報は貼らない）'),body=el('textarea');body.value=q.body;body.maxLength=16000;body.placeholder='【広告・PR】\n原稿本文を入力';label.append(body);node.append(label);
  const acts=el('div',undefined,'actions');
  acts.append(button('原稿を保存',()=>commit(api.editDraft(state,q.id,body.value),'原稿を保存しました。編集後の承認は無効です。'),true));
  const review=button('確認待ちにする',()=>{if(body.value!==q.body)throw Error('変更した原稿を先に保存してください');commit(api.requestReview(state,q.id),'確認待ちにしました。');});review.disabled=!['draft','revision'].includes(q.status)||!q.body.trim();
  const revise=button('修正依頼',()=>{if(body.value!==q.body)throw Error('先に原稿を保存してください');commit(api.requestRevision(state,q.id),'修正依頼にしました。');},true);revise.disabled=!['review','approved'].includes(q.status);acts.append(review,revise);
  if(q.status==='review'){
   if(c.risk.status!=='clear')node.append(el('p','規制・掲載条件の確認が完了するまで承認できません。','sub'));
   const checkLabel=el('label',undefined,'check'),check=el('input');check.type='checkbox';
   checkLabel.append(check,el('span','ヒロキ本人がこの版を確認・必要に応じて編集し、事実・広告条件・登録媒体・PR表記・リンク・提出要否を確認したと申告します。'));
   node.append(checkLabel);
   const approve=button('この版の承認を記録',()=>{if(body.value!==q.body)throw Error('原稿が変更されています。保存し再確認してください');commit(api.approve(state,q.id,{confirmed:check.checked,revision:q.revision,body:q.body,at:Date.now()}),'本人申告の承認記録を保存しました。公開は行っていません。');});
   approve.disabled=true;const sync=()=>{approve.disabled=!check.checked||body.value!==q.body||c.risk.status!=='clear';};check.addEventListener('change',sync);body.addEventListener('input',()=>{check.checked=false;sync();});acts.append(approve);
  }
  if(q.status==='approved')node.append(el('small','本人申告の承認日時：'+new Date(q.approval.at).toLocaleString('ja-JP')+'。公開・提出状態は未確認。'));
  node.append(acts);list.append(node);
 }
}
function render(){
 $('count').textContent=String(state.candidates.length);$('scored').textContent=String(state.candidates.filter(c=>api.score(c.scores).total!==null).length);$('waiting').textContent=String(state.queue.filter(q=>q.status==='review').length);renderCandidates();renderSelect();renderQueue();
}
try{
 raw=localStorage.getItem(storageKey);state=raw===null?api.seed():api.migrate(JSON.parse(raw));
 if(!api.validState(state))throw Error('保存データの形式が不正');
 for(const [k,max] of Object.entries(api.weights)){const label=el('label',labels[k]+' / '+max+'点'),input=el('input');input.id='score-'+k;input.type='number';input.min='0';input.max=String(max);input.step='1';input.placeholder='未評価';label.append(input);$('scoreFields').append(label);}
 for(const category of api.categories){for(const field of ['category','reviewCategory','categoryFilter']){const o=el('option',category);o.value=category;$(field).append(o);}}
 $('categoryFilter').addEventListener('change',renderCandidates);
 $('date').value=today();$('ranking').addEventListener('change',renderCandidates);$('candidateSelect').addEventListener('change',loadScore);
 $('add').addEventListener('submit',e=>{e.preventDefault();attempt(()=>{const c={id:id(),title:$('title').value.trim(),origin:$('origin').value.trim(),externalScore:null,reportedPublished:false,category:$('category').value,risk:api.defaultRisk(),sourceUrl:'',checkedAt:$('date').value,evidence:'',scores:api.blankScores()};commit(api.createCandidate(state,c),'新しい候補を登録しました。');if(!blocked){$('title').value='';$('origin').value='';}});});
 $('scoreForm').addEventListener('submit',e=>{e.preventDefault();attempt(()=>{const values=Object.fromEntries(Object.keys(api.weights).map(k=>{const v=$('score-'+k).value;return [k,v===''?null:Number(v)];}));commit(api.updateScores(state,$('candidateSelect').value,{scores:values,sourceUrl:$('source').value.trim(),checkedAt:$('checked').value,evidence:$('evidence').value.trim()}),'採点を保存しました。');});});
 $('riskForm').addEventListener('submit',e=>{e.preventDefault();attempt(()=>commit(api.updateRisk(state,$('candidateSelect').value,{status:$('riskStatus').value,source:$('riskSource').value.trim(),note:$('riskNote').value.trim()},$('reviewCategory').value),'カテゴリ・規制確認を保存しました。変更時は再承認が必要です。'));});
 window.addEventListener('storage',e=>{if(e.key===storageKey||e.key===null)stop('別画面で保存内容が変更されました。再読み込みしてください。');});render();
}catch(e){stop('管理画面を読み込めません：'+e.message);}
})();
