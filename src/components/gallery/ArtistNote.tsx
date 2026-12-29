"use client";

import type { ReactNode } from "react";
import { Message } from "@/components/ui/Message";
import { useGallery } from "./GalleryContext";
import styles from "./artistNote.module.scss";

interface ArtistNoteProps {
  // The message is only sent once the section can be clicked.
  live: boolean;
  children: ReactNode;
}

export function ArtistNote({ live, children }: ArtistNoteProps) {
  const { open, enter } = useGallery();
  return (
    <button type="button" className={styles.artist} onClick={() => enter("arts")} disabled={!live}>
      {children}
      <Message live={live} className={styles.thread}>
        <span className={styles.wide}>{open.arts ? "Gallery’s open 🖼️" : "psst, I paint. Tap me 👀"}</span>
        <span className={styles.narrow}>{open.arts ? "it’s open" : "peak it"}</span>
      </Message>
    </button>
  );
}
