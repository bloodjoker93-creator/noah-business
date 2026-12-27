// Conservative local review, not automatic authorization.
// Sources checked 2026-12-27: https://www.accesstrade.ne.jp/rule
// https://www.accesstrade.ne.jp/agreement
export function reviewAccesstrade(d) {
 if (!d || typeof d !== 'object') return ['入力が必要'];
 const errors=[];
 for(const [key,label] of [['mediaRegistered','媒体登録'],['partnershipApproved','媒体別提携承認'],['programRulesChecked','案件条件'],['officialMaterialUnchanged','公式素材維持'],['factsVerified','事実確認'],['humanApproved','本人確認']]) if(d[key]!==true) errors.push(label);
 if(!['web','public-social','newsletter'].includes(d.channel)) errors.push('掲載先対象外');
 if(d.channel==='public-social' && !['instagram','youtube','tiktok'].includes(d.platform)) errors.push('SNS対象外');
 if(d.channel==='newsletter' && d.recipientConsent!==true) errors.push('配信同意未確認');
 for(const [key,label] of [['linkExtracted','リンク抜き出し'],['spam','迷惑配信'],['fakeConversion','虚偽成果'],['prohibitedSelfReferral','禁止自己成果'],['prohibitedKeywords','禁止キーワード']]) if(d[key]!==false) errors.push(label);
 return errors;
}
