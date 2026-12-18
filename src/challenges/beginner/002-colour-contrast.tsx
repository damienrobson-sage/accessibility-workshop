import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import ColourContrast from "./shared_components/ColourContrast";

export default function ColourContrast31Challenge() {
  useDocumentTitle("Challenge B-002: Accessibility Workshop");

  return (
    <ColourContrast
      challengeId="b-002-colour-contrast"
      threshold={3}
      fontSize="24px"
      explanation="The contrast ratio between the foreground and background colours should be at least 3:1 for large text (typically ~24px regular or 19px bold) to ensure readability for users with visual impairments."
    />
  );
}
