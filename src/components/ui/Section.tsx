"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { motion, useInView, useScroll, useTransform } from "framer-motion";
import styles from "./section.module.scss";

interface SectionProps {
  id: string;
  title: string;
  icon: string;
  index: string;
  children: ReactNode;
}

export function Section({ id, title, icon, index, children }: SectionProps) {
  const headerRef = useRef<HTMLDivElement>(null);
  const typed = useInView(headerRef, { once: true, amount: 0.5 });
  const { scrollYProgress } = useScroll({
    target: headerRef,
    offset: ["start end", "end start"],
  });
  const iconY = useTransform(scrollYProgress, [0, 1], [70, -70]);
  const iconScale = useTransform(scrollYProgress, [0, 0.45], [0.82, 1]);
  const lettersVar = { "--letters": title.length } as CSSProperties;

  return (
    <section id={id} className={styles.section}>
      <div ref={headerRef} className={styles.header}>
        <motion.div className={styles.icon} style={{ y: iconY, scale: iconScale }} aria-hidden>
          <i className={icon} />
        </motion.div>
        <span className={styles.index} aria-hidden>{index}</span>
        <h2 className={`${styles.heading} ${typed ? styles.typed : ""}`} style={lettersVar}>
          <span className={styles.text}>{title}</span>
          <span className={styles.caret} aria-hidden />
        </h2>
      </div>
      <div className={styles.content}>{children}</div>
    </section>
  );
}
