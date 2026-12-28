"use client";

import { useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { HONORABLE_MENTIONS, type Project } from "@/data/resume";
import { LinkRow } from "@/components/ui/Glass";
import { SilkCanvas } from "./SilkCanvas";
import styles from "./honorableMentions.module.scss";

interface SheetProps {
  project: Project;
  seed: number;
  live: boolean;
  open: boolean;
  onToggle: () => void;
}

function Sheet({ project, seed, live, open, onToggle }: SheetProps) {
  const detailsId = `mention-${seed}-details`;
  const [from, to, glow] = project.palette;

  return (
    <li className={styles.sheet} style={{ "--from": from, "--to": to, "--glow": glow } as CSSProperties}>
      <div className={styles.cover}>
        <SilkCanvas palette={project.palette} seed={seed} live={live} />
        <p className={styles.headline}>{project.headline}</p>
      </div>
      <div className={styles.body}>
        <p className={styles.meta}>
          <span className={styles.context}>{project.context}</span>
          <span>{project.dates}</span>
        </p>
        <h4 className={styles.name}>{project.name}</h4>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              id={detailsId}
              className={styles.details}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <ul className={styles.points}>
                {project.points.map((point) => <li key={point}>{point}</li>)}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={open}
          aria-controls={detailsId}
          aria-label={`${open ? "Show less" : "Read more"} about ${project.name}`}
          onClick={onToggle}
        >
          {open ? "Show less" : "Read more"}
        </button>
        <ul className={styles.utilized} aria-label={`Utilized in ${project.name}`}>
          {project.utilized.map((tool) => <li key={tool}>{tool}</li>)}
        </ul>
        <div className={styles.links}><LinkRow links={project.links} owner={project.name} /></div>
      </div>
    </li>
  );
}

export function HonorableMentions({ live }: { live: boolean }) {
  const [opened, setOpened] = useState(-1);

  return (
    <div className={styles.wrap}>
      <h3 className={styles.title}>Honorable mentions</h3>
      <ul className={styles.sheets} data-open={opened}>
        {HONORABLE_MENTIONS.map((project, i) => (
          <Sheet
            key={project.name}
            project={project}
            seed={i + 6}
            live={live}
            open={opened === i}
            onToggle={() => setOpened(opened === i ? -1 : i)}
          />
        ))}
      </ul>
    </div>
  );
}
