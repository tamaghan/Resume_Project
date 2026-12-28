"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { SCHOOLS, type Highlight, type Photo } from "@/data/resume";
import { GlassCard } from "@/components/ui/Glass";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { PhotoWall } from "./PhotoWall";
import styles from "./education.module.scss";

interface HighlightsProps {
  emoji?: string;
  title?: string;
  items: Highlight[];
  photos?: Photo[];
}

function MiniPrint({ photo }: { photo: Photo }) {
  return <div className={`${styles.mini} ${styles[photo.shape]}`}><PhotoWall photos={[photo]} layout="mini" /></div>;
}

function Highlights({ emoji, title, items, photos }: HighlightsProps) {
  if (items.length === 0) return null;
  return (
    <div className={styles.group}>
      {title && (
        <Reveal>
          <h4 className={styles.groupTitle}>
            <span aria-hidden>{emoji}</span> {title}
          </h4>
        </Reveal>
      )}
      <ul className={styles.highlights}>
        {items.map((item, i) => {
          const photo = photos?.find(({ goesWith }) => goesWith === item.label);
          return (
            <li key={item.label} className={photo ? styles.pinned : ""}>
              <Reveal delay={(i % 2) * 0.12} className={styles.cell}>
                <GlassCard className={styles.highlight}>
                  <motion.span
                    className={styles.sticker}
                    initial={{ scale: 0, rotate: -50 }}
                    whileInView={{ scale: 1, rotate: -8 }}
                    viewport={{ once: true }}
                    transition={{ type: "spring", stiffness: 260, damping: 11, delay: 0.3 + (i % 2) * 0.12 }}
                    aria-hidden
                  >
                    <span>{item.emoji}</span>
                  </motion.span>
                  <div className={styles.copy}>
                    <h5>{item.label}</h5>
                    <p className={styles.quip}>{item.quip}</p>
                    {item.date && (
                      <p className={styles.date}>
                        {item.detail && <span className={styles.detail}>{item.detail} · </span>}
                        {item.date}
                      </p>
                    )}
                  </div>
                </GlassCard>
              </Reveal>
              {photo && <MiniPrint photo={photo} />}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function Education() {
  const roadRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: roadRef,
    offset: ["start 85%", "end 55%"],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 90, damping: 22 });
  const carTop = useTransform(smooth, [0, 1], ["0%", "100%"]);

  return (
    <Section id="education" title="Education" icon="fas fa-university" index="0003">
      <div ref={roadRef} className={styles.schools}>
        <div className={styles.road} aria-hidden>
          <motion.span className={styles.driven} style={{ scaleY: smooth }} />
          <motion.span className={styles.car} style={{ top: carTop }}>
            <i className="fas fa-car-side" />
          </motion.span>
        </div>

        {SCHOOLS.map((school, i) => {
          const portrait = school.photos?.find(({ goesWith }) => !goesWith);
          return (
            <article key={school.degree} className={`${styles.school} ${school.photos ? styles.withPhotos : ""}`}>
              <Reveal from={i % 2 ? "left" : "right"} className={styles.summary}>
                <div className={styles.tile}>
                  <img src={school.logo} alt="" />
                </div>
                <div>
                  <h3>
                    {school.name[0]}
                    <br />
                    {school.name[1]}
                  </h3>
                  <p className={styles.degree}>{school.degree}</p>
                  <p className={styles.date}>{school.dates}</p>
                </div>
              </Reveal>

              {portrait && <MiniPrint photo={portrait} />}
              {school.photos && (
                <div className={`${styles.photos} ${school.photos.length === 1 ? styles.single : ""}`}><PhotoWall photos={school.photos} layout={school.photos.length > 1 ? "column" : undefined} /></div>
              )}

              <Highlights items={school.lane ?? []} photos={school.photos} />
              <Highlights emoji="🏆" title="Honors & Awards" items={school.honors} photos={school.photos} />
              <Highlights emoji="🤝" title="Organizations" items={school.organizations} photos={school.photos} />
            </article>
          );
        })}
      </div>
    </Section>
  );
}
