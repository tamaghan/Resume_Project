"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties, type FocusEvent } from "react";
import { motion, useInView, useMotionValue, useScroll, useTransform } from "framer-motion";
import { PAINTINGS, WALL, type Artwork } from "@/data/gallery";
import { useGallery } from "./GalleryContext";
import { Lightbox } from "./Lightbox";
import styles from "./arts.module.scss";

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
      style={{ "--ratio": ratio, "--size": art.size } as CSSProperties}
    >
      <span className={styles.light} aria-hidden />
      <button type="button" className={styles.frame} onClick={onView} aria-label={`View ${art.title} larger`}>
        <span className={styles.canvas}>
          <img
            src={`/images/art/${art.file}.webp`}
            srcSet={`/images/art/${art.file}-sm.webp ${Math.round(720 * Math.min(1, ratio))}w, /images/art/${art.file}.webp ${art.width}w`}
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

function Room() {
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
    <section ref={room} id="arts" className={styles.room} aria-labelledby="arts-title">
      <div className={styles.stage}>
        <div className={styles.sign} aria-hidden><i />0002.5</div>
        <div className={styles.view}>
          <motion.div ref={track} className={styles.wall} style={{ x }} onFocus={walkTo}>
            <header className={styles.header}>
              <h2 id="arts-title">Arts</h2>
              <p>{PAINTINGS.length} paintings, all by hand. Pick one to step closer.</p>
            </header>
            {WALL.map(({ works, at }) => (
              <div key={works[0].file} className={styles.hanging} style={{ alignSelf: at }}>
                {works.map((art) => {
                  const i = PAINTINGS.indexOf(art);
                  return <Hung key={art.file} art={art} number={i + 1} onView={() => setViewing(i)} />;
                })}
              </div>
            ))}
          </motion.div>
        </div>
        <motion.span className={styles.walked} style={{ scaleX: scrollYProgress }} aria-hidden />
      </div>
      {viewing !== null && (
        <Lightbox works={PAINTINGS} index={viewing} onStep={setViewing} onClose={() => setViewing(null)} />
      )}
    </section>
  );
}

export function Arts() {
  const { open } = useGallery();
  return open ? <Room /> : null;
}
