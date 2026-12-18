import { useId, useRef, useState } from "react";
import type { ChallengeItem } from "../../types/challenge";
import { SidebarNavigation } from "../Sidebar/SidebarNavigation";
import styles from "./Header.module.css";

export default function MobileNavigation({ items }: { items: ChallengeItem[] }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const trigger = useRef<HTMLButtonElement>(null);

  function close() {
    setOpen(false);
    trigger.current?.focus();
  }

  return (
    <div
      className={styles.mobileNavigation}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.preventDefault();
          close();
        }
      }}
    >
      <button
        ref={trigger}
        type="button"
        className={styles.toggleButton}
        aria-controls={panelId}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        Menu
      </button>
      <div id={panelId} className={styles.mobilePanel} hidden={!open}>
        <SidebarNavigation items={items} onNavigate={close} />
      </div>
    </div>
  );
}
