import { useId } from "react";

const TILES =
  "M236 36H386A45 45 0 0 1 431 81V230A45 45 0 0 1 386 275H211A20 20 0 0 0 191 295V367A26 26 0 0 1 165 393H99A26 26 0 0 1 73 367V301A26 26 0 0 1 99 275H171A20 20 0 0 0 191 255V81A45 45 0 0 1 236 36Z";
const STAR =
  "M311 93C317 127 339 149 373 155C339 161 317 183 311 217C305 183 283 161 249 155C283 149 305 127 311 93Z";

/** Each glow is a site pastel, placed where the original logo has that hue. */
const GLOWS = [
  { cx: 415, cy: 60, r: 150, color: "#ffb8d4" },
  { cx: 215, cy: 265, r: 150, color: "#dfb5ff" },
  { cx: 345, cy: 250, r: 110, color: "#bdeaff" },
  { cx: 425, cy: 225, r: 95, color: "#aeeec2" },
  { cx: 85, cy: 290, r: 70, color: "#ffb8d4" },
  { cx: 90, cy: 385, r: 70, color: "#bdeaff" },
  { cx: 180, cy: 385, r: 62, color: "#aeeec2" },
];

interface PixelPerfectLogoProps {
  className?: string;
  /** Outline width in logo units (the mark is 358 units wide). Small sizes need a heavier line. */
  outline?: number;
}

/** Decorative by default: pair it with visible text or label the link around it. */
export function PixelPerfectLogo({ className, outline = 10 }: PixelPerfectLogoProps) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");

  return (
    <svg viewBox="66 29 372 371" className={className} aria-hidden="true" focusable="false">
      <defs>
        {GLOWS.map((glow, i) => (
          <radialGradient
            key={i}
            id={`${id}g${i}`}
            gradientUnits="userSpaceOnUse"
            cx={glow.cx}
            cy={glow.cy}
            r={glow.r}
          >
            <stop offset="0" stopColor={glow.color} />
            <stop offset="0.35" stopColor={glow.color} stopOpacity="0.8" />
            <stop offset="1" stopColor={glow.color} stopOpacity="0" />
          </radialGradient>
        ))}
      </defs>
      <path d={TILES} fill="#ffecdb" />
      {GLOWS.map((_, i) => (
        <path key={i} d={TILES} fill={`url(#${id}g${i})`} />
      ))}
      {outline > 0 && <path d={TILES} fill="none" stroke="#141413" strokeWidth={outline} />}
      <path d={STAR} fill="#141413" stroke="#141413" strokeWidth="15" strokeLinejoin="round" />
    </svg>
  );
}
