"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useInView } from "framer-motion";
import { FaCheck, FaFileDownload, FaRegCopy, FaRocket } from "react-icons/fa";
import { CONTACT } from "@/data/resume";
import { GlassButton, GlassCard } from "@/components/ui/Glass";
import { Lottie, lottieHover } from "@/components/ui/Lottie";
import { Section } from "@/components/ui/Section";
import { SOCIALS } from "@/components/ui/socials";
import { Jax } from "./Jax";
import styles from "./contact.module.scss";

const NYC_TIME = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: "America/New_York",
});

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button type="button" className={styles.copy} onClick={copy} aria-label={`Copy ${label.toLowerCase()}`}>
      {copied ? <FaCheck aria-hidden /> : <FaRegCopy aria-hidden />}
      <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}

function CityMap() {
  // Watches the label by the pin: on a phone most of the map is always off screen.
  const ref = useRef<HTMLParagraphElement>(null);
  const landed = useInView(ref, { once: true, amount: 1 });
  // Filled in after mount: the exported page can't know what time it is for the visitor.
  const [time, setTime] = useState("");

  useEffect(() => {
    const tick = () => setTime(NYC_TIME.format(new Date()));
    tick();
    const timer = setInterval(tick, 10_000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className={`${styles.map} ${landed ? styles.landed : ""}`}>
      <img src="/images/man.svg" alt="Map of New York City" loading="lazy" />
      <span className={styles.pin} aria-hidden>
        <svg viewBox="0 0 20 32">
          <defs>
            <linearGradient id="pin-body" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ff7fb8" />
              <stop offset="0.55" stopColor="#f0307f" />
              <stop offset="1" stopColor="#b3145c" />
            </linearGradient>
          </defs>
          <path d="M10 32C9.5 25.5 1 18.6 1 10A9 9 0 0 1 19 10C19 18.6 10.5 25.5 10 32Z" fill="url(#pin-body)" />
          <circle cx="10" cy="10" r="3.2" fill="#fff" />
        </svg>
      </span>
      <p ref={ref} className={styles.place}>
        <strong>{CONTACT.location}</strong>
        <span>{time ? `It's ${time} here` : "Local time"}</span>
      </p>
    </div>
  );
}

interface SideProps {
  className: string;
  children: ReactNode;
}

// Comes in from its own edge of the page when it is reached.
function Side({ className, children }: SideProps) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.25 });
  return (
    <div ref={ref} className={`${styles.side} ${seen ? styles.seen : ""} ${className}`}>
      {children}
    </div>
  );
}

export function Contact() {
  return (
    <div className={styles.contact}>
      <CityMap />
      <Section id="contact" title="Contact" icon="fas fa-paper-plane" index="0008">
        <div className={styles.top}>
          <Side className={styles.reach}>
            <div>
              <h3 className={styles.hello}>Say hi. I&rsquo;m friendly.</h3>
              <p className={styles.intro}>Got a role, a project or a really good joke? My inbox is open.</p>
            </div>

            <GlassCard className={styles.detail}>
              <a href={`mailto:${CONTACT.email}`} className={styles.link} {...lottieHover}>
                <span className={styles.tile} aria-hidden>
                  <Lottie src="/animation/Mail/mail.json" />
                </span>
                <span className={styles.text}>
                  <span className={styles.label}>Email</span>
                  <span className={styles.value}>{CONTACT.email}</span>
                </span>
              </a>
              <CopyButton value={CONTACT.email} label="Email" />
            </GlassCard>

            <div className={styles.actions}>
              <GlassButton href={CONTACT.linkedin} tone="solid" icon={<FaRocket aria-hidden />}>Hire Me</GlassButton>
              <GlassButton href={CONTACT.resume} icon={<FaFileDownload aria-hidden />}>Résumé</GlassButton>
            </div>
          </Side>
          <Side className={styles.fromRight}><Jax /></Side>
        </div>

        <footer className={styles.footer}>
          <div className={styles.socials}>
            {SOCIALS.map(({ label, href, lottie, speed }) => (
              <a key={href} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} {...lottieHover}>
                <Lottie src={lottie} speed={speed} />
              </a>
            ))}
          </div>
          <p className={styles.credit}>
            Designed &amp; Built with
            <span className={styles.heart} role="img" aria-label="love">
              <Lottie src="/animation/Hearth%20With%20Particles/data.json" speed={0.7} loop />
            </span>
            by <span className={styles.signature}>Tamaghan Maurya</span>
          </p>
          <div className={styles.themeLine} aria-hidden />
        </footer>
      </Section>
    </div>
  );
}
