"use client";

import { useEffect, useRef, useState, type FocusEvent } from "react";
import { useMotionValue, useMotionValueEvent } from "framer-motion";
import { PROJECTS } from "@/data/resume";
import { Section } from "@/components/ui/Section";
import { followPage, placeOf } from "@/lib/pageLayout";
import { Folder } from "./Folder";
import { HonorableMentions } from "./HonorableMentions";
import { ProjectPages } from "./ProjectPages";
import type { Palette } from "./silk";
import styles from "./projects.module.scss";

// Keep in step with the breakpoint in projects.module.scss.
const DECK_QUERY = "(min-width: 951px)";
const FIRST_TOP = 124;
const MANILA: Palette = ["#7a4a00", "#e39a12", "#ffd978"];

export function Projects() {
  const listRef = useRef<HTMLOListElement>(null);
  const deck = useRef({ top: 0, step: 0 });
  // Which panel is on top, as a fraction: 2.5 is halfway through panel 3 covering panel 2.
  const position = useMotionValue(-1);
  const [active, setActive] = useState(-1);

  useMotionValueEvent(position, "change", (p) => setActive(Math.floor(p + 0.02)));

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const isDeck = window.matchMedia(DECK_QUERY);

    const place = () => {
      const { top, step } = deck.current;
      position.set(step ? (window.scrollY - top + FIRST_TOP) / step : -1);
    };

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
          top: placeOf(list).top,
          step: Math.max(height, (list.children[0] as HTMLElement).offsetHeight) + gap,
        };
      } else {
        list.style.removeProperty("--h");
        deck.current.step = 0;
      }
      place();
    };

    // A frame later, because measuring resizes the body this observes.
    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    });
    observer.observe(document.body);
    const unfollow = followPage(place);
    return () => {
      unfollow();
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [position]);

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
