"use client";

import { useEffect, useState } from "react";
import { CONTACT } from "@/data/resume";
import { lottieHover } from "@/components/ui/Lottie";
import { SOCIALS } from "@/components/ui/socials";
import styles from "./rails.module.scss";

type RailState = "hidden" | "page" | "contact";

export function SideRails() {
  const [state, setState] = useState<RailState>("hidden");

  useEffect(() => {
    const update = () => {
      const about = document.getElementById("about");
      const contact = document.getElementById("contact");
      if (!about || !contact) return;
      const vh = window.innerHeight;
      const room = document.getElementById("arts")?.getBoundingClientRect();
      const inGallery = !!room && room.top < vh * 0.9 && room.bottom > vh * 0.4;
      const contactTop = contact.getBoundingClientRect().top;
      // The wall slides past the full width of the screen, so it needs both edges clear.
      if (inGallery || about.getBoundingClientRect().top > vh * 0.12) setState("hidden");
      else if (contactTop < vh * 0.45) setState("contact");
      else setState("page");
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <aside className={`${styles.rails} ${styles[state]}`} aria-label="Social links" inert={state !== "page"}>
      <div className={styles.socials}>
        {SOCIALS.map(({ label, href, lottie, speed }) => (
          <a key={href} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} {...lottieHover}>
            <lottie-player src={lottie} background="transparent" speed={speed} />
          </a>
        ))}
      </div>
      <a href={`mailto:${CONTACT.email}`} className={styles.email}>{CONTACT.email}</a>
    </aside>
  );
}
