// 24 shallow lobes around a circle, like a postmark seal.
export const SCALLOP = Array.from({ length: 24 }, (_, i) => {
  const at = (step: number) => {
    const angle = (step / 24) * Math.PI * 2;
    return `${(120 + 108 * Math.cos(angle)).toFixed(1)} ${(120 + 108 * Math.sin(angle)).toFixed(1)}`;
  };
  return `${i ? "" : `M${at(0)}`}A14.5 14.5 0 0 1 ${at(i + 1)}`;
}).join("");
