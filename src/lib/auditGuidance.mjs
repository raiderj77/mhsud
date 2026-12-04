function scoreAt(answers, index) {
  const value = answers[index];
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

/**
 * Item-level flags: a dependence-symptom item (Questions 4-6) scoring 2+ or
 * an injury/concern item (Questions 9-10) scoring 4. These responses are
 * additional context for a conversation with a healthcare professional.
 * They are NOT an automatic next-highest support tier: WHO's manual assigns
 * interventions by total-score zone, and it does not establish an item-flag
 * escalation tier (protective audit finding N1, Dec 4, 2026).
 */
export function hasAuditItemLevelEscalation(answers) {
  return [3, 4, 5].some((index) => scoreAt(answers, index) >= 2)
    || [8, 9].some((index) => scoreAt(answers, index) === 4);
}

/**
 * WHO support guidance follows the total-score zone only: Zone I (0-7)
 * alcohol education, Zone II (8-15) simple advice, Zone III (16-19) brief
 * counseling and continued monitoring, Zone IV (20+) referral for a full
 * professional evaluation.
 */
export function getAuditSupportLevel(totalScore) {
  return totalScore >= 20 ? 4 : totalScore >= 16 ? 3 : totalScore >= 8 ? 2 : 1;
}

/**
 * Show conditional withdrawal safety guidance when the total score or answers
 * indicate a frequent/heavy pattern or a morning drink. This is a caution, not
 * a diagnosis of dependence or a prediction that withdrawal will occur.
 */
export function shouldShowAuditWithdrawalSafety(totalScore, answers) {
  const frequentAndHighQuantity = scoreAt(answers, 0) >= 3 && scoreAt(answers, 1) >= 2;
  const sixOrMoreWeekly = scoreAt(answers, 2) >= 3;
  const morningDrinkReported = scoreAt(answers, 5) >= 1;
  return totalScore >= 20 || frequentAndHighQuantity || sixOrMoreWeekly || morningDrinkReported;
}
