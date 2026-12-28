"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { useTheme } from "next-themes";
import { NAV_LINKS } from "@/data/resume";
import { useGallery, type RoomId } from "@/components/gallery/GalleryContext";
import { trackSheen } from "@/components/ui/Glass";
import { LogoCoin } from "./LogoCoin";
import { PullCord } from "./PullCord";
import { ThemeSwitch } from "./ThemeSwitch";
import styles from "./nav.module.scss";

type NavLink = { id: string; label: string };

// The hidden rooms, each listed after the section it opens from.
const ROOM_LINKS: { id: RoomId; label: string; after: string }[] = [
  { id: "arts", label: "Arts", after: "about" },
  { id: "photography", label: "Photos", after: "skills" },
];

const withRooms = (open: Record<RoomId, boolean>): NavLink[] =>
  NAV_LINKS.flatMap((link) => [link, ...ROOM_LINKS.filter(({ id, after }) => after === link.id && open[id])]);

function useActiveSection(links: readonly NavLink[]): string {
  const [active, setActive] = useState("");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
          else setActive((current) => (current === entry.target.id ? "" : current));
        }
      },
      { rootMargin: "-45% 0px -54% 0px" },
    );
    for (const { id } of links) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [links]);

  return active;
}

// The top edge of the watched area is the line the active link goes by, and it has no bottom, so About
// only leaves it by scrolling up and out, even when a link jumps straight past.
function usePastAbout(): boolean {
  const [past, setPast] = useState(false);

  useEffect(() => {
    const about = document.getElementById("about");
    if (!about) return;
    const observer = new IntersectionObserver(
      (entries) => setPast(!entries[entries.length - 1].isIntersecting),
      { rootMargin: "-45% 0px 1000000px 0px" },
    );
    observer.observe(about);
    return () => observer.disconnect();
  }, []);

  return past;
}

export function Nav() {
  const { open: rooms } = useGallery();
  const links = useMemo(() => withRooms(rooms), [rooms]);
  const active = useActiveSection(links);
  const pastAbout = usePastAbout();
  const { resolvedTheme, setTheme } = useTheme();
  const toggleTheme = () => setTheme(resolvedTheme === "dark" ? "light" : "dark");
  const [open, setOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={styles.wrap}>
      <PullCord onPull={toggleTheme} hidden={open} />
      <nav className={`${styles.bar} ${active === "arts" ? styles.inGallery : ""} ${active === "photography" ? styles.inDarkroom : ""}`} aria-label="Main" onPointerMove={trackSheen}>
        <a href="#top" className={styles.logo} aria-label="Back to top">
          <LogoCoin resting={active === "about"} />
        </a>

        <ul className={styles.links}>
          {links.map(({ id, label }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className={active === id ? styles.active : ""}
                aria-current={active === id ? "location" : undefined}
              >
                {active === id && (
                  <motion.span
                    layoutId="nav-pill"
                    className={styles.pill}
                    transition={{ type: "spring", stiffness: 320, damping: 32 }}
                  />
                )}
                <span className={styles.label}>{label}</span>
              </a>
            </li>
          ))}
        </ul>

        <span className={`${styles.signature} ${pastAbout ? styles.signed : ""}`}>Tamaghan Maurya</span>

        <div className={styles.actions}>
          <ThemeSwitch onToggle={toggleTheme} />
          <button
            type="button"
            className={`${styles.iconButton} ${styles.menuButton} ${open ? styles.menuOpen : ""}`}
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            <span className={styles.burger} />
          </button>
        </div>

        <span className={styles.progress} aria-hidden>
          <motion.span style={{ scaleX: progress }} />
        </span>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.ul
            id="mobile-menu"
            className={styles.panel}
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.96 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            {links.map(({ id, label }) => (
              <li key={id}>
                <a href={`#${id}`} onClick={() => setOpen(false)}>{label}</a>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </header>
  );
}
