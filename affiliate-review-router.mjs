import {reviewPublication} from './affiliate-publication-gate.mjs';
import {reviewA8Publication} from './affiliate-a8-review.mjs';
import {reviewMoshimo} from './affiliate-moshimo-review.mjs';
import {reviewAccesstrade} from './affiliate-accesstrade-review.mjs';
// Local review only. Never grants automatic posting permission.
export function reviewAffiliate(d) {
 const errors=reviewPublication(d);
 if(!d || typeof d!=='object') return {ready:false,errors,automaticPosting:false};
 const platform=String(d.platform||'').trim().toLowerCase();
 const names={instagram:'Instagram',youtube:'YouTube',tiktok:'TikTok',x:'X',threads:'Threads',pinterest:'Pinterest',note:'note'};
 const reviewers={a8:()=>reviewA8Publication({...d,platform:names[platform]}),moshimo:()=>reviewMoshimo(d),accesstrade:()=>reviewAccesstrade({...d,platform})};
 if(Object.hasOwn(reviewers,d.network)) errors.push(...reviewers[d.network]());
 else errors.push('ASP個別審査未統合');
 for(const k of ['spam','fakeConversion','fabricatedExperience','fabricatedEarnings']) if(d[k]!==false) errors.push(k+' の確認');
 if(d.network==='a8' && d.aiDataHandlingChecked!==true) errors.push('AI学習・第三者提供設定確認');
 const unique=[...new Set(errors)];
 return {ready:unique.length===0,errors:unique,automaticPosting:false};
}
