import styles from "./endlessSite.module.scss";

// Each window is this much of the one around it. endlessSite.module.scss zooms by its inverse.
const STEP = 0.6;
// Enough that the innermost is still a dot after a whole loop of zooming.
const WINDOWS = 15;
const SCREENS = ["#1452ff", "#ff1a8c", "#ff7a0d"];
const LIGHTS = ["#ff5f57", "#febc2e", "#28c840"];

// The site showing the site showing the site, forever.
export function EndlessSite({ live }: { live: boolean }) {
  return (
    <svg
      viewBox="0 0 400 480"
      preserveAspectRatio="xMidYMid slice"
      className={`${styles.scene} ${live ? "" : styles.paused}`}
      aria-hidden
    >
      <g transform="translate(200 240)">
        <g className={styles.zoom}>
          {Array.from({ length: WINDOWS }, (_, i) => (
            <g key={i} transform={`scale(${STEP ** (i - 3)})`}>
              <rect x="-140" y="-104" width="280" height="208" rx="13" fill="#fff" />
              <path d="M-140 -91a13 13 0 0 1 13-13H127a13 13 0 0 1 13 13v9H-140Z" fill="#1b1d21" />
              {LIGHTS.map((color, k) => (
                <circle key={color} cx={-127 + k * 11} cy="-93" r="3.4" fill={color} />
              ))}
              <rect x="-84" y="-98" width="168" height="10" rx="5" fill="#3a3e45" />
              <text y="-90" fontSize="7.5" textAnchor="middle" fill="#fff">tamaghan.com</text>
              <rect x="-132" y="-76" width="264" height="172" rx="7" fill={SCREENS[i % SCREENS.length]} />
            </g>
          ))}
        </g>
      </g>
    </svg>
  );
}
