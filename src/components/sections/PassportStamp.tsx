import type { ReactNode } from "react";
import type { Stamp } from "@/data/resume";
import styles from "./passportStamp.module.scss";

// 24 shallow lobes around a circle, like a postmark seal.
export const SCALLOP = Array.from({ length: 24 }, (_, i) => {
  const at = (step: number) => {
    const angle = (step / 24) * Math.PI * 2;
    return `${(120 + 108 * Math.cos(angle)).toFixed(1)} ${(120 + 108 * Math.sin(angle)).toFixed(1)}`;
  };
  return `${i ? "" : `M${at(0)}`}A14.5 14.5 0 0 1 ${at(i + 1)}`;
}).join("");

const FRAMES: Record<Stamp["shape"], ReactNode> = {
  circle: (
    <>
      <circle cx="120" cy="120" r="114" strokeWidth="5" />
      <circle cx="120" cy="120" r="72" strokeWidth="2" />
    </>
  ),
  dashed: (
    <>
      <circle cx="120" cy="120" r="114" strokeWidth="6" strokeDasharray="13 6" />
      <circle cx="120" cy="120" r="72" strokeWidth="2" />
    </>
  ),
  scallop: (
    <>
      <path d={`${SCALLOP}Z`} strokeWidth="4" />
      <circle cx="120" cy="120" r="72" strokeWidth="2" />
    </>
  ),
  rect: (
    <>
      <rect x="6" y="28" width="228" height="184" rx="14" strokeWidth="5" />
      <rect x="15" y="37" width="210" height="166" rx="8" strokeWidth="2" />
    </>
  ),
  oval: (
    <>
      <ellipse cx="120" cy="120" rx="117" ry="96" strokeWidth="5" />
      <ellipse cx="120" cy="120" rx="107" ry="86" strokeWidth="2" />
    </>
  ),
  octagon: (
    <>
      <path d="M72 8H168L232 72V168L168 232H72L8 168V72Z" strokeWidth="5" />
      <path d="M76 18H164L222 76V164L164 222H76L18 164V76Z" strokeWidth="2" />
    </>
  ),
};

const ROUND: Stamp["shape"][] = ["circle", "dashed", "scallop"];

// Roboto Mono glyphs are 0.6em wide, so a line's width is known up front.
const fit = (text: string, width: number, max: number) =>
  Math.min(max, width / (text.length * 0.6));

interface PassportStampProps {
  stamp: Stamp;
  role: string;
  date: string;
}

export function PassportStamp({ stamp, role, date }: PassportStampProps) {
  // Not useId: the dev server and the browser can disagree on those after an edit.
  const id = `stamp-${stamp.name}-${date}-`.replace(/[^\w-]+/g, "-");
  const round = ROUND.includes(stamp.shape);

  return (
    <svg className={styles.stamp} viewBox="-6 -6 252 252">
      <defs>
        <filter id={`${id}ink`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.11" numOctaves="4" seed={stamp.name.length} />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -4.5 0 0 0 3.65" />
          <feComposite in="SourceGraphic" operator="in" />
        </filter>
        <path id={`${id}top`} d="M34 120A86 86 0 0 1 206 120" />
        <path id={`${id}bottom`} d="M22 120A98 98 0 0 0 218 120" />
      </defs>

      <g filter={`url(#${id}ink)`}>
        <g fill="none" stroke="currentColor" strokeLinejoin="round">{FRAMES[stamp.shape]}</g>
        {round ? (
          <>
            <text fontSize="18" letterSpacing="1.5">
              <textPath href={`#${id}top`} startOffset="50%">{stamp.name}</textPath>
            </text>
            <text fontSize={fit(role, 215, 16)} letterSpacing="1">
              <textPath href={`#${id}bottom`} startOffset="50%">{role}</textPath>
            </text>
            <path d="M72 97H168M72 143H168" stroke="currentColor" strokeWidth="2" />
            <text x="120" y="129" fontSize="25">{date}</text>
          </>
        ) : (
          <>
            <text x="120" y="101" fontSize={fit(stamp.name, 172, 28)}>{stamp.name}</text>
            <path d="M44 112H196" stroke="currentColor" strokeWidth="2" />
            <text x="120" y="145" fontSize="29">{date}</text>
            <text x="120" y="168" fontSize={fit(role, 132, 13)}>{role}</text>
          </>
        )}
      </g>
    </svg>
  );
}
