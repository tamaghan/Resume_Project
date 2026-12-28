"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { FaCheck, FaFileDownload, FaRegCopy, FaRocket } from "react-icons/fa";
import { CONTACT } from "@/data/resume";
import { GlassButton, GlassCard } from "@/components/ui/Glass";
import { lottieHover } from "@/components/ui/Lottie";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { SOCIALS } from "@/components/ui/socials";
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

export function Contact() {
  return (
    <div className={styles.contact}>
      <CityMap />
      <Section id="contact" title="Contact" icon="fas fa-paper-plane" index="0008">
        <div className={styles.reach}>
          <Reveal from="up">
            <h3 className={styles.hello}>Say hi. I don&rsquo;t bite.</h3>
            <p className={styles.intro}>Got a role, a project or a really good joke? My inbox is open.</p>
          </Reveal>

          <Reveal from="up" delay={0.1}>
            <GlassCard className={styles.detail}>
              <a href={`mailto:${CONTACT.email}`} className={styles.link} {...lottieHover}>
                <span className={styles.tile} aria-hidden>
                  <lottie-player src="/animation/Mail/mail.json" background="transparent" speed="1" />
                </span>
                <span className={styles.text}>
                  <span className={styles.label}>Email</span>
                  <span className={styles.value}>{CONTACT.email}</span>
                </span>
              </a>
              <CopyButton value={CONTACT.email} label="Email" />
            </GlassCard>
          </Reveal>

          <Reveal from="up" delay={0.2} className={styles.actions}>
            <GlassButton href={CONTACT.linkedin} tone="solid" icon={<FaRocket aria-hidden />}>Hire Me</GlassButton>
            <GlassButton href={CONTACT.resume} icon={<FaFileDownload aria-hidden />}>Résumé</GlassButton>
          </Reveal>
        </div>

        <footer className={styles.footer}>
          <div className={styles.socials}>
            {SOCIALS.map(({ label, href, lottie, speed }) => (
              <a key={href} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} {...lottieHover}>
                <lottie-player src={lottie} background="transparent" speed={speed} />
              </a>
            ))}
          </div>
          <p className={styles.credit}>
            Designed &amp; Built with
            <span className={styles.heart} role="img" aria-label="love">
              <lottie-player
                src="/animation/Hearth%20With%20Particles/data.json"
                background="transparent"
                speed="0.7"
                loop
                autoplay
              />
            </span>
            by <span className={styles.signature}>Tamaghan Maurya</span>
          </p>
          <div className={styles.themeLine} aria-hidden />
        </footer>
      </Section>
    </div>
  );
}
