// Conservative Rakuten publication gate; not a substitute for current terms.
export function rakutenGate(x={}) {
 const errors=[];
 const sns=['Instagram','X','YouTube','楽天ROOM','TikTok','Pinterest','Lemon8','Facebook','Threads','moflog'];
 if (!x.registered || !x.owned || !x.public) errors.push('媒体の登録・管理・公開状態を確認');
 if (x.channel==='sns' && !sns.includes(x.platform)) errors.push('認定SNSを確認');
 if (!['sns','web'].includes(x.channel)) errors.push('掲載先未確認');
 if (x.channel==='web' && !x.https) errors.push('HTTPS必須');
 if (x.placement!=='own-post') errors.push('DM・返信・コメント等は禁止');
 if (x.paidBoost || x.supportRequest || x.resale || x.clickRequest || x.selfPurchase) errors.push('禁止用途または要個別審査');
 if (!x.disclosure || !x.reviewed || !x.verifiedFacts || !x.officialLink) errors.push('広告表記・根拠・リンク・本人確認が必要');
 return {allowed:errors.length===0,errors};
}
export const source='https://affiliate.rakuten.co.jp/guideline/rule/';
export const checked='2026-12-21';
