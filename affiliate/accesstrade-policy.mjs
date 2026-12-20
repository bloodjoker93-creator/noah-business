export function checkAccessTrade(p={}) {
 const errors=[];
 const requireTrue=(k)=>{if(p[k]!==true)errors.push(k)};
 for(const k of ['registeredMedia','approvedForMedia','advertiserTermsChecked','adDisclosure','originalCodePreserved','humanReviewed','claimsVerified'])requireTrue(k);
 if(!['website','blog','youtube','instagram','tiktok','newsletter'].includes(p.channel))errors.push('channel');
 if(p.privateMessage!==false)errors.push('privateMessage');
 if(p.publicCommissionDetails!==false)errors.push('publicCommissionDetails');
 return {ready:errors.length===0,errors};
}
export function selfTest(){
 const base={registeredMedia:true,approvedForMedia:true,advertiserTermsChecked:true,adDisclosure:true,originalCodePreserved:true,humanReviewed:true,claimsVerified:true,channel:'website',privateMessage:false,publicCommissionDetails:false};
 const cases=[[base,true],[{...base,channel:'x'},false],[{...base,approvedForMedia:false},false],[{...base,privateMessage:true},false],[{...base,originalCodePreserved:false},false],[{...base,publicCommissionDetails:true},false],[{},false]];
 return cases.map(([p,expected])=>checkAccessTrade(p).ready===expected);
}
