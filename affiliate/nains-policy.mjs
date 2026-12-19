// Official sources checked 2026-12-20:
// https://www.valuecommerce.ne.jp/policy/as/ad_rule.html
// https://www.valuecommerce.ne.jp/feature/webservice.html
export const provider = {id:'valuecommerce',name:'NAINS AFFILIATE（旧バリューコマース）',checked:'2026-12-20'};
export function checkPlacement(input = {}) {
 const errors=[];
 if(!input.registeredMediaId || input.registeredMediaId !== input.destinationMediaId) errors.push('登録媒体不一致');
 if(input.partnershipApproved !== true) errors.push('提携未承認');
 if(!input.originalCode || input.originalCode !== input.publishCode) errors.push('広告コード不一致');
 if(input.disclosureConfirmed !== true) errors.push('広告表記未確認');
 if(input.destinationType === 'sns' && input.snsApproved !== true) errors.push('SNS未承認');
 if(!['site','sns'].includes(input.destinationType)) errors.push('媒体未確認');
 if(input.manualReview !== true) errors.push('公開承認待ち');
 return {allowed:errors.length===0,errors};
}
export function selfTest(){
 const good={registeredMediaId:'a',destinationMediaId:'a',partnershipApproved:true,originalCode:'code',publishCode:'code',disclosureConfirmed:true,destinationType:'site',manualReview:true};
 const cases=[[good,true],[{...good,destinationMediaId:'b'},false],[{...good,publishCode:'changed'},false],[{...good,destinationType:'sns'},false],[{...good,destinationType:'sns',snsApproved:true},true],[{},false],[{...good,manualReview:false},false]];
 return cases.map(([input,expected])=>checkPlacement(input).allowed===expected);
}
