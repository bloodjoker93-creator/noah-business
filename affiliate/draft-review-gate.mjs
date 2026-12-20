// Independent draft review gate; no posting or external requests.
export const checkDraft = (x)=>{const errors=[];if(!x.registered)errors.push("媒体未登録");if(!x.approved)errors.push("提携未承認");if(!x.pr)errors.push("広告表記なし");if(!x.reviewed)errors.push("本人確認・編集未完了");if(!x.source)errors.push("情報源未確認");if(!x.officialCode)errors.push("公式広告素材未確認");if(x.ended)errors.push("案件終了");if(x.fabricated)errors.push("架空の体験・成果");return errors};
export const canPublish = draft => checkDraft(draft).length === 0;
// A passing result is a checklist only, not proof of ASP permission.
