// Independent module; no network calls or automatic publishing.
// https://af.moshimo.com/af/www/terms/shop (articles 25, 30)
export function reviewMoshimo(d = {}) {
  const required = ['mediaRegistered','merchantApproved','originalAdCode','placementAllowed','disclosureVisible','factsReviewed','humanApproved'];
  const missing = required.filter(k => d[k] !== true);
  return {readyForManualPublication: missing.length === 0, missing, autoPublish: false};
}
export function selfTest() {
  const keys = ['mediaRegistered','merchantApproved','originalAdCode','placementAllowed','disclosureVisible','factsReviewed','humanApproved'];
  const valid = Object.fromEntries(keys.map(k => [k,true]));
  return [reviewMoshimo(valid).readyForManualPublication, ...keys.map(k => !reviewMoshimo({...valid,[k]:false}).readyForManualPublication), !reviewMoshimo({}).readyForManualPublication, !reviewMoshimo(valid).autoPublish].every(Boolean);
}
