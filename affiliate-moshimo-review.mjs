// もしも: 2026-05-18 media terms Art.30; conservative local checks.
export function reviewMoshimo(d) {
 const errors=[];
 if (!d || typeof d !== 'object') return ['入力が必要'];
 for (const [key,label] of [['mediaRegistered','媒体登録'],['partnershipApproved','掲載媒体の提携承認'],['officialMaterialUnchanged','広告素材・リンクの維持'],['programRulesChecked','個別案件条件'],['factsVerified','事実確認'],['humanApproved','本人確認']]) if(d[key]!==true) errors.push(label);
 if (!['web','public-social'].includes(d.channel)) errors.push('掲載媒体対象外');
 if (d.incentive !== false || d.fakeConversion !== false) errors.push('不正成果・誘導の確認');
 if (d.paidPromotion !== false) errors.push('有料広告は個別審査へ');
 return errors;
}
