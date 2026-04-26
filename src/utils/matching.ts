export interface UserPreferences {
  budget: number; // 1-5 scale (Low to High)
  cleanliness: number; // 1-5 scale
  noiseTolerance: number; // 1-5 scale
  sleepSchedule: number; // 1: Early bird, 2: Night owl, 3: Flexible
}

export interface CompatibilityResult {
  score: number;
  explanation: string;
}

export const calculateCompatibility = (
  user1: UserPreferences | undefined,
  user2: UserPreferences | undefined
): CompatibilityResult => {
  // Return default score if either profile is missing data
  if (!user1 || !user2) {
    return { score: 0, explanation: "Profiles incomplete" };
  }

  let score = 0;
  let explanations: string[] = [];

  // Budget (25%)
  const budgetDiff = Math.abs((user1.budget || 3) - (user2.budget || 3));
  const budgetScore = Math.max(0, 25 - budgetDiff * 5);
  score += budgetScore;
  if (budgetDiff === 0) explanations.push("Perfect budget match!");
  else if (budgetDiff <= 1) explanations.push("Similar budget expectations.");

  // Cleanliness (25%)
  const cleanDiff = Math.abs((user1.cleanliness || 3) - (user2.cleanliness || 3));
  const cleanScore = Math.max(0, 25 - cleanDiff * 5);
  score += cleanScore;
  if (cleanDiff === 0) explanations.push("Both value cleanliness equally.");
  else if (cleanDiff > 2) explanations.push("Noticeable difference in cleanliness habits.");

  // Noise Tolerance (25%)
  const noiseDiff = Math.abs((user1.noiseTolerance || 3) - (user2.noiseTolerance || 3));
  const noiseScore = Math.max(0, 25 - noiseDiff * 5);
  score += noiseScore;
  if (noiseDiff === 0) explanations.push("Matched noise tolerance.");

  // Sleep Schedule (25%)
  const sleepScore = (user1.sleepSchedule || 1) === (user2.sleepSchedule || 1) ? 25 : 10;
  score += sleepScore;
  if (user1.sleepSchedule === user2.sleepSchedule) explanations.push("Same sleeping patterns.");

  return {
    score: Math.round(score),
    explanation: explanations.slice(0, 2).join(" ") || "Moderate compatibility across preferences."
  };
};
