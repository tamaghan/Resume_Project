import type { ComponentType } from "react";
import {
  Bash, Bootstrap5, CPlusPlus, CSS3, Django, HTML5, Java, JavaScript, Linux, NodeJs, Python,
  React as ReactLogo, TypeScript,
} from "developer-icons";
import { FaApple, FaCamera, FaWindows } from "react-icons/fa";
import { SiRaspberrypi } from "react-icons/si";
import type { RoomId } from "@/components/gallery/GalleryContext";
import { RubiksCube } from "./RubiksCube";

export interface Tag {
  label: string;
  Icon: ComponentType;
  color?: string;
  // Solid gold, and opens a hidden room.
  opens?: RoomId;
  // Silver, and links to another site.
  href?: string;
}

// Seconds for one full loop: every row drifts at its own pace.
export const ROWS: { seconds: number; startAt?: number; tags: Tag[] }[] = [
  {
    seconds: 80,
    tags: [
      { label: "TypeScript", Icon: TypeScript },
      { label: "Python", Icon: Python },
      { label: "Linux", Icon: Linux },
      { label: "React", Icon: ReactLogo },
      { label: "HTML", Icon: HTML5 },
      { label: "Raspbian", Icon: SiRaspberrypi, color: "#c51a4a" },
    ],
  },
  {
    seconds: 115,
    // Tags come in from the left, last one first, so phones show the gold and silver ones from the start.
    startAt: 0.11,
    tags: [
      { label: "Node.js", Icon: NodeJs },
      { label: "Java", Icon: Java },
      { label: "macOS", Icon: FaApple },
      { label: "CSS", Icon: CSS3 },
      { label: "Django", Icon: Django },
      { label: "Photography", Icon: FaCamera, opens: "photography" },
    ],
  },
  {
    seconds: 95,
    startAt: 0.14,
    tags: [
      { label: "JavaScript", Icon: JavaScript },
      { label: "Bash", Icon: Bash },
      { label: "Bootstrap", Icon: Bootstrap5 },
      { label: "C++", Icon: CPlusPlus },
      { label: "Windows", Icon: FaWindows, color: "#0078d4" },
      { label: "Rubik’s Cube", Icon: RubiksCube, href: "https://www.worldcubeassociation.org/persons/2016MAUR04" },
    ],
  },
];
