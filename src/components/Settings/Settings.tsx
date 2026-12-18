import { useState } from "react";
import { useChallengeStates } from "../../hooks/useChallengeStates";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import style from "./Settings.module.css";

export default function Settings() {
  useDocumentTitle("Settings: Accessibility Workshop");
  const [, setChallengeStates] = useChallengeStates();
  const [resetMessage, setResetMessage] = useState("");

  async function resetProgress() {
    if (
      !window.confirm("Reset all challenge progress? This cannot be undone.")
    ) {
      return;
    }

    const saved = await setChallengeStates({});
    setResetMessage(
      saved
        ? "Challenge progress reset."
        : "Could not reset saved challenge progress.",
    );
  }

  return (
    <div>
      <h1>Settings</h1>
      <section aria-labelledby="progress-settings">
        <h2 id="progress-settings">Challenge progress</h2>
        <p>Reset all saved pass and fail results in this browser.</p>
        <button type="button" onClick={resetProgress} className={style.button}>
          Reset all progress
        </button>
        <p role="status">{resetMessage}</p>
      </section>
    </div>
  );
}
