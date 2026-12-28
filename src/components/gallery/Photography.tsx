"use client";

import { PHOTOS } from "@/data/gallery";
import { useGallery } from "./GalleryContext";
import { Room } from "./Room";
import styles from "./room.module.scss";

export function Photography() {
  const { open } = useGallery();
  return open.photography ? (
    <Room
      id="photography"
      title="Photography"
      index="0004.5"
      intro={`${PHOTOS.length} photos, most of them taken inches from a puddle. Pick one to step closer.`}
      works={PHOTOS}
      className={styles.darkroom}
    />
  ) : null;
}
