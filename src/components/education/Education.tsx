"use client";

import { useRef, useState } from "react";
import { motion, useSpring, useTransform } from "framer-motion";
import { SCHOOLS, type Highlight, type Photo, type School } from "@/data/resume";
import { GlassCard } from "@/components/ui/Glass";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { PhotoWall } from "@/components/ui/PhotoWall";
import { useScrollThrough } from "@/lib/useScrollThrough";
import styles from "./education.module.scss";

interface HighlightsProps {
  emoji?: string;
  title?: string;
  items: Highlight[];
  photos?: Photo[];
}

// How long a box needs before it looks settled enough to stick a print on.
const BOX_SETTLES = 0.45;

interface MiniPrintProps {
  photo: Photo;
  // Whether the box it is stuck to has started to appear.
  ready: boolean;
  delay?: number;
}

function MiniPrint({ photo, ready, delay = 0 }: MiniPrintProps) {
  return (
    <div className={`${styles.mini} ${styles[photo.shape]}`}>
      <PhotoWall photos={[photo]} layout="mini" ready={ready} delay={BOX_SETTLES + delay} />
    </div>
  );
}

function HighlightBox({ item, photo, delay }: { item: Highlight; photo?: Photo; delay: number }) {
  const [shown, setShown] = useState(false);
  return (
    <li className={photo ? styles.pinned : ""}>
      <Reveal delay={delay} className={styles.cell} onReveal={() => setShown(true)}>
        <GlassCard className={styles.highlight}>
          {/* Lands from above its final size: Safari keeps the first size it draws, so growing one from nothing leaves it blurry. */}
          <motion.span
            className={styles.sticker}
            initial={{ opacity: 0, scale: 1.6, rotate: -40 }}
            whileInView={{ opacity: 1, scale: 1, rotate: -8 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.3 + delay }}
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
                <span className={styles.when}>{item.date}</span>
              </p>
            )}
          </div>
        </GlassCard>
      </Reveal>
      {photo && <MiniPrint photo={photo} ready={shown} delay={delay} />}
    </li>
  );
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
        {items.map((item, i) => (
          <HighlightBox
            key={item.label}
            item={item}
            photo={photos?.find(({ goesWith }) => goesWith === item.label)}
            delay={(i % 2) * 0.12}
          />
        ))}
      </ul>
    </div>
  );
}

function SchoolEntry({ school, from }: { school: School; from: "left" | "right" }) {
  const [shown, setShown] = useState(false);
  const portrait = school.photos?.find(({ goesWith }) => !goesWith);
  return (
    <article className={`${styles.school} ${school.photos ? styles.withPhotos : ""}`}>
      <Reveal from={from} className={styles.summary} onReveal={() => setShown(true)}>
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
      {portrait && <MiniPrint photo={portrait} ready={shown} />}
      {school.photos && (
        <div className={`${styles.photos} ${school.photos.length === 1 ? styles.single : ""}`}><PhotoWall photos={school.photos} layout={school.photos.length > 1 ? "column" : undefined} /></div>
      )}
      <Highlights items={school.lane ?? []} photos={school.photos} />
      <Highlights emoji="🏆" title="Honors & Awards" items={school.honors} photos={school.photos} />
      <Highlights emoji="🤝" title="Organizations" items={school.organizations} photos={school.photos} />
    </article>
  );
}

export function Education() {
  const roadRef = useRef<HTMLDivElement>(null);
  const driven = useScrollThrough(roadRef, [0, 0.85], [1, 0.55]);
  const smooth = useSpring(driven, { stiffness: 90, damping: 22 });
  const drive = useTransform(smooth, [0, 1], ["0%", "100%"]);

  return (
    <Section id="education" title="Education" icon="fas fa-university" index="0003">
      <div ref={roadRef} className={styles.schools}>
        <div className={styles.road} aria-hidden>
          <motion.span className={styles.driven} style={{ scaleY: smooth }} />
          <motion.span className={styles.drive} style={{ y: drive }}>
            <span className={styles.car}><i className="fas fa-car-side" /></span>
          </motion.span>
        </div>

        {SCHOOLS.map((school, i) => <SchoolEntry key={school.degree} school={school} from={i % 2 ? "left" : "right"} />)}
      </div>
    </Section>
  );
}
