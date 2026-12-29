"use client";

import { useEffect, useRef, useState, type CSSProperties, type FocusEvent, type ReactNode } from "react";
import {
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { PROJECTS, type Project } from "@/data/resume";
import { LinkRow } from "@/components/ui/Glass";
import { Section } from "@/components/ui/Section";
import { EndlessSite } from "./EndlessSite";
import { HonorableMentions } from "./HonorableMentions";
import { PhotoWall } from "./PhotoWall";
import { SilkCanvas } from "./SilkCanvas";
import type { Palette } from "./silk";
import styles from "./projects.module.scss";

// Keep in step with the breakpoint in projects.module.scss.
const DECK_QUERY = "(min-width: 951px)";
const FIRST_TOP = 124;
const MANILA: Palette = ["#7a4a00", "#e39a12", "#ffd978"];

interface FolderProps {
  name: string;
  palette: Palette;
  index: number;
  position: MotionValue<number>;
  covered: boolean;
  className?: string;
  onOpen: () => void;
  onFocus: (e: FocusEvent<HTMLElement>) => void;
  children: (live: boolean) => ReactNode;
}

function Folder({ name, palette, index, position, covered, className = "", onOpen, onFocus, children }: FolderProps) {
  const ref = useRef<HTMLLIElement>(null);
  const inView = useInView(ref, { margin: "10% 0px" });
  const still = useReducedMotion();
  const depth = useTransform(position, (p) => (still ? 0 : Math.min(Math.max(p - index, 0), 4)));
  const scale = useTransform(depth, (d) => 1 - d * 0.03);
  const shade = useTransform(depth, [0, 1, 4], [0, 0.28, 0.5]);
  // Sharp until the next folder is clearly on its way, so a small scroll while reading changes nothing.
  const softness = useTransform(depth, [0.12, 0.7], [0, 5]);
  const defocus = useTransform(softness, (px) => (px < 0.1 ? "none" : `blur(${px.toFixed(1)}px)`));
  const [from, to, glow] = palette;

  return (
    <li
      ref={ref}
      className={`${styles.slot} ${covered ? styles.covered : ""} ${className}`}
      style={{ "--i": index, "--from": from, "--to": to, "--glow": glow } as CSSProperties}
      onFocus={onFocus}
    >
      <motion.article className={styles.panel} style={{ scale }}>
        <button type="button" className={styles.tab} onClick={onOpen} aria-label={`Open the ${name} folder`}>
          {name}
        </button>
        {children(inView && !covered)}
        <motion.span className={styles.haze} style={{ backdropFilter: defocus, WebkitBackdropFilter: defocus }} aria-hidden />
        <motion.span className={styles.shade} style={{ opacity: shade }} aria-hidden />
      </motion.article>
    </li>
  );
}

function ProjectPages({ project, seed, live }: { project: Project; seed: number; live: boolean }) {
  return (
    <>
      <div className={`${styles.stage} ${project.photos ? styles.tallStage : ""}`}>
        {project.endless
          ? <EndlessSite live={live} />
          : <SilkCanvas palette={project.palette} seed={seed} live={live} />}
        {project.photos && <PhotoWall photos={project.photos} />}
        {project.headline && <p className={`${styles.headline} ${project.endless ? styles.busy : ""}`}>{project.headline}</p>}
      </div>

      <div className={styles.text}>
        <p className={styles.meta}>
          {project.context && <span className={styles.context}>{project.context}</span>}
          <span>{project.dates}</span>
        </p>
        <h3 className={styles.name}>{project.name}</h3>
        {project.tagline && <p className={styles.tagline}>{project.tagline}</p>}
        <ul className={styles.points}>
          {project.points.map((point) => <li key={point}>{point}</li>)}
        </ul>
        <ul className={styles.utilized} aria-label={`Utilized in ${project.name}`}>
          {project.utilized.map((tool) => <li key={tool}>{tool}</li>)}
        </ul>
        <LinkRow links={project.links} owner={project.name} />
      </div>
    </>
  );
}

export function Projects() {
  const listRef = useRef<HTMLOListElement>(null);
  const deck = useRef({ top: 0, step: 0 });
  // Which panel is on top, as a fraction: 2.5 is halfway through panel 3 covering panel 2.
  const position = useMotionValue(-1);
  const [active, setActive] = useState(-1);
  const { scrollY } = useScroll();

  const place = (y: number) => {
    const { top, step } = deck.current;
    position.set(step ? (y - top + FIRST_TOP) / step : -1);
  };

  useMotionValueEvent(scrollY, "change", place);
  useMotionValueEvent(position, "change", (p) => setActive(Math.floor(p + 0.02)));

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const isDeck = window.matchMedia(DECK_QUERY);

    // Panels must share one height, or a short one would not cover the tall one beneath it.
    const measure = () => {
      if (isDeck.matches) {
        const texts = [...list.querySelectorAll<HTMLElement>(`.${styles.text}`)];
        const height = Math.max(...texts.map((el) => {
          const last = el.lastElementChild as HTMLElement;
          const first = el.firstElementChild as HTMLElement;
          return last.offsetTop + last.offsetHeight - first.offsetTop;
        })) + 2 * (parseFloat(getComputedStyle(texts[0]).paddingTop)
          + parseFloat(getComputedStyle(texts[0]).marginTop));
        list.style.setProperty("--h", `${Math.ceil(height) + 2}px`);
        const gap = parseFloat(getComputedStyle(list.children[0]).marginBottom);
        deck.current = {
          top: list.getBoundingClientRect().top + window.scrollY,
          step: Math.max(height, (list.children[0] as HTMLElement).offsetHeight) + gap,
        };
      } else {
        list.style.removeProperty("--h");
        deck.current.step = 0;
      }
      place(window.scrollY);
    };

    // A frame later, because measuring resizes the body this observes.
    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    });
    observer.observe(document.body);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- place only reads refs and motion values
  }, []);

  const open = (index: number) => () => {
    const { top, step } = deck.current;
    const panel = listRef.current?.children[index];
    if (step) window.scrollTo({ top: top + index * step - FIRST_TOP, behavior: "smooth" });
    else panel?.scrollIntoView({ behavior: "smooth" });
  };

  // Tabbing back to a link on a covered panel would focus something out of sight.
  const uncover = (index: number) => (e: FocusEvent<HTMLElement>) => {
    const { top, step } = deck.current;
    if (!step || position.get() < index + 0.3 || !e.target.matches(":focus-visible")) return;
    window.scrollTo({ top: top + index * step - FIRST_TOP });
  };

  const folder = (index: number) => ({
    index,
    position,
    covered: active > index,
    onOpen: open(index),
    onFocus: uncover(index),
  });

  return (
    <Section id="projects" title="Projects" icon="fas fa-project-diagram" index="0006">
      <ol ref={listRef} className={styles.deck}>
        {PROJECTS.map((project, i) => (
          <Folder key={project.name} name={project.name} palette={project.palette} {...folder(i)}>
            {(live) => <ProjectPages project={project} seed={i + 1} live={live} />}
          </Folder>
        ))}
        <Folder
          name="Honorable mentions"
          palette={MANILA}
          className={styles.mentions}
          {...folder(PROJECTS.length)}
        >
          {(live) => <HonorableMentions live={live} />}
        </Folder>
      </ol>
    </Section>
  );
}
