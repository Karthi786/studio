
/**
 * @fileOverview Priority Engine for CleanMadurai.
 * Handles calculation of severity, priority scores, and cleanliness indices.
 */

export const CATEGORY_WEIGHTS: Record<string, number> = {
  "roads": 5,
  "waste-management": 6,
  "electricity": 8,
  "water-supply": 4,
  "public-health": 7,
  "other": 3
};

/**
 * Calculates severity based on category and description keywords.
 */
export function calculateSeverity(category: string, description: string): number {
  let score = CATEGORY_WEIGHTS[category.toLowerCase()] || 3;

  const highSeverityKeywords = ["dangerous", "hazard", "fire", "smoke", "accident", "emergency", "broken", "overflowing", "huge", "major", "toxic"];
  const desc = description.toLowerCase();
  
  const matches = highSeverityKeywords.filter(k => desc.includes(k)).length;
  score += Math.min(matches, 2);

  return Math.min(score, 10);
}

/**
 * Calculates a dynamic priority score for sorting admin dashboards.
 */
export function calculatePriorityScore(severity: number, repostCount: number, createdAt: string): { score: number; isEscalated: boolean } {
  const createdDate = new Date(createdAt);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - createdDate.getTime());
  const daysUnresolved = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  // Formula: priority_score = severity_score + (repost_count * 0.5) + (days_unresolved * 0.3)
  const score = severity + (repostCount * 0.5) + (daysUnresolved * 0.3);
  
  const isEscalated = daysUnresolved > 5;

  return { 
    score: parseFloat(score.toFixed(2)), 
    isEscalated 
  };
}

/**
 * Calculates Ward Cleanliness Score (City Intelligence feature).
 * Formula: 100 - (critical_issues * 2) - (avg_resolution_delay * 1.5)
 */
export function calculateCleanlinessScore(criticalIssues: number, avgDelayDays: number): { score: number; label: string } {
  const base = 100;
  const reduction = (criticalIssues * 5) + (avgDelayDays * 2);
  const score = Math.max(0, Math.min(100, Math.round(base - reduction)));

  let label = "Poor";
  if (score >= 90) label = "Excellent";
  else if (score >= 70) label = "Moderate";

  return { score, label };
}

/**
 * SLA Rules
 * Critical issue (Severity >= 8) -> target 24-48 hours
 * Normal issue -> target 5 days
 */
export function checkSLABreach(severity: number, createdAt: string, resolvedAt?: string): boolean {
  const start = new Date(createdAt);
  const end = resolvedAt ? new Date(resolvedAt) : new Date();
  const hours = Math.abs(end.getTime() - start.getTime()) / (1000 * 60 * 60);

  if (severity >= 8) {
    return hours > 48;
  }
  return hours > 120; // 5 days
}
