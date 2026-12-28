import { ThemeIcon } from "./ThemeIcon";
import styles from "./themeSwitch.module.scss";

// Both states come from the theme class on <html>, so it is right before React has loaded.
export function ThemeSwitch({ onToggle }: { onToggle: () => void }) {
  return (
    <button type="button" className={styles.switch} onClick={onToggle} aria-label="Toggle dark mode">
      <span className={styles.track}>
        <span className={styles.knob}>
          <ThemeIcon id="switch-bite" size={18} />
        </span>
      </span>
    </button>
  );
}
