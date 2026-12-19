// NAINS AFFILIATE: conservative release gate, no network or credentials.
export function assessNains(input = {}) {
 const checks = {
  registeredSite: input.registeredSite === true,
  siteApproved: input.siteApproved === true,
  advertiserApproved: input.advertiserApproved === true,
  officialLink: input.officialLink === true,
  disclosure: input.disclosure === true,
  factsReviewed: input.factsReviewed === true,
  ownerApproved: input.ownerApproved === true,
  placementVerified: input.placementVerified === true,
  impressionTag: input.source === 'manual' || (input.source === 'api' && input.originalImpressionTagVerified === true),
  sourceKnown: ['manual','api'].includes(input.source)
 };
 const missing = Object.keys(checks).filter(k => !checks[k]);
 return { manualReleaseReady: missing.length === 0, automaticPosting: false, missing,
 productApiReady: checks.registeredSite && checks.siteApproved && checks.advertiserApproved && input.serverCredentialConfigured === true };
}
export const reportPolicy = Object.freeze({tokenLifetimeSeconds:1800, maxRequestsPerWindow:900, windowSeconds:1800, recommendedRequestsPerWindow:300});
