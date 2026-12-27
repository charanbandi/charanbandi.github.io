import { useId } from "react";

const FACE =
  "'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, 'Times New Roman', serif";

const WAVE_Y = [38, 54, 70, 86];

function wave(y: number) {
  const up = y - 6;
  const down = y + 6;
  return [
    `M114 ${y}`,
    `C119.52 ${up} 121.48 ${up} 127 ${y}`,
    `S134.48 ${down} 140 ${y}`,
    `S147.48 ${up} 153 ${y}`,
    `S160.48 ${down} 166 ${y}`,
    `S173.48 ${up} 179 ${y}`,
    `S186.48 ${down} 192 ${y}`,
    `S199.48 ${up} 205 ${y}`,
    `S212.48 ${down} 218 ${y}`,
    `S225.48 ${up} 231 ${y}`,
  ].join(" ");
}

// Each cancellation has its own die, set between the curved place and year.
const motifs:Record<string,string>={
  california:'M-14 6-5-6 1 2 5-3 14 6Zm19-12a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
  foundry:'M-8-5h16q2 0 2 2v8q0 2-2 2H-8q-2 0-2-2v-8q0-2 2-2ZM0-6v-4m-1 0h2m-6 10v2m10-2v2m-6 2h2m-14-6v5m26-5v5',
  payments:'M-11-7H11V7H-11ZM-11-2H11M-7 3h6',
  vpn:'M-14 6h28m-24-13v15m20-15v15m-24-7q4-1 4-6Q0 10 10-5q0 5 4 6m-19-1v6m10-6v6',
  virginia:'M0-9 9-5V0Q8 6 0 10-8 6-9 0V-5ZM-4 0l3 3 6-6',
  research:'M-10-2A7 7 0 1 0 4-2A7 7 0 1 0-10-2M2 3l7 7',
  fairfax:'M-13-2 0-8 13-2 0 4ZM-8 1v5q8 5 16 0V1m4-2v7',
  campus:'M0 7Q-6 3-11 6V-7q5-3 11 1 6-4 11-1V6Q6 3 0 7ZM0-6V7',
  cyient:'M-13 1-2-2 2-9H5L4-2 13 0 4 2 5 9H2L-2 2Z',
  camera:'M-11-5H-5L-3-8H3L5-5H11V7H-11ZM-4 1a4 4 0 1 0 8 0a4 4 0 1 0-8 0',
  desk:'M-10-4H5V7H-10ZM5-3h3a4 4 0 0 1 0 8H5M-6-10v2m5-2v2',
  agents:'M-10-6h7v3h6v-3h7v8H7v3H4v3H1v3h-2V8h-3V5h-3V2h-3Z'
}

export default function Postmark({
  place,
  year,
  motif,
}: {
  motif?:string;
  place: string;
  year: string;
}) {
  const arcId = `pm${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      xmlnsXlink="http://www.w3.org/1999/xlink"
      viewBox="0 0 220 124"
      width="220"
      height="124"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      focusable="false"
      overflow="hidden"
      style={{ display: "block", width: "100%", height: "auto" }}
    >
      <defs>
        <path id={arcId} d="M 26.4 62 A 35.6 35.6 0 0 1 97.6 62" fill="none" />
      </defs>

      <circle
        cx="62"
        cy="62"
        r="48"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="butt"
        strokeDasharray="2.15 0.62"
      />
      <circle
        cx="62"
        cy="62"
        r="44.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.05"
      />

      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
      >
        {WAVE_Y.map((y) => (
          <path key={y} d={wave(y)} />
        ))}
      </g>

      <path transform="translate(62 59)" d={motifs[motif??'california']} fill="none"
        stroke="currentColor" strokeWidth="2.25" strokeLinejoin="round" strokeLinecap="round"/>

      <text
        x="62"
        y="83.5"
        textAnchor="middle"
        fill="currentColor"
        fontFamily={FACE}
        fontSize="11"
        letterSpacing="1.15"
        textRendering="geometricPrecision"
      >
        {year.trim()}
      </text>

      <text
        fill="currentColor"
        fontFamily={FACE}
        fontSize="9"
        textAnchor="middle"
        textRendering="geometricPrecision"
      >
        <textPath
          href={`#${arcId}`}
          xlinkHref={`#${arcId}`}
          startOffset="50%"
          textLength="94"
          lengthAdjust="spacing"
        >
          {place.trim().toUpperCase()}
        </textPath>
      </text>
    </svg>
  );
}
