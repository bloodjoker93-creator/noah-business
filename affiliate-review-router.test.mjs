import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewAffiliate} from './affiliate-review-router.mjs';
const yes='mediaRegistered partnershipApproved programRulesChecked factsVerified rightsChecked humanApproved officialMaterialUnchanged programActive publicationUrlSubmissionPlanned aiDataHandlingChecked officialLinkVerified associateDisclosureVerified originalContentVerified registeredDestinationVerified amazonContentRightsChecked advertiserTermsChecked advertisingDisclosureVerified'.split(' ');
const no='spam fakeConversion fabricatedExperience fabricatedEarnings incentive paidPromotion linkExtracted prohibitedSelfReferral prohibitedKeywords privateMessage replyOrComment requestedReshare selfOrRelatedPurchase artificialClicks incentivizedClicks unlicensedReviewOrRating unauthorizedScraping modelTrainingWithAmazonContent appPlacement automaticRedirect modifiedAdCode automatedLogin misleadingOfficialIdentity emailPlacement usesProductApi'.split(' ');
const base={...Object.fromEntries(yes.map(k=>[k,true])),...Object.fromEntries(no.map(k=>[k,false])),channel:'web',copy:'PR: 商品紹介',materialType:'web-full-code'};
for(const network of ['a8','moshimo','rakuten','amazon','valuecommerce','accesstrade']){
 test(network+' complete and fail closed',()=>{
 const d={...base,network};
 assert.equal(reviewAffiliate(d).ready,true,JSON.stringify(reviewAffiliate(d)));
 for(const key of ['humanApproved','mediaRegistered','partnershipApproved','factsVerified','rightsChecked','spam','fabricatedExperience','fabricatedEarnings']){
 const incomplete={...d}; delete incomplete[key];
 assert.equal(reviewAffiliate(incomplete).ready,false,key);
 }
 assert.equal(reviewAffiliate({...d,copy:'商品紹介'}).ready,false);
 assert.equal(reviewAffiliate(d).automaticPosting,false);
 });
}
test('NAINS alias and API evidence',()=>{
 const d={...base,network:'nains',channel:'website'};
 assert.equal(reviewAffiliate(d).ready,true);
 assert.equal(reviewAffiliate({...d,usesProductApi:true}).ready,false);
 assert.equal(reviewAffiliate({...d,usesProductApi:true,apiEligibilityVerified:true,apiLicenseChecked:true,impressionTagPreserved:true}).ready,true);
 assert.equal(reviewAffiliate({...d,channel:'public-social'}).ready,false);
});
test('unknown network and missing input',()=>{
 for(const d of [null,undefined,{}, {...base,network:'unknown'}]) assert.equal(reviewAffiliate(d).ready,false);
});
