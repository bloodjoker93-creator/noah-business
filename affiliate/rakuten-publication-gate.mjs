// Rakuten publication gate. Conservative policy, not automatic approval.
// Sources: https://affiliate.rakuten.co.jp/guideline/rule/
// https://affiliate.faq.rakuten.net/detail/000032130 (2026-04-22)
const sns = new Set(['instagram','x','youtube','rakutenroom','tiktok','pinterest','lemon8','facebook','threads','moflog']);
export function checkRakuten(p = {}) {
 const failures = [];
 if(p.channel !== 'web' && !sns.has(p.channel)) failures.push('掲載媒体対象外');
 if(p.channel === 'web' && p.https !== true) failures.push('HTTPS未確認');
 for(const [key,label] of Object.entries({registered:'媒体登録',public:'一般公開',owned:'本人管理',originalCode:'公式コード保持',disclosure:'広告表記',factChecked:'事実確認',humanApproved:'本人承認'})) if(p[key] !== true) failures.push(label+'未確認');
 if(p.placement !== 'own-post') failures.push('DM・返信・コメント等は禁止');
 if(p.paidTraffic !== false) failures.push('有料集客はMVP対象外');
 if(p.coordinatedPurchase !== false) failures.push('自己購入・協力購入の確認が必要');
 return {manualPublishAllowed: failures.length===0, autoPublishAllowed:false, failures};
}
