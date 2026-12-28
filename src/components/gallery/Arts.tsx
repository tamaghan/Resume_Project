"use client";

import { PAINTINGS } from "@/data/gallery";
import { useGallery } from "./GalleryContext";
import { Room } from "./Room";

export function Arts() {
  const { open } = useGallery();
  return open.arts ? (
    <Room
      id="arts"
      title="Arts"
      index="0002.5"
      intro={`${PAINTINGS.length} paintings, all by hand. Pick one to step closer.`}
      works={PAINTINGS}
    />
  ) : null;
}
