"use client";

import { useEffect, useRef, type ComponentType, type RefObject } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import {
  Bash, Bootstrap5, CPlusPlus, CSS3, Django, HTML5, Java, JavaScript, Linux, NodeJs, Python,
  React as ReactLogo, TypeScript,
} from "developer-icons";
import { FaApple, FaCamera, FaWindows } from "react-icons/fa";
import { SiRaspberrypi } from "react-icons/si";
import { useGallery, type RoomId } from "@/components/gallery/GalleryContext";
import { GlassCard } from "@/components/ui/Glass";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { BrowserScene, DesignScene, TerminalScene } from "./SkillScenes";
import styles from "./skills.module.scss";

interface Tag {
  label: string;
  Icon: ComponentType;
  color?: string;
  // Solid gold, and opens a hidden room.
  opens?: RoomId;
  // Silver, and links to another site.
  href?: string;
}

const STRENGTHS = [
  { Scene: BrowserScene, title: "Web Development", quip: "Works on my machine. And, surprisingly, on yours." },
  { Scene: DesignScene, title: "UI/UX Design", quip: "I will move it 2px to the left. Watch me." },
  { Scene: TerminalScene, title: "Node App Development", quip: "40 lines of code, 4,000 dependencies." },
];

// Seconds for one full loop: every row drifts at its own pace.
const ROWS: { seconds: number; startAt?: number; tags: Tag[] }[] = [
  {
    seconds: 80,
    tags: [
      { label: "TypeScript", Icon: TypeScript },
      { label: "Python", Icon: Python },
      { label: "Linux", Icon: Linux },
      { label: "React", Icon: ReactLogo },
      { label: "HTML", Icon: HTML5 },
      { label: "Raspbian", Icon: SiRaspberrypi, color: "#c51a4a" },
    ],
  },
  {
    seconds: 115,
    // Tags come in from the left, last one first, so phones show the gold and silver ones from the start.
    startAt: 0.11,
    tags: [
      { label: "Node.js", Icon: NodeJs },
      { label: "Java", Icon: Java },
      { label: "macOS", Icon: FaApple },
      { label: "CSS", Icon: CSS3 },
      { label: "Django", Icon: Django },
      { label: "Photography", Icon: FaCamera, opens: "photography" },
    ],
  },
  {
    seconds: 95,
    startAt: 0.14,
    tags: [
      { label: "JavaScript", Icon: JavaScript },
      { label: "Bash", Icon: Bash },
      { label: "Bootstrap", Icon: Bootstrap5 },
      { label: "C++", Icon: CPlusPlus },
      { label: "Windows", Icon: FaWindows, color: "#0078d4" },
      { label: "Rubik’s Cube", Icon: RubiksCube, href: "https://www.worldcubeassociation.org/persons/2016MAUR04" },
    ],
  },
];

// An even number, as the loop slides by exactly half the track; four keeps wide screens full.
const COPIES = 4;

const SPARKLES = 5;

const SHINE_MS = 1300;
const SHINE_GAP_MS = { min: 350, max: 1100 };

// Roughly how long, in seconds, a row takes to slow down or pick up again.
const GLIDE = 0.22;

// Drifts the rows. Pausing a CSS animation stops it dead, which jerks when the cursor crosses quickly.
function useDrift(ref: RefObject<HTMLDivElement | null>) {
  const onScreen = useInView(ref);
  const reduceMotion = useReducedMotion();
  // Outlives the effect, so a row picks up where it was when it comes back on screen.
  const drift = useRef(ROWS.map(({ startAt = 0 }) => ({ along: startAt, speed: 1 })));

  useEffect(() => {
    if (!ref.current || !onScreen || reduceMotion) return;
    const tracks = Array.from(ref.current.querySelectorAll<HTMLElement>("[data-track]"));
    let before = performance.now();
    let frame = requestAnimationFrame(function move(now) {
      const passed = Math.min(Math.max(now - before, 0) / 1000, 0.1);
      before = now;
      tracks.forEach((track, i) => {
        const row = drift.current[i];
        const target = track.matches(":hover, :has(:focus-visible)") ? 0 : 1;
        row.speed += (target - row.speed) * (1 - Math.exp(-passed / GLIDE));
        row.along = (row.along + (row.speed * passed) / ROWS[i].seconds) % 1;
        track.style.transform = `translate3d(${(row.along - 1) * 50}%, 0, 0)`;
      });
      frame = requestAnimationFrame(move);
    });
    // Tabbing can land on a tag that has drifted out of view, so its row slides to show it.
    const reveal = ({ target }: FocusEvent) => {
      const i = tracks.findIndex((track) => track.contains(target as Node));
      if (i < 0 || !(target as HTMLElement).matches(":focus-visible")) return;
      const tag = (target as HTMLElement).getBoundingClientRect();
      const off = tag.left + tag.width / 2 - window.innerWidth / 2;
      const along = drift.current[i].along - off / (tracks[i].offsetWidth / 2);
      drift.current[i].along = Math.min(Math.max(along, 0), 0.999);
    };
    const rows = ref.current;
    rows.addEventListener("focusin", reveal);
    return () => {
      cancelAnimationFrame(frame);
      rows.removeEventListener("focusin", reveal);
      tracks.forEach((track) => track.style.removeProperty("transform"));
    };
  }, [ref, onScreen, reduceMotion]);
}

