import type { ChallengeItem } from "../../types/challenge";
import SettingsIcon from "./assets/SettingsIcon";
import { NavLink } from "react-router-dom";
import {
  getChallengeCompletion,
  useChallengeStates,
} from "../../hooks/useChallengeStates";

import styles from "./Sidebar.module.css";
import NavItem from "./NavItem";
import HomeSVG from "./assets/HomeIcon";

interface SidebarProps {
  items: ChallengeItem[];
  isOpen: boolean;
  isMobileOpen: boolean;
  isInert: boolean;
  onCloseMobile: () => void;
}

export default function Sidebar({
  items,
  isOpen,
  isMobileOpen,
  isInert,
  onCloseMobile,
}: SidebarProps) {
  const sidebarClasses = [
    styles.sidebar,
    isOpen ? styles.expanded : styles.collapsed,
    isMobileOpen ? styles.mobileOpen : "",
  ]
    .filter(Boolean)
    .join(" ");

  const beginnerChallenges = items.filter((item) => item.level === "beginner");
  const intermediateChallenges = items.filter(
    (item) => item.level === "intermediate",
  );
  const advancedChallenges = items.filter((item) => item.level === "advanced");

  const [challengeStates] = useChallengeStates();

  return (
    <>
      {isMobileOpen && (
        <div
          className={styles.backdrop}
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside className={sidebarClasses} inert={isInert}>
        <nav id="main-navigation" aria-label="Main navigation">
          <ul className={styles.navList}>
            <li key="dashboard">
              <NavLink
                to="/"
                end
                onClick={onCloseMobile}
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
                onClick={onCloseMobile}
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

            <details className={styles.details}>
              <summary className={styles.summary}>Beginner Challenges</summary>
              <ul className={styles.navList}>
                {beginnerChallenges.length === 0 && (
                  <li className={styles.navLink}>
                    No beginner challenges available
                  </li>
                )}
                {beginnerChallenges.map((item) => (
                  <NavItem
                    key={item.id}
                    item={item}
                    completion={getChallengeCompletion(challengeStates[item.id])}
                    onCloseMobile={onCloseMobile}
                  />
                ))}
              </ul>
            </details>

            <details className={styles.details}>
              <summary className={styles.summary}>
                Intermediate Challenges
              </summary>
              <ul className={styles.navList}>
                {intermediateChallenges.length === 0 && (
                  <li className={styles.navLink}>
                    No intermediate challenges available
                  </li>
                )}
                {intermediateChallenges.map((item) => (
                  <NavItem
                    key={item.id}
                    item={item}
                    completion={getChallengeCompletion(challengeStates[item.id])}
                    onCloseMobile={onCloseMobile}
                  />
                ))}
              </ul>
            </details>

            <details className={styles.details}>
              <summary className={styles.summary}>Advanced Challenges</summary>
              <ul className={styles.navList}>
                {advancedChallenges.length === 0 && (
                  <li className={styles.navLink}>
                    No advanced challenges available
                  </li>
                )}
                {advancedChallenges.map((item) => (
                  <NavItem
                    key={item.id}
                    item={item}
                    completion={getChallengeCompletion(challengeStates[item.id])}
                    onCloseMobile={onCloseMobile}
                  />
                ))}
              </ul>
            </details>
          </ul>
        </nav>
      </aside>
    </>
  );
}
