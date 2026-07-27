interface AreaChartProps {
  data: number[];
  width?: number;
  height?: number;
  stroke?: string;
  fill?: string;
}

/** Smooth-ish area chart, ported from the prototype's areaChart() helper. */
export function AreaChart({
  data,
  width = 860,
  height = 150,
  stroke = "#7c6cd6",
  fill = "rgba(124,108,214,.12)",
}: AreaChartProps) {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const pad = 8;
  const rng = max - min || 1;
  const step = (width - pad * 2) / (data.length - 1);
  const pts = data.map<[number, number]>((v, i) => [
    pad + i * step,
    height - pad - ((v - min) / rng) * (height - pad * 2 - 14) - 14,
  ]);
  const line = pts
    .map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1))
    .join(" ");
  const area =
    `M${pts[0][0]} ${height - pad} ` +
    pts.map((p) => `L${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ") +
    ` L${pts[pts.length - 1][0]} ${height - pad} Z`;
  const last = pts[pts.length - 1];
  const gid = `area-grad-${stroke.replace("#", "")}`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      height={height}
      preserveAspectRatio="none"
      style={{ overflow: "visible" }}
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={fill} />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gid})`} />
      <path
        d={line}
        fill="none"
        stroke={stroke}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={last[0]} cy={last[1]} r={4} fill={stroke} />
      <circle cx={last[0]} cy={last[1]} r={8} fill={stroke} opacity={0.2} />
    </svg>
  );
}
