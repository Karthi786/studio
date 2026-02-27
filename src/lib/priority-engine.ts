
/**
 * @fileOverview Priority Engine for CleanMadurai.
 * Handles calculation of severity, priority scores, and cleanliness indices.
 */

export const CATEGORY_WEIGHTS: Record<string, number> = {
  "roads": 5,
  "waste-management": 6,
  "electricity": 8,
  "water-supply": 4,
  "public-health": 9, // Higher risk
  "fire-hazard": 10, // Emergency
  "law-and-order": 7,
  "other": 3
};

export const EMERGENCY_BONUS: Record<string, number> = {
    "fire-hazard": 5,
    "public-health": 3,
    "electricity": 2,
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
 * New formula: Priority Score = (Number of Supports × 2) + (Days Pending × 1.5) + (Emergency Category Bonus)
 */
export function calculatePriorityScore(category: string, repostCount: number, createdAt: string): { score: number; isEscalated: boolean } {
  const createdDate = new Date(createdAt);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - createdDate.getTime());
  const daysUnresolved = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  const supportScore = repostCount * 2;
  const timePenalty = daysUnresolved * 1.5;
  const emergencyBonus = EMERGENCY_BONUS[category.toLowerCase()] || 0;

  const score = supportScore + timePenalty + emergencyBonus;
  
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
 * Calculates a performance score for a department.
 * Formula: (Resolved Issues × 2) - (Pending Issues × 1.5) - (Average Resolution Time)
 */
export function calculateDepartmentPerformance(resolved: number, pending: number, avgTimeDays: number): number {
    const score = (resolved * 2) - (pending * 1.5) - avgTimeDays;
    return parseFloat(score.toFixed(2));
}

/**
 * SLA Rules
 * Critical issue (Category 'fire-hazard' or severity >= 8) -> target 24-48 hours
 * Normal issue -> target 5 days
 */
export function checkSLABreach(severity: number, category: string, createdAt: string, resolvedAt?: string): boolean {
  const start = new Date(createdAt);
  const end = resolvedAt ? new Date(resolvedAt) : new Date();
  const hours = Math.abs(end.getTime() - start.getTime()) / (1000 * 60 * 60);

  if (severity >= 8 || category === 'fire-hazard') {
    return hours > 48;
  }
  return hours > 120; // 5 days
}
