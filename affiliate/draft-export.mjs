// Independent draft export; never posts or modifies affiliate links.
export function buildDraft({title, facts, officialLink, approved=false, provider, sourceUrl}) {
  if (!title?.trim() || !Array.isArray(facts) || !facts.length) throw new Error("商品名と確認済み情報が必要");
  const safeUrl = v => { const u = new URL(v); if(u.protocol !== "https:" || u.username || u.password) throw new Error("HTTPS URL required"); return v; };
  safeUrl(officialLink); safeUrl(sourceUrl);
  if (!facts.every(f=>typeof f==="string" && f.trim())) throw new Error("Invalid facts");
  const disclosure = "【広告】この記事にはアフィリエイト広告が含まれます。";
  return {provider, status:"draft", reviewRequired:true, approvedForPosting:false, priorApproval:approved===true, article:[disclosure,title,...facts,"出典："+sourceUrl,"商品詳細："+officialLink].join("\n\n"), social:["【広告】",title,...facts,"詳細："+officialLink].join("\n")};
}
