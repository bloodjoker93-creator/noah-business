// A8-specific review extension. No network calls or automatic publication.
import { reviewPublication } from './affiliate-publication-gate.mjs';
export function reviewA8Publication(d) {
  const errors = reviewPublication(d);
  if (!d || d.network !== 'a8') return errors;
  if (d.channel === 'web' && d.materialType !== 'web-full-code') errors.push('通常広告用コード全文を確認');
  if (d.channel === 'public-social') {
    if (d.materialType !== 'social-official-link') errors.push('SNS専用公式リンクを確認');
    if (!['Instagram','YouTube','TikTok','X','Threads','Pinterest','note'].includes(d.platform)) errors.push('SNS掲載可否を個別確認');
  }
  if (d.programActive !== true) errors.push('案件継続状況を確認');
  if (d.publicationUrlSubmissionPlanned !== true) errors.push('掲載URL提出を確認');
  return errors;
}
