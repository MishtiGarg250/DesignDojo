const WAVES = [
  "M0,20 C260,72 520,-12 820,28 C1100,66 1300,12 1440,26 L1440,60 L0,60 Z",
  "M0,34 C300,-8 620,66 960,22 C1180,-4 1340,34 1440,18 L1440,60 L0,60 Z",
  "M0,18 C280,68 620,-10 920,34 C1160,68 1340,12 1440,24 L1440,60 L0,60 Z",
];

/** Curved transition between two full-width colour bands. */
export function WaveDivider({ from, to, shape = 0 }: { from: string; to: string; shape?: 0 | 1 | 2 }) {
  return (
    <div style={{ backgroundColor: from }}>
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 60"
        preserveAspectRatio="none"
        className="-mb-px block h-10 w-full sm:h-14"
      >
        <path d={WAVES[shape]} fill={to} />
      </svg>
    </div>
  );
}
