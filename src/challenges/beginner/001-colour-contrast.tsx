import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import ColourContrast from "./shared_components/ColourContrast";

export default function ColourContrast451Challenge() {
  useDocumentTitle("Challenge B-001: Accessibility Workshop");

  return (
    <ColourContrast
      challengeId="b-001-colour-contrast"
      threshold={4.5}
      fontSize="18px"
      explanation="The contrast ratio between the foreground and background colours should be at least 4.5:1 for normal body text (under 24px regular or 19px bold) to ensure readability for users with visual impairments."
    />
  );
}
