"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties, type FocusEvent } from "react";
import { motion, useInView, useMotionValue, useScroll, useTransform } from "framer-motion";
import type { Artwork } from "@/data/gallery";
import type { RoomId } from "./GalleryContext";
import { Lightbox } from "./Lightbox";
import styles from "./room.module.scss";

// Phones swipe the wall by hand instead; matches the phone mixin.
const SWIPED = "(max-width: 599px)";

const twoDigits = (n: number) => String(n).padStart(2, "0");

interface HungProps {
  art: Artwork;
  number: number;
  onView: () => void;
}

function Hung({ art, number, onView }: HungProps) {
  const ref = useRef<HTMLElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.25 });
  const ratio = art.width / art.height;
  return (
    <figure
      ref={ref}
      className={`${styles.hung} ${seen ? styles.seen : ""}`}
      style={{ "--ratio": ratio, "--size": art.size, alignSelf: art.at } as CSSProperties}
    >
      <span className={styles.light} aria-hidden />
      <button type="button" className={styles.frame} onClick={onView} aria-label={`View ${art.title} larger`}>
        <span className={styles.canvas}>
          <img
            src={`/images/${art.file}.webp`}
            srcSet={`/images/${art.file}-sm.webp ${Math.round(720 * Math.min(1, ratio))}w, /images/${art.file}.webp ${art.width}w`}
            sizes="(max-width: 599px) 82vw, 55vw"
            alt={art.alt}
            width={art.width}
            height={art.height}
            loading="lazy"
          />
        </span>
      </button>
      <figcaption className={styles.label}>
        <span aria-hidden>{twoDigits(number)}</span>
        {art.title}
      </figcaption>
    </figure>
  );
}

interface RoomProps {
  id: RoomId;
  title: string;
  index: string;
  intro: string;
  works: Artwork[];
  className?: string;
}

export function Room({ id, title, index, intro, works, className = "" }: RoomProps) {
  const room = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [viewing, setViewing] = useState<number | null>(null);
  const { scrollYProgress } = useScroll({ target: room, offset: ["start start", "end end"] });
  // How far the wall has to slide to bring its far end into view.
  const travel = useMotionValue(0);
  const x = useTransform(() => -scrollYProgress.get() * travel.get());

  useLayoutEffect(() => {
    const measure = () => {
      if (!room.current || !track.current) return;
      const swiped = window.matchMedia(SWIPED).matches;
      const distance = swiped ? 0 : Math.max(0, track.current.offsetWidth - document.documentElement.clientWidth);
      travel.set(distance);
      room.current.style.setProperty("--travel", `${distance}px`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    if (track.current) observer.observe(track.current);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [travel]);

  // Tabbing to a painting further along has to walk there; the browser can't scroll a pinned wall.
  const walkTo = (e: FocusEvent<HTMLDivElement>) => {
    if (!room.current || travel.get() === 0 || !e.target.matches(":focus-visible")) return;
    const { left, width } = e.target.getBoundingClientRect();
    const along = left + width / 2 - window.innerWidth / 2 - x.get();
    const top = room.current.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + Math.min(Math.max(along, 0), travel.get()) });
  };

  return (
    <section ref={room} id={id} className={`${styles.room} ${className}`} aria-labelledby={`${id}-title`}>
      <div className={styles.stage}>
        <div className={styles.sign} aria-hidden><i />{index}</div>
        <div className={styles.view}>
          <motion.div ref={track} className={styles.wall} style={{ x }} onFocus={walkTo}>
            <header className={styles.header}>
              <h2 id={`${id}-title`}>{title}</h2>
              <p>{intro}</p>
            </header>
            {works.map((art, i) => (
              <Hung key={art.file} art={art} number={i + 1} onView={() => setViewing(i)} />
            ))}
          </motion.div>
        </div>
        <motion.span className={styles.walked} style={{ scaleX: scrollYProgress }} aria-hidden />
      </div>
      {viewing !== null && (
        <Lightbox works={works} index={viewing} onStep={setViewing} onClose={() => setViewing(null)} />
      )}
    </section>
  );
}
