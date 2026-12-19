// Shared editorial gate; never authorizes automatic posting.
export function assessEditorial(input = {}) {
 const checks = {
  disclosureInContent: input.disclosureInContent === true,
  disclosureVisible: input.disclosureVisible === true,
  factsReviewed: input.factsReviewed === true,
  evidenceRecorded: input.evidenceRecorded === true,
  noInventedExperience: input.noInventedExperience === true,
  noInventedEarnings: input.noInventedEarnings === true,
  imageRightsVerified: input.imageRightsVerified === true,
  ownerApproved: input.ownerApproved === true,
  mediumKnown: ['web','social','video'].includes(input.medium),
  localDisclosure: input.paidEndorsement !== true || input.localDisclosure === true,
  videoDisclosure: input.medium !== 'video' || input.persistentDisclosure === true
 };
 const missing = Object.keys(checks).filter(k => !checks[k]);
 return {manualReviewReady: missing.length === 0, automaticPosting:false, missing};
}
export function combineRelease(editorial, providerReady) {
 return {manualReleaseReady: editorial?.manualReviewReady === true && providerReady === true, automaticPosting:false};
}
