import {reviewPublication} from './affiliate-publication-gate.mjs';
import {reviewA8Publication} from './affiliate-a8-review.mjs';
import {reviewMoshimo} from './affiliate-moshimo-review.mjs';
import {reviewAccesstrade} from './affiliate-accesstrade-review.mjs';
// Local review only. Never grants automatic posting permission.
export function reviewAffiliate(d) {
 if(d && typeof d==='object') d={...d,network:d.network==='nains'?'valuecommerce':d.network,channel:d.channel==='website'?'web':d.channel};
 const errors=reviewPublication(d);
 if(!d || typeof d!=='object') return {ready:false,errors,automaticPosting:false};
 const platform=String(d.platform||'').trim().toLowerCase();
 const names={instagram:'Instagram',youtube:'YouTube',tiktok:'TikTok',x:'X',threads:'Threads',pinterest:'Pinterest',note:'note'};
 const rakuten=()=>{const e=[]; if(d.channel==='public-social'&&!['instagram','x','youtube','room','tiktok','pinterest','lemon8','facebook','threads','moflog'].includes(platform)) e.push('楽天認定SNS確認'); for(const k of ['privateMessage','replyOrComment','requestedReshare','selfOrRelatedPurchase','paidPromotion']) if(d[k]!==false)e.push(k+' の確認'); if(d.officialLinkVerified!==true)e.push('楽天公式リンク確認'); return e;};
 const amazon=()=>{const e=[]; for(const k of ['officialLinkVerified','associateDisclosureVerified','originalContentVerified','registeredDestinationVerified','amazonContentRightsChecked']) if(d[k]!==true)e.push('Amazon: '+k); for(const k of ['artificialClicks','incentivizedClicks','selfOrRelatedPurchase','unlicensedReviewOrRating','unauthorizedScraping','modelTrainingWithAmazonContent','appPlacement','automaticRedirect']) if(d[k]!==false)e.push('Amazon: '+k); if(d.usesProductApi!==false && !(d.usesProductApi===true && d.apiEligibilityVerified===true && d.apiLicenseChecked===true)) e.push('Amazon API利用資格・ライセンス確認'); return e;};
 // NAINS (formerly ValueCommerce): manual evidence only; terms arts. 8, 11, 14.
 const valuecommerce=()=>{const e=[]; for(const k of ['registeredDestinationVerified','advertiserTermsChecked','officialLinkVerified','advertisingDisclosureVerified']) if(d[k]!==true)e.push('NAINS: '+k); for(const k of ['modifiedAdCode','automatedLogin','selfOrRelatedPurchase','artificialClicks','misleadingOfficialIdentity','emailPlacement','paidPromotion']) if(d[k]!==false)e.push('NAINS: '+k); if(d.usesProductApi!==false && !(d.usesProductApi===true && d.apiEligibilityVerified===true && d.apiLicenseChecked===true && d.impressionTagPreserved===true)) e.push('NAINS API資格・表示計測タグ確認'); if(d.channel==='public-social' && !(d.networkSocialApproval===true && d.advertiserSocialApproval===true)) e.push('NAINS SNS個別承認確認'); if(!['web','public-social'].includes(d.channel))e.push('NAINS 掲載媒体確認'); return e;};
 const reviewers={valuecommerce,nains:valuecommerce,amazon,rakuten,a8:()=>reviewA8Publication({...d,platform:names[platform]}),moshimo:()=>reviewMoshimo(d),accesstrade:()=>reviewAccesstrade({...d,platform})};
 if(Object.hasOwn(reviewers,d.network)) errors.push(...reviewers[d.network]());
 else errors.push('ASP個別審査未統合');
 for(const k of ['spam','fakeConversion','fabricatedExperience','fabricatedEarnings']) if(d[k]!==false) errors.push(k+' の確認');
 if(d.network==='a8' && d.aiDataHandlingChecked!==true) errors.push('AI学習・第三者提供設定確認');
 const unique=[...new Set(errors)];
 return {ready:unique.length===0,errors:unique,automaticPosting:false};
}
