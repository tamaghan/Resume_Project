"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import dynamic from "next/dynamic";
import { About } from "@/components/sections/About";
import { Backdrop } from "@/components/ui/Backdrop";
import { isHandheld, whenIdle } from "@/components/ui/device";
import { placeOnPage } from "@/components/ui/pageLayout";
import type { ScramblePhase } from "@/components/ui/ScrambleText";
import { DOCK_AT } from "./constants";
import styles from "./hero.module.scss";

const MacBookCanvas = dynamic(() => import("./MacBookCanvas"), { ssr: false });

const NAME = ["TAMAGHAN", "MAURYA"];
const NAME_LANDS_MS = 600;
const LETTER_COUNT = NAME.join("").length;
// How far into the runway the title leaves on handhelds.
const TITLE_LEAVES_AT = 0.06;

const inOrder = (order: number) => ({ "--order": order }) as CSSProperties;

interface LetterProps {
  char: string;
  order: number;
  progress: MotionValue<number>;
}

// Letters drop in one by one, then lift away in the same order as the lid opens.
function Letter({ char, order, progress }: LetterProps) {
  const start = 0.02 + order * 0.008;
  const y = useTransform(progress, [start, start + 0.1], ["0%", "-45%"]);
  const opacity = useTransform(progress, [start, start + 0.1], [1, 0]);

  return (
    <span className={`${styles.letter} ${styles.leaves}`} style={inOrder(order)}>
      <motion.span className={styles.letter} style={{ y, opacity }}>
        <span className={`${styles.letter} ${styles.dropsIn}`}>{char}</span>
      </motion.span>
    </span>
  );
}

export function HeroSection() {
  const titleRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<number>(0);
  const [docked, setDocked] = useState(false);
  const [canvasWanted, setCanvasWanted] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);
  const [canvasFailed, setCanvasFailed] = useState(false);
  const [scramble, setScramble] = useState<ScramblePhase>("idle");
  const reduceMotion = useReducedMotion() ?? false;
  const zooming = canvasReady && !canvasFailed && !reduceMotion;

  // The 3D code is by far the heaviest on the page, so the name gets to appear first. Handhelds also
  // wait for it to land, because they are too slow to do both at once.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const cancel = whenIdle(() => {
      timer = setTimeout(() => setCanvasWanted(true), isHandheld() ? NAME_LANDS_MS : 0);
    });
    return () => {
      cancel();
      clearTimeout(timer);
    };
  }, []);

  const { scrollY } = useScroll();
  const progress = useMotionValue(0);

  useEffect(() => {
    const update = () => {
      // About starts where the runway ends.
      const runway = placeOnPage("about")?.top || 1;
      const p = Math.min(Math.max(window.scrollY / runway, 0), 1);
      scrollRef.current = p;
      // Handhelds are too busy opening the laptop to also move each letter with the scroll, so there
      // the title leaves in a CSS transition, which stays smooth however late the page is.
      const handheld = isHandheld();
      progress.set(handheld ? 0 : p);
      titleRef.current?.classList.toggle(styles.gone, handheld && p > TITLE_LEAVES_AT);
      setScramble((current) => {
        // Just before About starts to show on the display.
        if (p < 0.14) return "idle";
        if (p > 0.84) return "decode";
        return current === "decode" && p > 0.5 ? "decode" : "churn";
      });

      // Without the 3D zoom (still loading, unavailable, or reduced motion) About fades in instead.
      if (zooming) {
        // The canvas sleeps while docked, so scrolling back up has to wake it from here.
        if (p <= DOCK_AT) setDocked(false);
        return;
      }
      setDocked(p > DOCK_AT);
      const screen = screenRef.current;
      if (!screen) return;
      screen.style.transform = "none";
      screen.style.clipPath = "none";
      screen.style.opacity = String(
        Math.min(Math.max((p - 0.55) / 0.35, 0), 1),
      );
      screen.classList.remove(styles.veiled);
      screen.style.setProperty("--notch", "0");
    };
    update();
    window.addEventListener("resize", update);
    const unsubscribe = scrollY.on("change", update);
    return () => {
      window.removeEventListener("resize", update);
      unsubscribe();
    };
  }, [scrollY, progress, zooming]);

  const roleOpacity = useTransform(progress, [0.02, 0.12], [1, 0]);
  const roleY = useTransform(progress, [0.02, 0.12], [0, -24]);

  return (
    <div id="top" className={styles.container}>
      <div id="about" className={styles.anchor} />
      <div className={`${styles.pane} ${docked ? styles.docked : ""}`}>
        <div className={styles.stage}>
          <div ref={titleRef} className={styles.title}>
            <h1 aria-label="Tamaghan Maurya">
              {NAME.map((word, line) => (
                <span key={word} className={styles.word} aria-hidden>
                  {[...word].map((char, i) => (
                    <Letter
                      key={i}
                      char={char}
                      order={i + line * NAME[0].length}
                      progress={progress}
                    />
                  ))}
                </span>
              ))}
            </h1>
            <div className={styles.leaves} style={inOrder(LETTER_COUNT)}>
              <motion.div style={{ opacity: roleOpacity, y: roleY }}>
                <p className={styles.role}>Software Engineer</p>
              </motion.div>
            </div>
          </div>

          {/* The laptop as the canvas first draws it, so it is there from the start. The canvas then covers it. */}
          <picture className={`${styles.still} ${canvasReady ? styles.replaced : ""}`}>
            <source media="(max-aspect-ratio: 3/5)" srcSet="/images/laptop/phone.webp" />
            <source media="(max-aspect-ratio: 1/1)" srcSet="/images/laptop/tablet.webp" />
            <img src="/images/laptop/wide.webp" alt="" fetchPriority="high" />
          </picture>

          <motion.div
            className={styles.canvas}
            initial={{ opacity: 0 }}
            animate={{ opacity: canvasReady ? 1 : 0 }}
            transition={{ duration: 0.25 }}
          >
            {canvasWanted && (
              <MacBookCanvas
                scrollRef={scrollRef}
                screenRef={screenRef}
                veiledClass={styles.veiled}
                zoom={!reduceMotion}
                active={!docked}
                onReady={() => setCanvasReady(true)}
                onDocked={setDocked}
                onError={() => setCanvasFailed(true)}
              />
            )}
          </motion.div>
        </div>

        <div ref={screenRef} className={styles.screen}>
          <div className={styles.panel} aria-hidden>
            <Backdrop live={!docked && scramble !== "idle"} />
          </div>
          <div className={styles.content}>
            <About scramble={scramble} interactive={docked} />
          </div>
          <div className={styles.notch} aria-hidden />
        </div>
      </div>
      <div className={styles.runway} />
    </div>
  );
}
