import type { ChallengeItem } from "../../types/challenge";
import MobileNavigation from "./MobileNavigation";
import styles from "./Header.module.css";

interface HeaderProps {
  title: string;
  navigationItems: ChallengeItem[];
}

export default function Header({ title, navigationItems }: HeaderProps) {
  return (
    <header className={styles.header}>
      <h1 className={styles.title}>{title}</h1>
      <MobileNavigation items={navigationItems} />
    </header>
  );
}
