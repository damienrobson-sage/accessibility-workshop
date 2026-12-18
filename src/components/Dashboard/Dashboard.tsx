import { CHALLENGES } from "../../challenges/challenges";
import {
  getChallengeCompletion,
  useChallengeStates,
} from "../../hooks/useChallengeStates";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import type { ChallengeTier } from "../../types/challenge";
import styles from "./Dashboard.module.css";

const tierLabels: Record<ChallengeTier, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

export default function Dashboard() {
  useDocumentTitle("Dashboard: Accessibility Workshop");
  const [challengeStates] = useChallengeStates();

  return (
    <div>
      <h1>Dashboard</h1>
      <p>
        Accessibility Workshop is an interactive training space for building
        more accessible websites. Pick a challenge, try a solution, and validate
        your work to see how it measures up against accessibility criteria.
      </p>
      <section aria-labelledby="challenge-progress">
        <h2 id="challenge-progress">Challenge progress</h2>
        <ul className={styles.trackers}>
          {Object.entries(tierLabels).map(([tier, label]) => {
            const challenges = CHALLENGES.filter(({ level }) => level === tier);
            const total = challenges.length;
            const passed = challenges.filter(
              ({ id }) => getChallengeCompletion(challengeStates[id]) === true,
            ).length;
            const failed = challenges.filter(
              ({ id }) => getChallengeCompletion(challengeStates[id]) === false,
            ).length;

            return (
              <li key={tier} className={styles.tracker}>
                <h3 id={`progress-${tier}`}>{label}</h3>
                {total > 0 ? (
                  <>
                    <progress
                      aria-labelledby={`progress-${tier}`}
                      max={total}
                      value={passed}
                    />
                    <p>
                      {passed} of {total} passed
                    </p>
                    <p>
                      {failed} failed · {total - passed - failed} unattempted
                    </p>
                  </>
                ) : (
                  <p>No challenges available</p>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
