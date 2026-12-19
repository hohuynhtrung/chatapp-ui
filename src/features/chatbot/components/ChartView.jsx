const COLORS = [
  "#0f9d8a",
  "#e8a33d",
  "#5b8def",
  "#d9577a",
  "#8b6fd6",
  "#6bb04a",
];
const W = 600;
const H = 320;
const M = { top: 20, right: 16, bottom: 64, left: 56 };
const fmt = (v) => v.toLocaleString("vi-VN", { maximumFractionDigits: 2 });
const short = (s, n = 12) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

const niceCeil = (v) => {
  if (v <= 0) return 0;
  const p = 10 ** Math.floor(Math.log10(v));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
};

function Legend({ items }) {
  return (
    <div className="mt-2 flex flex-wrap justify-center gap-3 text-xs text-slate-600">
      {items.map((it, i) => (
        <span key={i} className="flex items-center gap-1.5">
          <span
            className="size-2.5 rounded-sm"
            style={{ background: COLORS[i % COLORS.length] }}
          />
          {it}
        </span>
      ))}
    </div>
  );
}

function AxisChart({ chart }) {
  const all = chart.series.flatMap((s) => s.values);
  const max = niceCeil(Math.max(0, ...all));
  const min = -niceCeil(Math.max(0, -Math.min(0, ...all)));
  const span = max - min || 1;
  const plotW = W - M.left - M.right;
  const plotH = H - M.top - M.bottom;
  const n = chart.labels.length;
  const band = plotW / n;
  const x = (i) => M.left + band * i + band / 2;
  const y = (v) => M.top + ((max - v) / span) * plotH;
  const ticks = Array.from({ length: 5 }, (_, i) => min + (span * i) / 4);
  const barW = Math.min(40, (band * 0.8) / chart.series.length);
  const color = (i) => COLORS[i % COLORS.length];

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full"
      role="img"
      aria-label={chart.title}
    >
      {ticks.map((t, i) => (
        <g key={i}>
          <line
            x1={M.left}
            x2={W - M.right}
            y1={y(t)}
            y2={y(t)}
            className="stroke-slate-200"
          />
          <text
            x={M.left - 8}
            y={y(t)}
            dy="0.32em"
            textAnchor="end"
            className="fill-slate-500 text-[11px]"
          >
            {fmt(t)}
          </text>
        </g>
      ))}
      {chart.type === "bar"
        ? chart.series.map((s, si) =>
            s.values.map((v, i) => (
              <rect
                key={`${si}-${i}`}
                x={x(i) - (barW * chart.series.length) / 2 + si * barW}
                y={Math.min(y(v), y(0))}
                width={barW - 2}
                height={Math.abs(y(v) - y(0))}
                rx="2"
                fill={color(si)}
              >
                <title>{`${s.name}, ${chart.labels[i]}: ${fmt(v)}`}</title>
              </rect>
            )),
          )
        : chart.series.map((s, si) => (
            <g key={si}>
              <polyline
                fill="none"
                strokeWidth="2.5"
                stroke={color(si)}
                points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(" ")}
              />
              {s.values.map((v, i) => (
                <circle key={i} cx={x(i)} cy={y(v)} r="3.5" fill={color(si)}>
                  <title>{`${s.name}, ${chart.labels[i]}: ${fmt(v)}`}</title>
                </circle>
              ))}
            </g>
          ))}
      {chart.labels.map((l, i) => (
        <text
          key={i}
          transform={`translate(${x(i)} ${H - M.bottom + 14}) rotate(${n > 6 ? -30 : 0})`}
          textAnchor={n > 6 ? "end" : "middle"}
          className="fill-slate-600 text-[11px]"
        >
          {short(l)}
        </text>
      ))}
    </svg>
  );
}

function PieChart({ chart }) {
  const values = chart.series[0].values;
  const total = values.reduce((a, b) => a + b, 0);
  const cx = 130;
  const cy = 130;
  const r = 110;
  let angle = -Math.PI / 2;
  const slices = values.map((v, i) => {
    const a = (v / total) * Math.PI * 2;
    const x1 = cx + r * Math.cos(angle);
    const y1 = cy + r * Math.sin(angle);
    angle += a;
    const x2 = cx + r * Math.cos(angle);
    const y2 = cy + r * Math.sin(angle);
    return {
      i,
      v,
      d: `M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${a > Math.PI ? 1 : 0} 1 ${x2},${y2} Z`,
    };
  });
  const full = values.filter(Boolean).length === 1;

  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <svg
        viewBox="0 0 260 260"
        className="w-56 shrink-0"
        role="img"
        aria-label={chart.title}
      >
        {slices.map(({ i, v, d }) =>
          v === 0 ? null : full ? (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={r}
              fill={COLORS[i % COLORS.length]}
            />
          ) : (
            <path
              key={i}
              d={d}
              fill={COLORS[i % COLORS.length]}
              className="stroke-white"
              strokeWidth="1.5"
            >
              <title>{`${chart.labels[i]}: ${fmt(v)}`}</title>
            </path>
          ),
        )}
      </svg>
      <ul className="space-y-1 text-sm">
        {values.map((v, i) => (
          <li key={i} className="flex items-center gap-2">
            <span
              className="size-2.5 shrink-0 rounded-sm"
              style={{ background: COLORS[i % COLORS.length] }}
            />
            {short(chart.labels[i], 24)} ({((v / total) * 100).toFixed(1)}%)
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function ChartView({ chart }) {
  return (
    <figure className="mt-3 max-w-xl rounded-xl border border-slate-200 bg-white p-3">
      <figcaption className="mb-2 text-center text-sm font-medium">
        {chart.title}
      </figcaption>
      {chart.type === "pie" ? (
        <PieChart chart={chart} />
      ) : (
        <>
          <AxisChart chart={chart} />
          {chart.series.length > 1 && (
            <Legend items={chart.series.map((s) => s.name)} />
          )}
        </>
      )}
    </figure>
  );
}
