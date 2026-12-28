"use client";

import type { PointerEvent, ReactNode } from "react";
import { FaExternalLinkAlt, FaGithub, FaHistory, FaRegFilePdf, FaYoutube } from "react-icons/fa";
import type { LinkKind, ResumeLink } from "@/data/resume";
import styles from "./glass.module.scss";

const LINK_ICONS: Record<LinkKind, typeof FaGithub> = {
  link: FaExternalLinkAlt,
  github: FaGithub,
  pdf: FaRegFilePdf,
  video: FaYoutube,
  timetravel: FaHistory,
};

// Writes the pointer position to CSS variables so the sheen follows it without re-rendering.
export function trackSheen(e: PointerEvent<HTMLElement>) {
  const box = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - box.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - box.top}px`);
}

interface GlassCardProps {
  children: ReactNode;
  className?: string;
}

export function GlassCard({ children, className = "" }: GlassCardProps) {
  return (
    <div className={`${styles.card} ${className}`} onPointerMove={trackSheen}>
      {children}
    </div>
  );
}

interface GlassButtonProps {
  href: string;
  children: ReactNode;
  icon?: ReactNode;
  tone?: "clear" | "solid";
}

export function GlassButton({ href, children, icon, tone = "clear" }: GlassButtonProps) {
  const opensNewTab = !href.startsWith("#");
  return (
    <a
      href={href}
      className={`${styles.button} ${tone === "solid" ? styles.solid : ""}`}
      onPointerMove={trackSheen}
      {...(opensNewTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {icon}
      <span>{children}</span>
    </a>
  );
}

export function LinkRow({ links, owner }: { links: ResumeLink[]; owner: string }) {
  return (
    <div className={styles.linkRow}>
      {links.map(({ label, href, kind }) => {
        const Icon = LINK_ICONS[kind];
        return (
          <GlassButton key={href} href={href} icon={<Icon aria-hidden />}>
            {label}
            <span className={styles.srOnly}> for {owner}</span>
          </GlassButton>
        );
      })}
    </div>
  );
}
