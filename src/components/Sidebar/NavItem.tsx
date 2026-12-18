import { NavLink } from "react-router-dom";
import type { ChallengeCompletion, ChallengeItem } from "../../types/challenge";

import styles from "./Sidebar.module.css";

export default function NavItem({
  item,
  completion,
  onCloseMobile,
}: {
  item: ChallengeItem;
  completion: ChallengeCompletion;
  onCloseMobile: () => void;
}) {
  const visualState =
    completion === true ? "passed" : completion === false ? "failed" : "unknown";

  const tier = item.level.charAt(0).toUpperCase() + item.level.slice(1);
  const result = visualState === "passed" ? "Passed" : visualState === "failed" ? "Failed" : "Not attempted";
  const ariaLabel = `${tier} challenge ${item.shortLabel}: ${item.title}. Completion state: ${result}.`;

  return (
    <li>
      <NavLink
        to={item.path}
        onClick={onCloseMobile}
        title={item.title}
        end
        className={({ isActive }) =>
          `${styles.navLink} ${isActive ? styles.active : ""}`
        }
        aria-label={ariaLabel}
      >
        <div className={styles.labelWrapper}>
          <span
            className={`${styles.challengeState} ${styles[visualState]}`}
            aria-hidden="true"
          >
            {visualState === "passed"
              ? "✓"
              : visualState === "failed"
                ? "✘"
                : "?"}
          </span>
          <span className={styles.fullLabel}>{item.title}</span>
        </div>
      </NavLink>
    </li>
  );
}
