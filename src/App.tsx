import { useState, useSyncExternalStore } from "react";
import {
  BrowserRouter,
  matchPath,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";

import Header from "./components/Header/Header";
import Sidebar from "./components/Sidebar/Sidebar";
import MainWindow from "./components/MainWindow/MainWindow";

import styles from "./App.module.css";
import { CHALLENGES } from "./challenges/challenges";
import { useDocumentTitle } from "./hooks/useDocumentTitle";
import Dashboard from "./components/Dashboard/Dashboard";
import Settings from "./components/Settings/Settings";

const mobileQuery = "(max-width: 767px)";

function subscribeToMobileLayout(onChange: () => void) {
  const media = window.matchMedia(mobileQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function isMobileLayout() {
  return window.matchMedia(mobileQuery).matches;
}

function AppShell() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const isMobile = useSyncExternalStore(
    subscribeToMobileLayout,
    isMobileLayout,
  );
  useDocumentTitle("Accessibility Workshop");

  const activeChallenge = CHALLENGES.find((item) =>
    matchPath(item.path, pathname),
  );
  const tierChallenges = activeChallenge
    ? CHALLENGES.filter(({ level }) => level === activeChallenge.level)
    : [];
  const challengeIndex = tierChallenges.findIndex(
    ({ id }) => id === activeChallenge?.id,
  );

  return (
    <div className={styles.appShell}>
      <Header title={"Accessibility Workshop"} />

      <div className={styles.bodyWrapper}>
        <Sidebar
          items={CHALLENGES}
          isOpen
          isMobileOpen={isMobile && isMobileMenuOpen}
          isInert={isMobile && !isMobileMenuOpen}
          onCloseMobile={() => setIsMobileMenuOpen(false)}
        />

        <Routes>
          <Route
            path="/"
            element={
              <MainWindow
                activeChallenge={activeChallenge}
                previousChallenge={tierChallenges[challengeIndex - 1]}
                nextChallenge={tierChallenges[challengeIndex + 1]}
              />
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="settings" element={<Settings />} />
            {CHALLENGES.map((challenge) => {
              const ChallengeComponent = challenge.component;
              return (
                <Route
                  key={challenge.id}
                  path={challenge.path.replace(/^\//, "")}
                  element={
                    <>
                      <div className={styles.challengeHeading}>
                        <h1>
                          {challenge.shortLabel}: {challenge.title}
                        </h1>
                        <span className={styles.categoryPill}>
                          {challenge.category}
                        </span>
                      </div>
                      <ChallengeComponent />
                    </>
                  }
                />
              );
            })}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
