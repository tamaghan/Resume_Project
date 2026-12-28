export interface Artwork {
  // Base name in /images/art, which holds a large and a "-sm" version of each.
  file: string;
  title: string;
  alt: string;
  width: number;
  height: number;
  // Its share of the wall's height.
  size: number;
  // Where it hangs between the top and bottom of the wall.
  at: "start" | "center" | "end";
}

// The wall from left to right.
export const PAINTINGS: Artwork[] = [
  { file: "sunflowers", title: "Sunflowers", alt: "Sunflowers in a white jug with blue brushwork", width: 1270, height: 1600, size: 0.94, at: "center" },
  { file: "surfacing", title: "Surfacing", alt: "A woman with wet black hair rising out of rippling blue water, eyes closed to the sky", width: 1141, height: 1458, size: 0.62, at: "start" },
  { file: "autumn", title: "Autumn Walk", alt: "A lone figure on a wet path between bright orange and yellow autumn trees", width: 1180, height: 1600, size: 0.72, at: "end" },
  { file: "colour-run", title: "Color Run", alt: "A figure drawn in dripping red, yellow and blue paint on black", width: 1245, height: 1600, size: 1, at: "end" },
  { file: "the-hat", title: "The Hat", alt: "Black and white painting of a woman whose wide striped hat hides her eyes", width: 841, height: 1067, size: 0.6, at: "start" },
  { file: "orange-lens", title: "Orange Lens", alt: "Pop art close-up of a face in round orange glasses, a cigarette between pink lips", width: 1271, height: 1600, size: 1, at: "center" },
  { file: "lights-out", title: "Lights Out", alt: "A navy Formula 1 car at speed on a track with orange and white curbs", width: 970, height: 743, size: 0.86, at: "center" },
  { file: "set-of-four", title: "Set of Four", alt: "Four small paintings in one frame: palm leaves under a dark red sun, a monstera leaf beside yellow arches, and line drawings of a woman holding herself and of a woman with flowers over her eyes", width: 1278, height: 1774, size: 1, at: "center" },
];
