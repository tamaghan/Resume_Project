"use client";

import { useEffect, useState } from "react";
import { Message } from "@/components/ui/Message";
import { OPENING_SECONDS } from "./constants";
import styles from "./hero.module.scss";

// Short enough to stay on one line above the laptop on a phone.
const TEXTS = [
  "have you scrolled down?",
  "dude have you scrolled yet?",
  "it’s crazy, try scrolling",
  "psst, there’s more down there",
  "i can wait. can you scroll?",
  "scroll. trust me on this one",
  "you up? scroll down",
];

const PATIENCE_MS = 5000;
const SCROLLED_PX = 12;

// A text from the laptop to anyone who has not found out that the page scrolls. The first scroll ends it for good.
export function ScrollNudge({ landed }: { landed: boolean }) {
  const [text, setText] = useState(TEXTS[0]);
  const [stage, setStage] = useState<"waiting" | "sent" | "over">("waiting");

  useEffect(() => {
    const onScroll = () => { if (window.scrollY > SCROLLED_PX) setStage("over"); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!landed || stage !== "waiting") return;
    const timer = setTimeout(() => {
      setText(TEXTS[Math.floor(Math.random() * TEXTS.length)]);
      setStage("sent");
    }, OPENING_SECONDS * 1000 + PATIENCE_MS);
    return () => clearTimeout(timer);
  }, [landed, stage]);

  return (
    <a href="#about" className={`${styles.nudge} ${stage === "sent" ? styles.sent : ""}`} inert={stage !== "sent"}>
      <Message live={stage !== "waiting"} fromRight>{text}</Message>
    </a>
  );
}
