// Conservative local review gate; not a legal compliance guarantee or automatic posting authorization.
export function reviewPublication(d) {
  const errors = [];
  if (!d || typeof d !== 'object') return ['入力が必要'];
  if (!['a8','moshimo','rakuten','amazon','valuecommerce','accesstrade'].includes(d.network)) errors.push('ASP未確認');
  for (const [key,label] of [['mediaRegistered','媒体登録'],['partnershipApproved','提携承認'],['programRulesChecked','案件条件確認'],['factsVerified','事実確認'],['rightsChecked','権利確認'],['humanApproved','本人確認・編集'],['officialMaterialUnchanged','公式広告素材の維持']]) if (d[key] !== true) errors.push(label);
  if (!/^(広告|PR|プロモーション)(?:[：:\s]|$)/u.test(String(d.copy || '').trim())) errors.push('冒頭の広告表記');
  if (!['web','public-social'].includes(d.channel)) errors.push('掲載先が対象外');
  return errors;
}
