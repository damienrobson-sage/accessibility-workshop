import type { ChallengeItem } from "../../types/challenge";
import styles from "./Sidebar.module.css";
import { SidebarNavigation } from "./SidebarNavigation";

export default function Sidebar({ items }: { items: ChallengeItem[] }) {
  return (
    <aside className={styles.sidebar}>
      <SidebarNavigation items={items} />
    </aside>
  );
}
