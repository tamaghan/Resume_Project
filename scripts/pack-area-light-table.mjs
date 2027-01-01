// Writes src/components/hero/areaLightTable.ts. Only needed again if three.js changes its table:
//   node scripts/pack-area-light-table.mjs
import { writeFileSync } from "node:fs";
import { RectAreaLightTexturesLib } from "three/examples/jsm/lights/RectAreaLightTexturesLib.js";

RectAreaLightTexturesLib.init();
const tables = [RectAreaLightTexturesLib.LTC_FLOAT_1, RectAreaLightTexturesLib.LTC_FLOAT_2].map(({ image }) => image.data);

const ranges = [];
const packed = [];
for (const table of tables) {
  for (let channel = 0; channel < 4; channel++) {
    const values = Array.from({ length: table.length / 4 }, (_, i) => table[i * 4 + channel]);
    const low = Math.min(...values);
    const high = Math.max(...values);
    ranges.push([low, high].map((v) => Number(v.toFixed(6))));
    packed.push(...values.map((v) => (high > low ? Math.round(((v - low) / (high - low)) * 255) : 0)));
  }
}

writeFileSync(
  new URL("../src/components/hero/areaLightTable.ts", import.meta.url),
  `// Written by scripts/pack-area-light-table.mjs. Two tables of four channels each, one after the other, in
// bytes that run from the low to the high end of their channel's range.
export const RANGES: [low: number, high: number][] = ${JSON.stringify(ranges).replaceAll(",", ", ")};
export const PACKED = "${Buffer.from(packed).toString("base64")}";
`,
);
