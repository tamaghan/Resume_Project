"use client";

import { useEffect, useRef, type CSSProperties, type PointerEvent } from "react";
import { animate, stagger, useInView, useReducedMotion } from "framer-motion";
import { FaExternalLinkAlt } from "react-icons/fa";
import { CERTIFICATIONS, type Certification } from "@/data/resume";
import { Section } from "@/components/ui/Section";
import { SCALLOP } from "@/components/ui/scallop";
import styles from "./certifications.module.scss";

const PIPS: Record<Certification["rarity"], number> = { Starter: 1, Rare: 2, Epic: 3, Legendary: 4 };
const MAX_TILT = 9;

function tilt(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse") return;
  const card = e.currentTarget;
  // The slot around the card stays flat; measuring the tilted card itself would make it jitter.
  const box = card.parentElement?.getBoundingClientRect();
  if (!box) return;
  const x = (e.clientX - box.left) / box.width;
  const y = (e.clientY - box.top) / box.height;
  card.style.setProperty("--tilt-x", `${(0.5 - y) * 2 * MAX_TILT}deg`);
  card.style.setProperty("--tilt-y", `${(x - 0.5) * 2 * MAX_TILT}deg`);
  card.style.setProperty("--px", `${x * 100}%`);
}

function level(e: PointerEvent<HTMLElement>) {
  e.currentTarget.style.setProperty("--tilt-x", "0deg");
  e.currentTarget.style.setProperty("--tilt-y", "0deg");
}

function Card({ certification }: { certification: Certification }) {
  const { name, issuer, date, logo, href, quip, rarity, accent } = certification;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`${styles.card} ${rarity === "Legendary" ? styles.legendary : ""}`}
      style={{ "--to": accent } as CSSProperties}
      onPointerMove={tilt}
      onPointerLeave={level}
    >
      <span className={styles.foil} aria-hidden />
      <span className={styles.top} aria-hidden>
        <span className={styles.seal}>
          <svg viewBox="0 0 240 240"><path d={`${SCALLOP}Z`} /></svg>
          <img src={logo} alt="" />
        </span>
        <span className={styles.rarity}>
          <span className={styles.pips}>{"◆".repeat(PIPS[rarity])}</span> {rarity}
        </span>
      </span>
      <span className={styles.body}>
        <h3>{name}</h3>
        <span className={styles.issuer}>{issuer}</span>
        <span className={styles.quip}>{quip}</span>
        <span className={styles.foot}>
          <span>{date}</span>
          <span className={styles.verify}>Verify <FaExternalLinkAlt aria-hidden /></span>
        </span>
      </span>
    </a>
  );
}

export function Certifications() {
  const ref = useRef<HTMLUListElement>(null);
  const dealt = useInView(ref, { once: true, amount: 0.25 });
  const onScreen = useInView(ref);
  const still = useReducedMotion();

  // Dealt from one pile in the middle, wherever the grid has put each card.
  useEffect(() => {
    const list = ref.current;
    if (!list || !dealt) return;
    const cards = Array.from(list.children) as HTMLElement[];
    if (still) {
      cards.forEach((card) => { card.style.opacity = "1"; });
      return;
    }
    const scrolls = list.scrollWidth > list.clientWidth + 1;
    const middle = { x: list.clientWidth / 2, y: list.clientHeight / 2 };
    const deals = cards.map((card, i) => {
      const x = scrolls ? 120 : middle.x - card.offsetLeft - card.offsetWidth / 2;
      const y = scrolls ? 40 : middle.y - card.offsetTop - card.offsetHeight / 2;
      return animate(
        card,
        { x: [x, 0], y: [y, 0], rotate: [i * 5 - 12, 0], scale: [0.86, 1], opacity: [0, 1] },
        {
          type: "spring",
          stiffness: 110,
          damping: 17,
          delay: stagger(0.11)(i, cards.length),
          opacity: { duration: 0.25, delay: i * 0.11 },
        },
      );
    });
    return () => deals.forEach((deal) => deal.complete());
  }, [dealt, still]);

  return (
    <Section id="certifications" title="Certifications" icon="fas fa-certificate" index="0007">
      <ul ref={ref} className={`${styles.cards} ${onScreen ? styles.shining : ""}`}>
        {CERTIFICATIONS.map((certification) => (
          <li key={certification.href} style={{ opacity: 0 }}>
            <Card certification={certification} />
          </li>
        ))}
      </ul>
    </Section>
  );
}
