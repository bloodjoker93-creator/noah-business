// Reviewed 2026-12-19: https://www.accesstrade.ne.jp/rule
// https://www.accesstrade.ne.jp/faq/detail/43
// https://www.accesstrade.ne.jp/faq/detail/96
export function checkAccessTrade(x = {}) {
 const issues = [];
 const requireTrue = (key, message) => { if (x[key] !== true) issues.push(message); };
 requireTrue("registeredSite","媒体未登録");
 requireTrue("approvedPartner","提携未確認");
 requireTrue("officialCode","公式広告コード未確認");
 requireTrue("codeUnmodified","広告コードの保持未確認");
 requireTrue("disclosure","広告表記未確認");
 requireTrue("reviewed","原稿未確認");
 requireTrue("placementAllowed","掲載条件未確認");
 if (!["web","blog","instagram","youtube","tiktok"].includes(x.channel)) issues.push("対象外媒体");
 if (["instagram","youtube","tiktok"].includes(x.channel)) requireTrue("publicAccount","公開アカウント未確認");
 if (x.directMessage !== false || x.commentSpam !== false || x.extractedLink !== false) issues.push("禁止掲載方法の確認不足");
 if (x.usesProductImage === true) requireTrue("imagePermission","画像利用許可未確認");
 return {manualPublish:issues.length===0,issues,apiReady:x.member===true&&x.credentialsConfigured===true,autoPublish:false};
}