// Sweeps a glint over a random visible tag, at random intervals, like a foil trading card.
function useRandomShine(ref: RefObject<HTMLDivElement | null>) {
  const onScreen = useInView(ref);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const rows = ref.current;
    if (!rows || !onScreen || reduceMotion) return;
    const tags = Array.from(rows.querySelectorAll<HTMLElement>("[data-tag]"));
    let last: HTMLElement | undefined;
    let timer: ReturnType<typeof setTimeout>;

    const shine = () => {
      const { left, width } = rows.getBoundingClientRect();
      const candidates = tags.filter((tag) => {
        const box = tag.getBoundingClientRect();
        const centre = (box.left + box.width / 2 - left) / width;
        return tag !== last && centre > 0.12 && centre < 0.88;
      });
      last = candidates[Math.floor(Math.random() * candidates.length)];
      last?.animate(
        { transform: ["translateX(-100%)", "translateX(100%)"] },
        { duration: SHINE_MS, easing: "cubic-bezier(0.4, 0, 0.3, 1)", pseudoElement: "::after" },
      );
      schedule();
    };
    const schedule = () => {
      const { min, max } = SHINE_GAP_MS;
      timer = setTimeout(shine, min + Math.random() * (max - min));
    };

    schedule();
    return () => clearTimeout(timer);
  }, [ref, onScreen, reduceMotion]);
}

// Three faces of nine stickers each, seen from a corner.
const CUBE_FACES = [
  { place: "matrix(0.866 0.5 -0.866 0.5 12 1.5)", stickers: "wywwwryww" },
  { place: "matrix(0.866 0.5 0 1 2.9 6.75)", stickers: "gggogbggo" },
  { place: "matrix(0.866 -0.5 0 1 12 12)", stickers: "rrbrrrwrr" },
];
const STICKERS: Record<string, string> = { w: "#fff", y: "#ffd500", r: "#e0262b", o: "#ff6a00", g: "#00a651", b: "#0a5bd6" };

function RubiksCube() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      {CUBE_FACES.map(({ place, stickers }) => (
        <g key={place} transform={place}>
          <rect width="10.5" height="10.5" fill="#15171a" />
          {[...stickers].map((color, i) => (
            <rect key={i} x={0.4 + (i % 3) * 3.4} y={0.4 + Math.floor(i / 3) * 3.4} width="2.9" height="2.9" rx="0.5" fill={STICKERS[color]} />
          ))}
        </g>
      ))}
    </svg>
  );
}

interface MetalTagProps {
  tag: Tag;
  // Only the first of the looping copies can be reached with a keyboard.
  reachable: boolean;
}

function MetalTag({ tag: { label, Icon, opens, href }, reachable }: MetalTagProps) {
  const { enter } = useGallery();
  const tabIndex = reachable ? undefined : -1;
  const face = (
    <span className={styles.tag}>
      <span className={styles.icon}><Icon /></span>
      {label}
    </span>
  );

  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={`${styles.metal} ${styles.silver} ${styles.pop}`} tabIndex={tabIndex}>
        {face}
      </a>
    );
  }
  return (
    <button type="button" className={`${styles.metal} ${styles.gold} ${styles.pop}`} onClick={() => opens && enter(opens)} tabIndex={tabIndex}>
      {face}
      {Array.from({ length: SPARKLES }, (_, i) => <i key={i} className={styles.sparkle} aria-hidden />)}
    </button>
  );
}

export function Skills() {
  const rowsRef = useRef<HTMLDivElement>(null);
  useDrift(rowsRef);
  useRandomShine(rowsRef);
  const onScreen = useInView(rowsRef);

  return (
    <Section id="skills" title="Skills" icon="fas fa-code" index="0004">
      <ul className={styles.strengths}>
        {STRENGTHS.map(({ Scene, title, quip }, i) => (
          <li key={title}>
            <Reveal delay={i * 0.12} className={styles.cell}>
              <GlassCard className={styles.strength}>
                <Scene />
                <h3>{title}</h3>
                <p>{quip}</p>
              </GlassCard>
            </Reveal>
          </li>
        ))}
      </ul>

      <Reveal>
        <div ref={rowsRef} className={`${styles.rows} ${onScreen ? styles.lit : ""}`}>
          {ROWS.map(({ seconds, tags }) => (
            <div key={seconds} className={styles.row}>
              <ul className={styles.track} data-track>
                {Array.from({ length: COPIES }, (_, copy) =>
                  tags.map((tag) => {
                    const { label, Icon, color, opens, href } = tag;
                    return (
                    <li key={`${label}-${copy}`} className={copy > 0 ? styles.copy : undefined} aria-hidden={copy > 0}>
                      {opens || href ? (
                        <MetalTag tag={tag} reachable={copy === 0} />
                      ) : (
                        <span className={`${styles.tag} ${styles.pop}`} data-tag>
                          <span className={styles.icon} style={color ? { color } : undefined}><Icon /></span>
                          {label}
                        </span>
                      )}
                    </li>
                    );
                  }),
                )}
              </ul>
            </div>
          ))}
        </div>
      </Reveal>
    </Section>
  );
}
