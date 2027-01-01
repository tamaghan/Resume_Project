import { FaFileDownload } from "react-icons/fa";
import { CONTACT } from "@/data/resume";
import { ArtistNote } from "@/components/gallery/ArtistNote";
import { GlassButton } from "@/components/ui/Glass";
import { ScrambleText, type ScramblePhase } from "@/components/ui/ScrambleText";
import styles from "./about.module.scss";

interface AboutProps {
  scramble: ScramblePhase;
  // False while the section is still a picture on the laptop, where nothing can be clicked.
  interactive: boolean;
}

export function About({ scramble, interactive }: AboutProps) {
  return (
    <section aria-label="About" className={styles.about}>
      <div className={styles.inner}>
        <div className={styles.text}>
          <p className={styles.greeting}>Hi there 👋. I&apos;m</p>
          <h2 className={styles.name}>
            <span><ScrambleText text="Tamaghan" phase={scramble} /></span>
            <span><ScrambleText text="Maurya" phase={scramble} delay={350} /></span>
          </h2>
          <p className={styles.role}>
            <span>👨‍💻 <ScrambleText text="Software Engineer" phase={scramble} delay={700} /></span>
            <span>+</span>
            <ArtistNote live={interactive}>🎨 <ScrambleText text="Artist" phase={scramble} delay={1100} /></ArtistNote>
          </p>
          <p className={styles.bio}>
            Computer Science graduate from University at Buffalo. I build scalable,
            resilient UIs at Goldman Sachs and believe software should make everyday
            life genuinely better. Primary interests: front-end engineering, web
            applications, and automation.
          </p>
          <div className={`${styles.ctas} ${interactive ? styles.ctasShown : ""}`}>
            <GlassButton href={CONTACT.resume} tone="solid" icon={<FaFileDownload aria-hidden />}>
              Download CV
            </GlassButton>
            <GlassButton href="#contact">Get in touch</GlassButton>
          </div>
        </div>

        <div className={styles.photo}>
          <img
            src="/images/portrait.webp"
            srcSet="/images/portrait-480.webp 480w, /images/portrait.webp 900w"
            sizes="(max-width: 950px) 62vw, 400px"
            decoding="async"
            alt="Tamaghan Maurya smiling at a restaurant table" width={900}
            height={900}
          />
        </div>
      </div>
    </section>
  );
}
