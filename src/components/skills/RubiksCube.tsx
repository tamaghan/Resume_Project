// Three faces of nine stickers each, seen from a corner.
const CUBE_FACES = [
  { place: "matrix(0.866 0.5 -0.866 0.5 12 1.5)", stickers: "wywwwryww" },
  { place: "matrix(0.866 0.5 0 1 2.9 6.75)", stickers: "gggogbggo" },
  { place: "matrix(0.866 -0.5 0 1 12 12)", stickers: "rrbrrrwrr" },
];
const STICKERS: Record<string, string> = { w: "#fff", y: "#ffd500", r: "#e0262b", o: "#ff6a00", g: "#00a651", b: "#0a5bd6" };

export function RubiksCube() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      {CUBE_FACES.map(({ place, stickers }) => (
        <g key={place} transform={place}>
          <rect width="10.5" height="10.5" fill="#15171a" />
          {[...stickers].map((color, i) => (
            <rect key={i} x={0.4 + (i % 3) * 3.4} y={0.4 + Math.floor(i / 3) * 3.4} width="2.9" height="2.9" rx="0.5" fill={STICKERS[color]} />
          ))}
        </g>
      ))}
    </svg>
  );
}
