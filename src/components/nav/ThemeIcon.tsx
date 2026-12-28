import styles from "./themeIcon.module.scss";

// A sun that turns into a moon with the theme class on <html>. Each one on a page needs its own id.
export function ThemeIcon({ id, size }: { id: string; size: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden>
      <mask id={id}>
        <rect width="24" height="24" fill="#fff" />
        <circle cx="17" cy="7" r="7.5" fill="#000" className={styles.bite} />
      </mask>
      <circle cx="12" cy="12" r="8.5" fill="currentColor" mask={`url(#${id})`} className={styles.disc} />
      <path
        d="M12 1.8v2.4M12 19.8v2.4M1.8 12h2.4M19.8 12h2.4M4.8 4.8l1.7 1.7M17.5 17.5l1.7 1.7M4.8 19.2l1.7-1.7M17.5 6.5l1.7-1.7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        className={styles.rays}
      />
    </svg>
  );
}
