export interface Artwork {
  // Base name in /images/art, which holds a large and a "-sm" version of each.
  file: string;
  title: string;
  alt: string;
  width: number;
  height: number;
  // Its share of the wall's height.
  size: number;
}

interface Hanging {
  works: Artwork[];
  at: "start" | "center" | "end";
}

// The wall from left to right. Works that share a hanging are stacked.
export const WALL: Hanging[] = [
  {
    at: "center",
    works: [
      { file: "sunflowers", title: "Sunflowers", alt: "Sunflowers in a white jug with blue brushwork", width: 1270, height: 1600, size: 0.94 },
    ],
  },
  {
    at: "start",
    works: [
      { file: "surfacing", title: "Surfacing", alt: "A woman with wet black hair rising out of rippling blue water, eyes closed to the sky", width: 1141, height: 1458, size: 0.62 },
    ],
  },
  {
    at: "end",
    works: [
      { file: "autumn", title: "Autumn Walk", alt: "A lone figure on a wet path between bright orange and yellow autumn trees", width: 1180, height: 1600, size: 0.72 },
    ],
  },
  {
    at: "center",
    works: [
      { file: "lights-out", title: "Lights Out", alt: "A navy Formula 1 car at speed on a track with orange and white curbs", width: 970, height: 743, size: 0.86 },
    ],
  },
  {
    at: "end",
    works: [
      { file: "colour-run", title: "Color Run", alt: "A figure drawn in dripping red, yellow and blue paint on black", width: 1245, height: 1600, size: 1 },
    ],
  },
  {
    at: "start",
    works: [
      { file: "the-hat", title: "The Hat", alt: "Black and white painting of a woman whose wide striped hat hides her eyes", width: 841, height: 1067, size: 0.6 },
    ],
  },
  {
    at: "center",
    works: [
      { file: "palm", title: "Palm", alt: "Two palm leaves in a brown bowl under a dark red sun", width: 626, height: 874, size: 0.45 },
      { file: "crescent", title: "Crescent", alt: "Line drawing of a woman holding herself over yellow, pink and brown half circles", width: 625, height: 874, size: 0.45 },
    ],
  },
  {
    at: "center",
    works: [
      { file: "monstera", title: "Monstera", alt: "A textured green monstera leaf beside yellow and brown arches", width: 622, height: 870, size: 0.45 },
      { file: "blindfold", title: "Blindfold", alt: "Line drawing of a woman with flowers covering her eyes", width: 625, height: 874, size: 0.45 },
    ],
  },
  {
    at: "center",
    works: [
      { file: "orange-lens", title: "Orange Lens", alt: "Pop art close-up of a face in round orange glasses, a cigarette between pink lips", width: 1271, height: 1600, size: 1 },
    ],
  },
];

export const PAINTINGS = WALL.flatMap(({ works }) => works);
