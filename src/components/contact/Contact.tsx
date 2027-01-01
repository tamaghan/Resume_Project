"use client";

import { useRef, type ReactNode } from "react";
import { useInView } from "framer-motion";
import { FaFileDownload, FaRocket } from "react-icons/fa";
import { CONTACT } from "@/data/resume";
import { GlassButton, GlassCard } from "@/components/ui/Glass";
import { Lottie, lottieHover } from "@/components/ui/Lottie";
import { Section } from "@/components/ui/Section";
import { SOCIALS } from "@/data/socials";
import { CityMap } from "./CityMap";
import { CopyButton } from "./CopyButton";
import { Jax } from "./Jax";
import styles from "./contact.module.scss";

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
