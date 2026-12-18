import { useEffect, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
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
import styles from "./001-async-form.module.css";

const scenarios = [
  { id: "errors", title: "Missing or invalid details", repair: "Focus a linked error summary and associate each message with its field" },
  { id: "pending", title: "Request in progress", repair: "Announce the request, keep focus on Submit, and block duplicate submissions" },
  { id: "failure", title: "Request fails", repair: "Announce the failure, keep the details, and allow a retry" },
] as const;

type Scenario = (typeof scenarios)[number]["id"];
type Checks = Record<Scenario, boolean>;
type Phase = "idle" | "pending" | "failure" | "success";
type Field = "name" | "email";

const emptyChecks: Checks = { errors: false, pending: false, failure: false };
const fields = [
  { id: "name", label: "Name", type: "text", error: "Enter your name." },
  { id: "email", label: "Email", type: "email", error: "Enter a valid email address." },
] as const;

const messages: Record<Phase, string> = {
  idle: "",
  pending: "Sending booking request.",
  failure: "The booking request failed. Try again.",
  success: "Booking request received.",
};

function readChecks(value: unknown): Checks {
  if (!value || typeof value !== "object") return emptyChecks;
  const checks = value as Partial<Checks>;
  return {
    errors: checks.errors === true,
    pending: checks.pending === true,
    failure: checks.failure === true,
  };
}

export default function AsyncFormChallenge() {
  useDocumentTitle("Challenge A-001: Accessibility Workshop");
  const id = useId();
  const [state, validate] = useChallengeAttempt("a-001-async-form");
  const attempt = typeof state === "object" ? state : undefined;
  const completed = getChallengeCompletion(state) === true;
  const savedRepairs = readChecks(attempt?.data?.repairs);
  const savedResults = readChecks(attempt?.data?.checks);
  const [draft, setDraft] = useState<Checks>();
  const repairs = completed ? savedRepairs : (draft ?? savedRepairs);
  const [validating, setValidating] = useState(false);
  const [feedback, setFeedback] = useState({ text: "", count: 0 });
  const [invalid, setInvalid] = useState<Field[]>([]);
  const [phase, setPhase] = useState<Phase>("idle");
  const [simulateFailure, setSimulateFailure] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const nameInput = useRef<HTMLInputElement>(null);
  const emailInput = useRef<HTMLInputElement>(null);
  const submit = useRef<HTMLButtonElement>(null);
  const summary = useRef<HTMLDivElement>(null);
  const status = useRef<HTMLParagraphElement>(null);
  const unannouncedStatus = useRef<HTMLParagraphElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const requestCount = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function finishRequest(failed: boolean) {
    window.clearTimeout(timer.current);
    timer.current = undefined;
    setPhase(failed ? "failure" : "success");
    if (failed && !repairs.failure) form.current?.reset();
  }

  function submitBooking(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (timer.current !== undefined && repairs.pending) return;

    const errors: Field[] = [];
    if (!nameInput.current?.value.trim()) errors.push("name");
    if (!emailInput.current?.validity.valid) errors.push("email");

    // Render the summary before moving focus to it.
    flushSync(() => {
      setInvalid(errors);
      setPhase(errors.length ? "idle" : "pending");
    });
    if (errors.length) {
      if (repairs.errors) summary.current?.focus();
      return;
    }

    if (!repairs.pending) unannouncedStatus.current?.focus();
    requestCount.current += 1;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => finishRequest(simulateFailure), 900);
  }

  function runChecks(): Checks {
    const bookingForm = form.current;
    const name = nameInput.current;
    const email = emailInput.current;
    const button = submit.current;
    if (!bookingForm || !name || !email || !button) return emptyChecks;

    const previousFocus = document.activeElement;
    const originalName = name.value;
    const originalEmail = email.value;
    const originalRequestCount = requestCount.current;
    const liveMessage = (expected: Phase) =>
      status.current?.getAttribute("role") === "status" &&
      status.current.textContent === messages[expected];

    try {
      name.value = "";
      email.value = "";
      button.focus();
      bookingForm.requestSubmit(button);
      const errors =
        document.activeElement === summary.current &&
        fields.every(({ id: field, error }) => {
          const input = field === "name" ? name : email;
          const link = summary.current?.querySelector<HTMLAnchorElement>(`a[data-field="${field}"]`);
          link?.click();
          return (
            link?.hash === `#${input.id}` &&
            document.activeElement === input &&
            input.getAttribute("aria-invalid") === "true" &&
            document.getElementById(input.getAttribute("aria-describedby") ?? "")?.textContent === error
          );
        });

      name.value = "Sample Visitor";
      email.value = "visitor@example.com";
      button.focus();
      const count = requestCount.current;
      bookingForm.requestSubmit(button);
      const announcedPending = liveMessage("pending");
      const retainedFocus = document.activeElement === button;
      bookingForm.requestSubmit(button);
      const pending =
        announcedPending && retainedFocus &&
        button.getAttribute("aria-disabled") === "true" &&
        requestCount.current === count + 1;

      flushSync(() => finishRequest(true));
      const canRetry =
        liveMessage("failure") &&
        name.value === "Sample Visitor" &&
        email.value === "visitor@example.com" &&
        button.getAttribute("aria-disabled") !== "true";
      const beforeRetry = requestCount.current;
      if (canRetry) bookingForm.requestSubmit(button);
      return { errors, pending, failure: canRetry && requestCount.current === beforeRetry + 1 };
    } finally {
      window.clearTimeout(timer.current);
      timer.current = undefined;
      requestCount.current = originalRequestCount;
      name.value = originalName;
      email.value = originalEmail;
      flushSync(() => {
        setInvalid(invalid);
        setPhase(phase);
      });
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    }
  }

  async function handleValidate() {
    if (completed || validating || timer.current !== undefined) return;
    setValidating(true);
    const result = await validate(() => {
      const checks = runChecks();
      return {
        passed: Object.values(checks).every(Boolean),
        data: { repairs, checks },
      };
    });
    setValidating(false);
    if (result !== null) setDraft(undefined);
    const text = result === null
      ? "Could not save progress. Try validating again."
      : result === undefined || result.passed
        ? "Challenge completed. All three scenarios passed."
        : "Some scenarios still need work. Review the results below.";
    setFeedback((previous) => ({ text, count: previous.count + 1 }));
  }

  return (
    <ChallengeAreaWrapper>
      <ChallengeArea>
        <p>
          Repair a booking form so people can find errors, follow a request in
          progress, and retry when it fails. Enable repairs and try the form
          with a keyboard before validating all three scenarios.
        </p>

        <fieldset className={styles.group} disabled={completed || validating || phase === "pending"}>
          <legend>Form repairs</legend>
          {scenarios.map(({ id: scenario, repair }) => (
            <label key={scenario} className={styles.option}>
              <input
                type="checkbox"
                checked={repairs[scenario]}
                onChange={(event) => setDraft({ ...repairs, [scenario]: event.target.checked })}
              />
              {repair}
            </label>
          ))}
        </fieldset>

        <h2>Booking form demo</h2>
        <label className={styles.option}>
          <input
            type="checkbox"
            checked={simulateFailure}
            disabled={phase === "pending" || validating}
            onChange={(event) => setSimulateFailure(event.target.checked)}
          />
          Simulate a failed request
        </label>
        <form ref={form} className={styles.form} noValidate onSubmit={submitBooking}>
          {invalid.length > 0 && (
            <div className={styles.summary} ref={summary} tabIndex={-1}>
              <h3>Check your details</h3>
              <ul>
                {fields.filter(({ id: field }) => invalid.includes(field)).map(({ id: field, error }) => (
                  <li key={field}>
                    {repairs.errors ? (
                      <a data-field={field} href={`#${id}-${field}`} onClick={(event) => {
                        event.preventDefault();
                        (field === "name" ? nameInput : emailInput).current?.focus();
                      }}>{error}</a>
                    ) : error}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {fields.map(({ id: field, label, type, error }) => {
            const hasError = invalid.includes(field);
            return (
              <label className={styles.field} key={field}>
                {label} (required)
                <input
                  ref={field === "name" ? nameInput : emailInput}
                  id={`${id}-${field}`}
                  type={type}
                  required
                  aria-invalid={repairs.errors && hasError ? true : undefined}
                  aria-describedby={repairs.errors && hasError ? `${id}-${field}-error` : undefined}
                />
                {repairs.errors && hasError && <span id={`${id}-${field}-error`}>{error}</span>}
              </label>
            );
          })}
          <button ref={submit} type="submit" aria-disabled={phase === "pending" && repairs.pending ? true : undefined}>
            Submit booking
          </button>
          <p ref={status} role="status">
            {((phase === "pending" && repairs.pending) ||
              (phase === "failure" && repairs.failure) ||
              phase === "success") && messages[phase]}
          </p>
          <p ref={unannouncedStatus} tabIndex={-1}>
            {((phase === "pending" && !repairs.pending) ||
              (phase === "failure" && !repairs.failure)) && messages[phase]}
          </p>
        </form>
      </ChallengeArea>

      <ValidationPane handleValidate={handleValidate} disabled={completed || phase === "pending"} pending={validating}>
        <div className={sharedStyle.results}>
          <div role="status">
            <p key={feedback.count}>
              {feedback.text || (completed ? "Challenge completed. All three scenarios passed." : "Select Validate to check the form.")}
            </p>
          </div>
          {attempt && (
            <ul>
              {scenarios.map(({ id: scenario, title }) => (
                <li key={scenario}>{title}: {savedResults[scenario] ? "Passed" : "Needs work"}</li>
              ))}
            </ul>
          )}
        </div>
      </ValidationPane>
    </ChallengeAreaWrapper>
  );
}
