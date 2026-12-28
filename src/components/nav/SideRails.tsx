"use client";

import { useEffect, useState } from "react";
import { CONTACT } from "@/data/resume";
import type { RoomId } from "@/components/gallery/GalleryContext";
import { Lottie, lottieHover } from "@/components/ui/Lottie";
import { placeOnPage } from "@/components/ui/pageLayout";
import { SOCIALS } from "@/components/ui/socials";
import styles from "./rails.module.scss";

const ROOMS: RoomId[] = ["arts", "photography"];

type RailState = "hidden" | "page" | "contact";

export function SideRails() {
  const [state, setState] = useState<RailState>("hidden");

  useEffect(() => {
    const update = () => {
      const about = placeOnPage("about");
      const contact = placeOnPage("contact");
      if (!about || !contact) return;
      const vh = window.innerHeight;
      const y = window.scrollY;
      const inGallery = ROOMS.some((id) => {
        const room = placeOnPage(id);
        return !!room && room.top - y < vh * 0.9 && room.top + room.height - y > vh * 0.4;
      });
      // The wall slides past the full width of the screen, so it needs both edges clear.
      if (inGallery || about.top - y > vh * 0.12) setState("hidden");
      else if (contact.top - y < vh * 0.45) setState("contact");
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
            <Lottie src={lottie} speed={speed} />
          </a>
        ))}
      </div>
      <a href={`mailto:${CONTACT.email}`} className={styles.email}>{CONTACT.email}</a>
    </aside>
  );
}
