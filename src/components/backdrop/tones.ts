import { placeOnPage } from "@/lib/pageLayout";

export type Rgb = [number, number, number];

// One colour for each current in the lava, in the order the currents are listed there.
export interface Palette {
  light: Rgb[];
  dark: Rgb[];
}

const ABOUT: Palette = {
  light: [[0.16, 0.45, 1], [0.08, 0.78, 1], [0.56, 0.36, 1], [1, 0.3, 0.64], [1, 0.56, 0.16]],
  dark: [[0.05, 0.26, 0.92], [0, 0.42, 0.62], [0.4, 0.13, 0.88], [0.76, 0.04, 0.46], [0.7, 0.28, 0]],
};

// A single tone in two shades, alternating so that neighbours stand apart.
const shades = (light: [Rgb, Rgb], dark: [Rgb, Rgb]): Palette => {
  const spread = ([full, soft]: [Rgb, Rgb]) => [full, soft, full, soft, full];
  return { light: spread(light), dark: spread(dark) };
};

// In page order. Everything above the first of these is About.
const SECTIONS: [id: string, palette: Palette][] = [
  ["education", shades(
    [[0.38, 0.57, 0.95], [0.55, 0.7, 0.96]],
    [[0.05, 0.25, 0.82], [0.06, 0.34, 0.68]],
  )],
  ["skills", shades(
    [[0.3, 0.74, 0.78], [0.5, 0.82, 0.84]],
    [[0, 0.42, 0.46], [0.02, 0.36, 0.44]],
  )],
  ["experience", shades(
    [[0.59, 0.51, 0.93], [0.7, 0.64, 0.95]],
    [[0.35, 0.14, 0.82], [0.42, 0.2, 0.7]],
  )],
  ["projects", shades(
    [[0.97, 0.63, 0.4], [0.98, 0.75, 0.57]],
    [[0.68, 0.27, 0.02], [0.56, 0.28, 0.06]],
  )],
  ["certifications", shades(
    [[0.94, 0.52, 0.71], [0.96, 0.67, 0.8]],
    [[0.7, 0.06, 0.42], [0.56, 0.1, 0.42]],
  )],
  ["contact", shades(
    [[0.4, 0.75, 0.56], [0.57, 0.83, 0.68]],
    [[0, 0.44, 0.26], [0.06, 0.38, 0.26]],
  )],
];

const smooth = (v: number) => {
  const t = Math.max(0, Math.min(1, v));
  return t * t * (3 - 2 * t);
};

const mix = (a: Rgb, b: Rgb, t: number): Rgb => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

// The colours for the current scroll position. A section takes over while its top edge climbs
// from the bottom of the window to a third of the way down.
export function tonesInView(dark: number): Rgb[] {
  let tones = ABOUT.light.map((color, i) => mix(color, ABOUT.dark[i], dark));
  for (const [id, palette] of SECTIONS) {
    const section = placeOnPage(id);
    if (!section) continue;
    const top = (section.top - window.scrollY) / window.innerHeight;
    if (top >= 1) break;
    const weight = smooth((1 - top) / 0.67);
    tones = tones.map((color, i) => mix(color, mix(palette.light[i], palette.dark[i], dark), weight));
  }
  return tones;
}

export const easeTones = (from: Rgb[], to: Rgb[], t: number): Rgb[] =>
  from.map((color, i) => mix(color, to[i], t));
