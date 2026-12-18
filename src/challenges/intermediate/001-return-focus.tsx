import { useId, useRef, useState } from "react";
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
import sharedChallengeStyle from "../challenge.module.css";

type FocusTarget = "opener" | "heading";

function explainResult(passed: boolean) {
  return passed
    ? "Challenge completed. Returning focus to the opening button lets keyboard users continue from where they left off."
    : "Try again. Focusing the demo heading moves the user away from the button they were using.";
}

export default function ReturnFocusChallenge() {
  useDocumentTitle("Challenge I-001: Accessibility Workshop");
  const [state, validate] = useChallengeAttempt("i-001-return-focus");
  const [draftTarget, setDraftTarget] = useState<FocusTarget>();
  const [pending, setPending] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [validationCount, setValidationCount] = useState(0);
  const [demoFeedback, setDemoFeedback] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const demoHeading = useRef<HTMLHeadingElement>(null);
  const dialogTitleId = useId();
  const targetName = useId();

  const completion = getChallengeCompletion(state);
  const completed = completion === true;
  const savedTarget =
    typeof state === "object" ? state?.data?.focusTarget : undefined;
  const initialTarget =
    savedTarget === "opener" || savedTarget === "heading"
      ? savedTarget
      : undefined;
  const focusTarget = completed
    ? initialTarget
    : (draftTarget ?? initialTarget);

  function restoreFocus() {
    const destination =
      focusTarget === "opener" ? opener.current : demoHeading.current;
    destination?.focus();
    setDemoFeedback(
      document.activeElement === opener.current
        ? "Focus returned to “Open dialog”."
        : "Focus moved to the “Dialog demo” heading.",
    );
  }

  async function handleValidate() {
    if (!focusTarget || completed || pending) return;

    setPending(true);
    const result = await validate(() => ({
      passed: focusTarget === "opener",
      data: { focusTarget },
    }));
    setPending(false);
    setSaveFailed(result === null);
    setValidationCount((count) => count + 1);
    if (result !== null) setDraftTarget(undefined);
  }

  return (
    <ChallengeAreaWrapper>
      <ChallengeArea>
        <p>
          When this dialog closes, focus goes to the demo heading by default.
          Choose where focus should go instead, try it with your keyboard, then
          validate your choice.
        </p>

        <fieldset disabled={completed || pending}>
          <legend>Where should focus go when the dialog closes?</legend>
          <label>
            <input
              type="radio"
              name={targetName}
              value="heading"
              checked={focusTarget === "heading"}
              onChange={() => setDraftTarget("heading")}
            />
            The “Dialog demo” heading
          </label>
          <br />
          <label>
            <input
              type="radio"
              name={targetName}
              value="opener"
              checked={focusTarget === "opener"}
              onChange={() => setDraftTarget("opener")}
            />
            The “Open dialog” button
          </label>
        </fieldset>

        <h2 ref={demoHeading} tabIndex={-1}>
          Dialog demo
        </h2>
        <button
          ref={opener}
          type="button"
          onClick={() => {
            setDemoFeedback("");
            dialog.current?.showModal();
          }}
        >
          Open dialog
        </button>
        <p role="status">{demoFeedback}</p>

        <dialog
          ref={dialog}
          aria-labelledby={dialogTitleId}
          onClose={restoreFocus}
        >
          <h3 id={dialogTitleId}>Example dialog</h3>
          <p>Press Escape or activate Close, then check where focus lands.</p>
          <form method="dialog">
            <button type="submit">Close</button>
          </form>
        </dialog>
      </ChallengeArea>

      <ValidationPane
        handleValidate={handleValidate}
        disabled={completed || !focusTarget}
        pending={pending}
      >
        <div id="results" className={sharedChallengeStyle.results}>
          {validationCount > 0 &&
            (completed ? (
              <span className={sharedChallengeStyle.passPill}>
                Correct <span aria-hidden="true">✔</span>
              </span>
            ) : (
              <span className={sharedChallengeStyle.failPill}>
                Incorrect <span aria-hidden="true">✘</span>
              </span>
            ))}

          <p>
            {saveFailed
              ? "Could not save progress. Try validating again."
              : completion === undefined
                ? "Choose a focus destination to begin."
                : explainResult(completion)}
          </p>
        </div>
      </ValidationPane>
    </ChallengeAreaWrapper>
  );
}
