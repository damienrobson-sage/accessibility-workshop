import { useId, useState } from "react";
import { getHexContrastRatio } from "../../../utils/contrast-checker";
import style from "./style.module.css";
import sharedChallengeStyle from "../../challenge.module.css";

import {
  ChallengeArea,
  ChallengeAreaWrapper,
  ValidationPane,
} from "../../../components/ChallengeArea/ChallengeArea";
import {
  getChallengeCompletion,
  useChallengeAttempt,
} from "../../../hooks/useChallengeStates";

interface ColourContrastProps {
  challengeId: string;
  threshold: number;
  fontSize: string;
  explanation: string;
}

export default function ColourContrast({
  challengeId,
  threshold,
  fontSize,
  explanation,
}: ColourContrastProps) {
  const backgroundColour = "#ffffff";
  const [state, validate] = useChallengeAttempt(challengeId);
  const [draftColour, setDraftColour] = useState<string>();
  const fieldId = useId();
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState({ text: "", attempt: 0 });

  const completed = getChallengeCompletion(state) === true;
  const attempt = typeof state === "object" ? state : undefined;
  const savedColour = attempt?.data?.foregroundColour;
  const savedRatio = attempt?.data?.ratio;
  const initialColour =
    typeof savedColour === "string" && /^#[0-9a-f]{6}$/i.test(savedColour)
      ? savedColour
      : "#dddddd";
  const foregroundColour = completed
    ? initialColour
    : (draftColour ?? initialColour);

  async function handleValidate() {
    if (completed || pending) return;
    setPending(true);
    const result = await validate(() => {
      const ratio = getHexContrastRatio(foregroundColour, backgroundColour);
      return {
        passed: ratio >= threshold,
        data: { foregroundColour, ratio },
      };
    });
    setPending(false);

    const ratio = result?.data.ratio;
    const text =
      result === null
        ? "Could not save progress. Try validating again."
        : typeof ratio === "number"
          ? `${result?.passed ? "Challenge completed." : "Incorrect."} Contrast ratio is ${ratio.toFixed(2)} to 1.`
          : "Challenge completed.";
    setFeedback((previous) => ({ text, attempt: previous.attempt + 1 }));
    if (result !== null) setDraftColour(undefined);
  }

  return (
    <ChallengeAreaWrapper>
      <ChallengeArea>
        <p>
          Adjust the foreground colour to ensure sufficient contrast with the
          background, and then validate the contrast.
        </p>

        <div
          className={style.preview}
          style={{
            backgroundColor: backgroundColour,
            color: foregroundColour,
            fontSize,
          }}
        >
          Test Text
        </div>

        <div className={style.field}>
          <label htmlFor={fieldId}>Foreground Colour</label>
          <input
            id={fieldId}
            type="color"
            value={foregroundColour}
            disabled={completed || pending}
            onChange={(e) => setDraftColour(e.target.value)}
          />
        </div>
      </ChallengeArea>

      <ValidationPane
        handleValidate={handleValidate}
        disabled={completed}
        pending={pending}
      >
        <div role="status" className={sharedChallengeStyle.feedback}>
          <span key={feedback.attempt}>
            {feedback.text || (completed ? "Challenge completed." : "")}
          </span>
        </div>
        {attempt && typeof savedRatio === "number" && (
          <div id="results" className={sharedChallengeStyle.results}>
            {attempt.passed ? (
              <span className={sharedChallengeStyle.passPill}>
                Correct <span aria-hidden="true">✔</span>
              </span>
            ) : (
              <span className={sharedChallengeStyle.failPill}>
                Incorrect <span aria-hidden="true">✘</span>
              </span>
            )}
            <span className={style.contrastRatio}>
              Contrast ratio is {savedRatio.toFixed(2)}:1
            </span>

            <strong>Explanation</strong>
            <p>{explanation}</p>
          </div>
        )}
      </ValidationPane>
    </ChallengeAreaWrapper>
  );
}
