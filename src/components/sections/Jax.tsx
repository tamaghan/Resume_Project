"use client";

import { useEffect, useState } from "react";
import { CAT } from "@/data/resume";
import { Reveal } from "@/components/ui/Reveal";
import { PhotoWall } from "./PhotoWall";
import styles from "./jax.module.scss";

const NYC_DATE = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "numeric",
  day: "numeric",
  timeZone: "America/New_York",
});

const count = (n: number, unit: string) => `${n} ${unit}${n === 1 ? "" : "s"}`;

function describeAge(now: Date): string {
  const parts = Object.fromEntries(NYC_DATE.formatToParts(now).map(({ type, value }) => [type, Number(value)]));
  const { year, month, day } = CAT.born;
  const months = (parts.year - year) * 12 + (parts.month - month) - (parts.day < day ? 1 : 0);
  const years = Math.floor(months / 12);
  if (parts.month === month && parts.day === day) return `turning ${years} today 🎂`;
  const rest = months % 12;
  return `${count(years, "year")}${rest ? ` and ${count(rest, "month")}` : ""} old`;
}

export function Jax() {
  // Worked out after mount: the exported page can't know what day it is for the visitor.
  const [age, setAge] = useState("");
  useEffect(() => setAge(describeAge(new Date())), []);

  return (
    <div className={styles.jax}>
      <Reveal from="up">
        <h3>{CAT.name} might, though.</h3>
        <p>My cat and head of security{age && `, ${age}`}.</p>
      </Reveal>
      <div className={styles.prints}><PhotoWall photos={CAT.photos} layout="row" /></div>
    </div>
  );
}
