import type { ChallengeItem } from "../types/challenge";
import ColourContrast451Challenge from "./beginner/001-colour-contrast";
import ColourContrast31Challenge from "./beginner/002-colour-contrast";
import AltTextChallenge from "./beginner/003-alt-text";
import AsyncFormChallenge from "./advanced/001-async-form";
import ReturnFocusChallenge from "./intermediate/001-return-focus";

const beginnerChallenges = [
  {
    id: "b-001-colour-contrast",
    path: "/challenges/beginner/001-colour-contrast",
    title: "Colour Contrast (4.5:1)",
    shortLabel: "B-001",
    component: ColourContrast451Challenge,
    level: "beginner",
    category: "design",
  },
  {
    id: "b-002-colour-contrast",
    path: "/challenges/beginner/002-colour-contrast",
    title: "Colour Contrast (3:1)",
    shortLabel: "B-002",
    component: ColourContrast31Challenge,
    level: "beginner",
    category: "design",
  },
  {
    id: "b-003-alt-text",
    path: "/challenges/beginner/003-alt-text",
    title: "Alt Text in Context",
    shortLabel: "B-003",
    component: AltTextChallenge,
    level: "beginner",
    category: "general",
  },
] satisfies ChallengeItem[];

const intermediateChallenges = [
  {
    id: "i-001-return-focus",
    path: "/challenges/intermediate/001-return-focus",
    title: "Return Focus",
    shortLabel: "I-001",
    component: ReturnFocusChallenge,
    level: "intermediate",
    category: "development",
  },
] satisfies ChallengeItem[];

const advancedChallenges = [
  {
    id: "a-001-async-form",
    path: "/challenges/advanced/001-async-form",
    title: "Make an Async Form Accessible",
    shortLabel: "A-001",
    component: AsyncFormChallenge,
    level: "advanced",
    category: "development",
  },
] satisfies ChallengeItem[];

export const CHALLENGES: ChallengeItem[] = [
  ...beginnerChallenges,
  ...intermediateChallenges,
  ...advancedChallenges,
];
