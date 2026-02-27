
/**
 * @fileOverview Priority Engine for CleanMadurai.
 * Handles calculation of severity and priority scores for civic issues.
 */

export const CATEGORY_WEIGHTS: Record<string, number> = {
  "roads": 5,
  "waste-management": 6,
  "electricity": 8,
  "water-supply": 4,
  "public-health": 7,
  "other": 3
};

export function calculateSeverity(category: string, description: string): number {
  let score = CATEGORY_WEIGHTS[category.toLowerCase()] || 3;

  // Keyword-based modifiers (simulating AI reasoning)
  const highSeverityKeywords = ["dangerous", "hazard", "fire", "smoke", "accident", "emergency", "broken", "overflowing", "huge", "major"];
  const desc = description.toLowerCase();
  
  const matches = highSeverityKeywords.filter(k => desc.includes(k)).length;
  score += Math.min(matches, 2); // Max +2 from description keywords

  // Cap at 10
  return Math.min(score, 10);
}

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
