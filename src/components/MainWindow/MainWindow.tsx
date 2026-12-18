import { Link, Outlet } from "react-router-dom";
import type { ChallengeItem } from "../../types/challenge";
import styles from "./MainWindow.module.css";

interface MainWindowProps {
  activeChallenge?: ChallengeItem;
  previousChallenge?: ChallengeItem;
  nextChallenge?: ChallengeItem;
}

export default function MainWindow({
  activeChallenge,
  previousChallenge,
  nextChallenge,
}: MainWindowProps) {
  return (
    <main className={styles.mainWindow}>
      <div className={styles.teachingArea}>
        <div key={activeChallenge?.id} className={styles.contentBox}>
          <Outlet />
        </div>
      </div>

      {activeChallenge && (
        <footer>
          <nav className={styles.footer} aria-label="Challenge navigation">
            <Link to="/">Dashboard</Link>
            <div className={styles.pagination}>
              <ChallengePageLink label="Previous challenge" challenge={previousChallenge} />
              <ChallengePageLink label="Next challenge" challenge={nextChallenge} />
            </div>
          </nav>
        </footer>
      )}
    </main>
  );
}

function ChallengePageLink({
  label,
  challenge,
}: {
  label: string;
  challenge?: ChallengeItem;
}) {
  return challenge ? (
    <Link to={challenge.path}>
      {label}: {challenge.title}
    </Link>
  ) : (
    <span className={styles.unavailable}>{label} unavailable</span>
  );
}
