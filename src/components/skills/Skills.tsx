"use client";

import { useRef } from "react";
import { useInView } from "framer-motion";
import { GlassCard } from "@/components/ui/Glass";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { MetalTag } from "./MetalTag";
import { BrowserScene, DesignScene, TerminalScene } from "./SkillScenes";
import { ROWS } from "./tags";
import { useDrift } from "./useDrift";
import { useRandomShine } from "./useRandomShine";
import styles from "./skills.module.scss";

const STRENGTHS = [
  { Scene: BrowserScene, title: "Web Development", quip: "Works on my machine. And, surprisingly, on yours." },
  { Scene: DesignScene, title: "UI/UX Design", quip: "I will move it 2px to the left. Watch me." },
  { Scene: TerminalScene, title: "Node App Development", quip: "40 lines of code, 4,000 dependencies." },
];

// An even number, as the loop slides by exactly half the track; four keeps wide screens full.
const COPIES = 4;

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
