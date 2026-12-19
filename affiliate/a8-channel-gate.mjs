// A8 channel-specific publication gate. No network or automatic publishing.
export function checkA8Channel(input = {}) {
 const allowed = ['Instagram','YouTube','TikTok','X','Threads','Pinterest','note'];
 const errors = [];
 if (!['web','sns'].includes(input.channel)) errors.push('掲載媒体を確認');
 if (input.registered !== true) errors.push('媒体登録が必要');
 if (input.approved !== true) errors.push('提携承認が必要');
 if (input.active !== true) errors.push('案件の有効性を確認');
 if (input.channel === 'sns' && (!allowed.includes(input.platform) || input.public !== true)) errors.push('公開SNS・掲載許可を確認');
 if (input.linkType !== (input.channel === 'web' ? 'normal' : 'sns')) errors.push('媒体に対応した公式広告素材が必要');
 for (const [key,label] of [['unchanged','広告素材の原本確認'],['programAllowed','案件別条件確認'],['disclosed','PR表記確認'],['reviewed','本人による原稿確認・編集']]) if(input[key] !== true) errors.push(label);
 return {manualReady: errors.length === 0, autoPublish: false, errors};
}
