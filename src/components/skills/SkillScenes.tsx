"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import styles from "./skillScenes.module.scss";

function Pointer({ name }: { name?: string }) {
  return (
    <>
      <svg viewBox="0 0 16 18" className={styles.arrow}>
        <path d="M1.5 1.2 14.2 9.6 8.3 10.7 5.2 16.2Z" />
      </svg>
      {name && <span className={styles.name}>{name}</span>}
    </>
  );
}

// A page that rearranges itself while its window is dragged from desktop to phone width and back.
export function BrowserScene() {
  const ref = useRef<HTMLDivElement>(null);
  const live = useInView(ref);

  return (
    <div ref={ref} className={`${styles.scene} ${styles.web}`} data-live={live} aria-hidden>
      <div className={styles.browser}>
        <div className={styles.bar}>
          <span className={styles.lights} />
          <span className={styles.size}>
            <span>1440px</span>
            <span>375px</span>
          </span>
        </div>
        <div className={styles.page}>
          <span className={styles.hero} />
          <span className={styles.copy}><i /><i /><i /><b /></span>
          <span className={styles.block} />
          <span className={styles.block} />
          <span className={styles.block} />
        </div>
        <span className={styles.resizer}>
          <svg viewBox="0 0 22 12"><path d="M1 6 6 1.4V4.6H16V1.4L21 6 16 10.6V7.4H6V10.6Z" /></svg>
        </span>
      </div>
    </div>
  );
}

// A design canvas: the pointer lines a button up, resizes it, then can't settle on a colour.
export function DesignScene() {
  const ref = useRef<HTMLDivElement>(null);
  const live = useInView(ref);

  return (
    <div ref={ref} className={`${styles.scene} ${styles.canvas}`} data-live={live} aria-hidden>
      <span className={styles.guide} />
      <span className={styles.button}>
        Primary
        <span className={styles.selection}>
          <span className={styles.note}><span>2px off</span><span>Perfect</span></span>
        </span>
      </span>
      <span className={styles.swatches}><i /><i /><i /></span>
      <span className={styles.pointer}><Pointer name="Tamaghan" /></span>
    </div>
  );
}

interface Command {
  type: string;
  output: { text: string; tone?: "good" | "dim" }[];
}

const COMMANDS: Command[] = [
  {
    type: "npm install",
    output: [
      { text: "added 4,000 packages in 9s", tone: "dim" },
      { text: "found 0 vulnerabilities", tone: "good" },
    ],
  },
  {
    type: "npm test",
    output: [
      { text: "✓ 42 passed", tone: "good" },
      { text: "✓ first try, honest", tone: "good" },
    ],
  },
  {
    type: "npm run dev",
    output: [{ text: "➜ http://localhost:3000", tone: "good" }],
  },
];

const TYPE_MS = 75;
const RUN_MS = 1000;
const LINE_MS = 380;
const REST_MS = 1300;
const END_MS = 3400;

// How much of the session is on screen: whole commands, then letters and output lines of the current one.
interface Progress {
  command: number;
  letters: number;
  lines: number;
}

const START: Progress = { command: 0, letters: 0, lines: 0 };
const last = COMMANDS.length - 1;
const FINISHED: Progress = {
  command: last,
  letters: COMMANDS[last].type.length,
  lines: COMMANDS[last].output.length,
};

function next(now: Progress): { after: number; then: Progress } {
  const { type, output } = COMMANDS[now.command];
  if (now.letters < type.length) return { after: TYPE_MS, then: { ...now, letters: now.letters + 1 } };
  if (now.lines < output.length) {
    return { after: now.lines === 0 ? RUN_MS : LINE_MS, then: { ...now, lines: now.lines + 1 } };
  }
  if (now.command < last) return { after: REST_MS, then: { command: now.command + 1, letters: 0, lines: 0 } };
  return { after: END_MS, then: START };
}

export function TerminalScene() {
  const ref = useRef<HTMLDivElement>(null);
  const live = useInView(ref);
  const still = useReducedMotion();
  const [progress, setProgress] = useState(START);

  useEffect(() => {
    if (still) {
      setProgress(FINISHED);
      return;
    }
    if (!live) return;
    const { after, then } = next(progress);
    const timer = setTimeout(() => setProgress(then), after);
    return () => clearTimeout(timer);
  }, [progress, live, still]);

  const running = progress.lines === 0 && progress.letters === COMMANDS[progress.command].type.length;

  return (
    <div ref={ref} className={`${styles.scene} ${styles.terminal}`} data-live={live} aria-hidden>
      <div className={styles.bar}>
        <span className={styles.lights} />
        <span className={styles.shell}>zsh</span>
      </div>
      <div className={styles.output}>
        {COMMANDS.slice(0, progress.command + 1).map(({ type, output }, i) => {
          const current = i === progress.command;
          return (
            <div key={type}>
              <p>
                <span className={styles.prompt}>$ </span>
                {current ? type.slice(0, progress.letters) : type}
                {current && progress.lines === 0 && !running && <span className={styles.caret} />}
              </p>
              {output.slice(0, current ? progress.lines : undefined).map(({ text, tone }) => (
                <p key={text} className={tone && styles[tone]}>{text}</p>
              ))}
              {current && running && <p className={styles.progress}><span /></p>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
