export const STATE_UNIVERSITIES: Record<string, string[]> = {
  "Tunis": ["University of Tunis", "Ez-Zitouna University", "Tunis El Manar University", "Faculty of Sciences of Tunis", "Faculty of Medicine of Tunis", "ISG Tunis", "ISI Tunis", "ISET Tunis", "ISET Rades", "UPSAT"],
  "Ariana": ["INSAT", "FST Manar", "ESPRIT"],
  "Ben Arous": ["ISET Rades", "ISSAT Borj Cedria"],
  "Manouba": ["Manouba University", "ISCAE Manouba", "ESEN Manouba", "ISET Manouba"],
  "Nabeul": ["ISET Nabeul", "Higher Institute of Fine Arts Nabeul", "ISSAT Menzel Temime"],
  "Zaghouan": ["ISET Zaghouan"],
  "Bizerte": ["ISET Bizerte", "Higher Institute of Fisheries"],
  "Jendouba": ["University of Jendouba", "ISSTE Jendouba", "Institute of Languages"],
  "Beja": ["ISET Béja", "Agricultural Institute"],
  "Kef": ["ISET Kef", "ISAJ Kef"],
  "Siliana": ["ISET Siliana"],
  "Sousse": ["University of Sousse", "IHEC Sousse", "ISSAT Sousse", "ISITCom", "Faculty of Medicine Sousse", "ISET Sousse"],
  "Monastir": ["University of Monastir", "FSEG Monastir", "ISIMM Monastir", "Faculty of Medicine Monastir"],
  "Mahdia": ["ISET Mahdia", "Higher Institute of Arts"],
  "Kairouan": ["University of Kairouan", "ISSAT Kairouan", "ISET Kairouan"],
  "Kasserine": ["ISET Kasserine"],
  "Sidi Bouzid": ["ISET Sidi Bouzid"],
  "Sfax": ["University of Sfax", "ENIS", "FSEG Sfax", "ISIMS", "Faculty of Medicine Sfax", "ISET Sfax", "ISSAT Sfax"],
  "Gabes": ["ISIMG Gabes", "ISSAT Gabes", "ISET Gabes", "ISAM Gabes", "ISG Gabes", "UTPG Gabes", "IMSET Gabes"],
  "Medenine": ["ISET Médenine", "Institute of Informatics Medenine"],
  "Tataouine": ["ISET Tataouine"],
  "Gafsa": ["University of Gafsa", "ISET Gafsa", "Faculty of Sciences Gafsa"],
  "Tozeur": ["ISET Tozeur"],
  "Kebili": ["ISET Kebili"]
};

export const TUNISIAN_GOVERNORATES = Object.keys(STATE_UNIVERSITIES).sort();

export interface CharacterAnalysis {
  // Personality Traits (1-5)
  introversion: number; 
  discipline: number;
  calmness: number;
  flexibility: number;
  socialTolerance: number;
  
  // Lifestyle
  routineType: 'morning' | 'balanced' | 'night-owl';
  studyStyle: 'silent' | 'music' | 'group';
  livingStyle: 'very-clean' | 'moderate' | 'relaxed';
  noisePreference: 'silent' | 'medium' | 'high';
  
  // Social Behavior
  interactionStyle: 'minimal' | 'friendly' | 'very-social';
  privacyLevel: 'private' | 'balanced' | 'open';
}

export interface UserPriorities {
  budget: number;
  cleanliness: number;
  social: number;
  schedule: number;
}

export interface SakaniProfile {
  // Step 1 fields
  name: string;
  university: string;
  bio: string;
  preferences: {
    budget: number;
    governorate: string;
    locationPreference: string;
    roomType: string;
    moveInDate: string;
    pets: boolean;
  };
  
  // Step 2 fields
  character: CharacterAnalysis;
  priorities: UserPriorities;
}

export interface CompatibilityResult {
  score: number;
  explanation: string;
}

export const calculateCompatibility = (
  user1: SakaniProfile | any,
  user2: SakaniProfile | any
): CompatibilityResult => {
  // Default character for incomplete profiles
  const defaultChar: CharacterAnalysis = {
    introversion: 3,
    discipline: 3,
    calmness: 3,
    flexibility: 3,
    socialTolerance: 3,
    routineType: 'balanced',
    studyStyle: 'music',
    livingStyle: 'moderate',
    noisePreference: 'medium',
    interactionStyle: 'friendly',
    privacyLevel: 'balanced'
  };

  const c1 = user1?.character || defaultChar;
  const c2 = user2?.character || defaultChar;
  const w = user1?.priorities || { budget: 3, cleanliness: 3, social: 3, schedule: 3 };

  let totalScore = 0;
  let totalWeight = (w.budget || 3) + (w.cleanliness || 3) + (w.social || 3) + (w.schedule || 3);

  // 1. Budget (using weights)
  const b1 = user1?.preferences?.budget || 500;
  const b2 = user2?.preferences?.budget || 500;
  const budgetDiff = Math.abs(b1 - b2);
  const budgetMatch = Math.max(0, 100 - (budgetDiff / ((b1 + b2) / 2 || 500) * 100));
  totalScore += (budgetMatch * (w.budget || 3)) / 5;

  // 2. Cleanliness/Living Style
  const styleMatch = c1.livingStyle === c2.livingStyle ? 100 : 60;
  totalScore += (styleMatch * (w.cleanliness || 3)) / 5;

  // 3. Social/Interaction
  const socialDiff = Math.abs((c1.introversion || 3) - (c2.introversion || 3));
  const socialMatch = Math.max(0, 100 - (socialDiff * 20));
  totalScore += (socialMatch * (w.social || 3)) / 5;

  // 4. Schedule/Routine
  const scheduleMatch = c1.routineType === c2.routineType ? 100 : 50;
  totalScore += (scheduleMatch * (w.schedule || 3)) / 5;

  const finalScore = Math.round(totalScore / (totalWeight / 5));

  let explanations = [];
  if (finalScore > 85) explanations.push("Excellent living synergy.");
  if (c1.livingStyle === c2.livingStyle && c1.livingStyle !== 'moderate') explanations.push("Same cleanliness standards.");
  if (user1?.university === user2?.university && user1?.university) explanations.push("Same university.");

  // If one of them is missing character, add a note
  let explanation = explanations.slice(0, 2).join(" ");
  if (!user2?.character) {
    explanation = "Match based on basic preferences. " + explanation;
  }

  return {
    score: Math.min(100, finalScore),
    explanation: explanation || "Compatible profiles."
  };
};
