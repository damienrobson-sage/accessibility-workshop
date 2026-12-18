import { useId, useState } from "react";
import {
  ChallengeArea,
  ChallengeAreaWrapper,
  ValidationPane,
} from "../../components/ChallengeArea/ChallengeArea";
import {
  getChallengeCompletion,
  useChallengeAttempt,
} from "../../hooks/useChallengeStates";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import sharedStyle from "../challenge.module.css";
import styles from "./003-alt-text.module.css";

const answers = [
  {
    id: "appearance",
    label: "An image with information about the building's lift.",
    feedback:
      "This describes the notice's appearance, but leaves out what visitors need to know. It's also important not to start alt text with phrases like 'Image of' or 'Picture of'.",
  },
  {
    id: "message",
    label: "The lift is out of service. Use the lift by the north entrance.",
    feedback:
      "This gives visitors the same information as the notice, including where to find another lift.",
  },
  {
    id: "empty",
    label: "Leave the alt text empty.",
    feedback:
      "Empty alt text can work when nearby text already gives the same information. Here, the notice is the only place that says which lift to use.",
  },
] as const;

type Answer = (typeof answers)[number];

export default function AltTextChallenge() {
  useDocumentTitle("Challenge B-003: Accessibility Workshop");

  const groupName = useId();
  const [state, validate] = useChallengeAttempt("b-003-alt-text");
  const [draft, setDraft] = useState<Answer>();
  const [pending, setPending] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [validationCount, setValidationCount] = useState(0);

  const completed = getChallengeCompletion(state) === true;
  const savedId = typeof state === "object" ? state?.data?.answerId : undefined;
  const savedAnswer = answers.find(({ id }) => id === savedId);
  const selected = completed ? savedAnswer : (draft ?? savedAnswer);

  async function handleValidate() {
    if (!selected || completed || pending) return;

    setPending(true);
    const result = await validate(() => ({
      passed: selected.id === "message",
      data: { answerId: selected.id },
    }));
    setPending(false);
    setSaveFailed(result === null);
    setValidationCount((count) => count + 1);
    if (result !== null) setDraft(undefined);
  }

  return (
    <ChallengeAreaWrapper>
      <ChallengeArea>
        <p>
          A museum’s visitor information page shows this notice under “Lift
          access”. The information on the notice appears only in the image.
          Choose the alt text that would help visitors plan their route.
        </p>

        {/* <div
          className={styles.notice}
          role="img"
          aria-label="White notice with black lettering. Lift out of service. Use the lift by the north entrance."
        >
          <strong>Lift out of service</strong>
          <span>Use the lift by the north entrance.</span>
        </div> */}

        <div>
          <img
            width="100%"
            src="/images/challenges/beginner/003-alt-text-content.jpeg"
            alt={draft?.label ?? ""}
          />
        </div>

        <fieldset className={styles.answers} disabled={completed || pending}>
          <legend>Which alt text works best here?</legend>
          {answers.map((answer) => (
            <label key={answer.id} className={styles.option}>
              <input
                type="radio"
                name={groupName}
                value={answer.id}
                checked={selected?.id === answer.id}
                onChange={() => setDraft(answer)}
              />
              <span>{answer.label}</span>
            </label>
          ))}
        </fieldset>
      </ChallengeArea>

      <ValidationPane
        handleValidate={handleValidate}
        disabled={completed || !selected}
        pending={pending}
      >
        <div role="status">
          <div key={validationCount} className={sharedStyle.results}>
            {saveFailed ? (
              <p>Could not save progress. Try validating again.</p>
            ) : savedAnswer ? (
              <>
                <span
                  className={
                    completed ? sharedStyle.passPill : sharedStyle.failPill
                  }
                >
                  {completed ? "Challenge completed" : "Try again"}
                </span>
                <p>{savedAnswer.feedback}</p>
              </>
            ) : (
              <p>Choose an answer, then select Validate.</p>
            )}
          </div>
        </div>
      </ValidationPane>
    </ChallengeAreaWrapper>
  );
}
