// NOAH AFFILIATE — Amazon readiness, conservative local checks; not legal certification.
// Sources: https://affiliate.amazon.co.jp/help/operating/policies/
// https://affiliate.amazon.co.jp/creatorsapi/docs/en-us/introduction
// Reviewed 2026-12-19. No credentials or API calls.
export const checkAmazon = x=>{const issues=[];if(!x.registeredSite)issues.push("媒体未登録");if(!x.officialLink)issues.push("公式リンク未確認");if(!x.disclosure)issues.push("広告表記未確認");if(!x.reviewed)issues.push("原稿未確認");if(x.apiContent&&!x.amazonFocused)issues.push("API利用目的未確認");if(x.apiContent&&x.crossPlatformAnalysis&&!x.writtenPermission)issues.push("横断分析の書面許諾なし");if(x.apiContent&&x.cachedImage)issues.push("画像キャッシュ禁止");return {manualPublish:issues.length===0,issues,apiReady:x.finalAccepted===true&&Number.isInteger(x.sales30)&&x.sales30>=10&&x.credentialsConfigured===true,autoPublish:false}};
