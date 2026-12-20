// Independent A8 publication gate; never sends requests or modifies ad material.
export function checkA8(x = {}) {
 const errors = [];
 const require = (ok, message) => { if (!ok) errors.push(message); };
 require(x.registeredMedia === true, '媒体登録が必要');
 require(x.approvedProgram === true, '提携承認が必要');
 require(x.programRulesChecked === true, '案件別条件の確認が必要');
 require(x.humanReviewed === true, '本人による原稿確認が必要');
 require(x.adDisclosure === true, '広告表記が必要');
 require(x.originalCreative === true, '広告素材の原本確認が必要');
 require(x.publicMedia === true, '公開媒体のみ対応');
 require(x.channel === 'web' ? x.linkType === 'web-code' : ['Instagram','YouTube','TikTok','X','Threads','Pinterest','note'].includes(x.channel) && x.linkType === 'sns-link', '媒体と広告素材の種類が不一致');
 return { readyForManualPublication: errors.length === 0, errors, postPublicationAction: '広告掲載URLをA8.netへ提出', automaticPublication: false };
}
export function selfTest() {
 const base = {registeredMedia:true,approvedProgram:true,programRulesChecked:true,humanReviewed:true,adDisclosure:true,originalCreative:true,publicMedia:true,channel:'web',linkType:'web-code'};
 const cases = [[base,true],[{...base,channel:'X',linkType:'sns-link'},true],[{...base,channel:'X'},false],[{...base,humanReviewed:false},false],[{...base,registeredMedia:false},false],[{...base,publicMedia:false},false],[{},false]];
 return cases.map(([input,expected])=>({expected,passed:checkA8(input).readyForManualPublication===expected}));
}
