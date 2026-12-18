import type { ChallengeItem, ChallengeTier } from "../../types/challenge";
import SettingsIcon from "./assets/SettingsIcon";
import { NavLink } from "react-router-dom";
import {
  getChallengeCompletion,
  useChallengeStates,
} from "../../hooks/useChallengeStates";

import styles from "./Sidebar.module.css";
import NavItem from "./NavItem";
import HomeSVG from "./assets/HomeIcon";

const tiers: { level: ChallengeTier; label: string }[] = [
  { level: "beginner", label: "Beginner" },
  { level: "intermediate", label: "Intermediate" },
  { level: "advanced", label: "Advanced" },
];

export function SidebarNavigation({
  items,
  onNavigate,
}: {
  items: ChallengeItem[];
  onNavigate?: () => void;
}) {
  const [challengeStates] = useChallengeStates();

  return (
    <nav aria-label="Main navigation">
      <ul className={styles.navList}>
    <li>
      <NavLink
        to="/"
        end
        onClick={onNavigate}
        title="Dashboard"
        className={({ isActive }) =>
          `${styles.navLink} ${isActive ? styles.active : ""}`
        }
      >
        <div className={styles.labelWrapper}>
          <span className={styles.icon}>
            <HomeSVG />
          </span>
          <span className={styles.fullLabel}>Dashboard</span>
        </div>
      </NavLink>
    </li>
    <li>
      <NavLink
        to="/settings"
        end
        onClick={onNavigate}
        className={({ isActive }) =>
          `${styles.navLink} ${isActive ? styles.active : ""}`
        }
      >
        <span className={styles.icon}>
          <SettingsIcon />
        </span>
        <span className={styles.fullLabel}>Settings</span>
      </NavLink>
    </li>
        {tiers.map(({ level, label }) => {
          const challenges = items.filter((item) => item.level === level);

          return (
            <li key={level}>
              <details className={styles.details}>
                <summary className={styles.summary}>{label} Challenges</summary>
                <ul className={styles.navList}>
                  {challenges.length === 0 && (
                    <li className={styles.navLink}>No {level} challenges available</li>
                  )}
                  {challenges.map((item) => (
                    <NavItem
                      key={item.id}
                      item={item}
                      completion={getChallengeCompletion(challengeStates[item.id])}
                      onNavigate={onNavigate}
                    />
                  ))}
                </ul>
              </details>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

