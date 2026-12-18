export type ChallengeTier = "beginner" | "intermediate" | "advanced";
export type ChallengeCategory = "design" | "development" | "general";

export type ChallengeItem = {
  id: string;
  path: string;
  title: string;
  shortLabel: string;
  component: React.ComponentType;
  level: ChallengeTier;
  category: ChallengeCategory;
};

// A missing entry means the challenge has yet to be attempted.
export type ChallengeCompletion = boolean | undefined;

export type ChallengeAttempt = {
  passed: boolean;
  data: Record<string, unknown>;
};

// Boolean entries are results saved before attempt data was recorded.
export type ChallengeState = ChallengeAttempt | ChallengeCompletion;
export type ChallengeStates = Record<ChallengeItem["id"], ChallengeState>;
