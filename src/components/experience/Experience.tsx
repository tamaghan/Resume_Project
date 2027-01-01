"use client";

import { useRef, type CSSProperties } from "react";
import { motion, useInView, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { EXPERIENCES, type Experience as Job } from "@/data/resume";
import { LinkRow } from "@/components/ui/Glass";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { useScrollThrough } from "@/lib/useScrollThrough";
import { PassportStamp } from "./PassportStamp";
import styles from "./experience.module.scss";

const REACHED = { once: true, margin: "0px 0px -45% 0px" };

function RouteEnd({ label, date }: { label: string; date: string }) {
  const [month, year] = date.split(" ");
  return (
    <span className={styles.end}>
      <span className={styles.fieldLabel}>{label}</span>
      <span className={styles.month}>{year ? month.slice(0, 3) : "Now"}</span>
      <span className={styles.year}>{year ?? "still boarding"}</span>
    </span>
  );
}

function BoardingPass({ job, flight }: { job: Job; flight: number }) {
  const [from, to] = job.dates.split(" – ");
  const current = to === "Present";
  const ref = useRef<HTMLElement>(null);
  const onScreen = useInView(ref);
  return (
    <article ref={ref} className={`${styles.pass} ${onScreen ? styles.glinting : ""}`} style={{ "--delay": `${flight * -1.7}s` } as CSSProperties}>
      <div className={styles.upper}>
        <span className={styles.shade} aria-hidden />
        <span className={styles.slot} aria-hidden />
        <div className={styles.main}>
          <div className={styles.airline} aria-hidden>
            <span className={styles.emoji}>{job.emoji}</span>
            <span className={styles.flight}>TM-{String(flight).padStart(3, "0")}</span>
          </div>

          <div className={styles.body}>
            <h3 className={styles.role}>{job.role}</h3>
            <p className={styles.company}>{job.company}</p>

            <div className={styles.journey} role="img" aria-label={job.dates}>
              <RouteEnd label="From" date={from} />
              <span className={styles.path}>
                <motion.span
                  className={styles.hop}
                  initial={{ left: "0%" }}
                  whileInView={{ left: current ? "62%" : "100%" }}
                  viewport={{ once: true, margin: "0px 0px -25% 0px" }}
                  transition={{ duration: 1.6, delay: 0.3, ease: [0.45, 0, 0.2, 1] }}
                >
                  <i className="fas fa-plane" />
                </motion.span>
              </span>
              <RouteEnd label="To" date={to} />
            </div>

            <ul className={styles.points}>
              {job.points.map((point) => <li key={point}>{point}</li>)}
            </ul>

            <p className={styles.note}>
              <span className={styles.fieldLabel}>{job.note.label}</span> {job.note.value}
            </p>
          </div>
        </div>
      </div>

      <div className={styles.lower}>
        <span className={styles.shade} aria-hidden />
        <div className={styles.stub}>
          <LinkRow links={job.links} owner={`${job.role}, ${job.company}`} />
          <span className={styles.barcode} aria-hidden />
          <motion.span
            className={styles.stamp}
            initial={{ opacity: 0, scale: 2.6, rotate: 8 }}
            whileInView={{ opacity: 1, scale: 1, rotate: -11 }}
            viewport={REACHED}
            transition={{ type: "spring", stiffness: 420, damping: 20 }}
            aria-hidden
          >
            {current ? "In flight" : "Landed"}
          </motion.span>
        </div>
      </div>
    </article>
  );
}

const TILTS = [-12, 9, -8, 11, -10, 8, -13];

function Keepsake({ job, tilt }: { job: Job; tilt: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const passed = useScrollThrough(ref);
  const y = useTransform(passed, [0, 1], still ? [0, 0] : [90, -90]);
  const opacity = useTransform(passed, [0.1, 0.45, 0.6, 0.9], [0.15, 1, 1, 0.15]);
  const [month, year] = job.dates.split(" – ")[0].split(" ");
  return (
    <div ref={ref} className={styles.keepsake} aria-hidden>
      <motion.span className={styles.bigYear} style={{ y, opacity }}>{year}</motion.span>
      <motion.div
        className={styles.passport}
        initial={{ opacity: 0, scale: 1.9, rotate: tilt * 2.2 }}
        whileInView={{ opacity: 0.9, scale: 1, rotate: tilt }}
        viewport={REACHED}
        transition={{ type: "spring", stiffness: 380, damping: 24 }}
      >
        <PassportStamp stamp={job.stamp} role={job.role} date={`${month.slice(0, 3)} ${year}`} />
      </motion.div>
    </div>
  );
}

export function Experience() {
  const timelineRef = useRef<HTMLDivElement>(null);
  const flown = useScrollThrough(timelineRef, [0, 0.45], [1, 0.45]);
  const smooth = useSpring(flown, { stiffness: 120, damping: 28 });
  const flight = useTransform(smooth, [0, 1], ["0%", "100%"]);
  // Climbs mid-flight and lands again, as the plane does on v1.
  const planeScale = useTransform(smooth, [0, 0.45, 1], [1, 2, 1]);

  return (
    <Section id="experience" title="Experience" icon="fas fa-briefcase" index="0005">
      <div ref={timelineRef} className={styles.timeline}>
        <div className={styles.route} aria-hidden>
          <motion.span className={styles.flown} style={{ scaleY: smooth }} />
          <motion.span className={styles.course} style={{ y: flight }}>
            <motion.span className={styles.plane} style={{ scale: planeScale }}>
              <i className="fas fa-plane" />
            </motion.span>
          </motion.span>
        </div>

        {EXPERIENCES.map((job, i) => (
          <div
            key={`${job.company}-${job.role}`}
            className={styles.stop}
            style={{ "--from": job.livery[0], "--to": job.livery[1], "--glow": job.livery[2] } as CSSProperties}
          >
            <motion.span
              className={styles.dot}
              initial={{ scale: 0 }}
              whileInView={{ scale: 1 }}
              viewport={REACHED}
              transition={{ type: "spring", stiffness: 300, damping: 16 }}
              aria-hidden
            />
            <Keepsake job={job} tilt={TILTS[i % TILTS.length]} />
            <Reveal from={i % 2 ? "left" : "right"}>
              <BoardingPass job={job} flight={EXPERIENCES.length - i} />
            </Reveal>
          </div>
        ))}
      </div>
    </Section>
  );
}
