"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { CONTACT } from "@/data/resume";
import styles from "./contact.module.scss";

const NYC_TIME = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: "America/New_York",
});

export function CityMap() {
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
