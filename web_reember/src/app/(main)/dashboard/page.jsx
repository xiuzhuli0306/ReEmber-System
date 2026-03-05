"use client";

import React, { useEffect, useMemo, useState } from "react";

function Card({ children, className = "" }) {
  return (
    <section
      className={[
        "w-full rounded-2xl bg-white shadow-sm ring-1 ring-black/5",
        className,
      ].join(" ")}
    >
      {children}
    </section>
  );
}

function Divider() {
  return <div className="h-14 w-px bg-gray-200" />;
}

function Skeleton({ className = "" }) {
  return (
    <div
      className={[
        "animate-pulse rounded-lg bg-gray-100 ring-1 ring-black/5",
        className,
      ].join(" ")}
    />
  );
}

function StatBlock({ value, label }) {
  return (
    <div className="flex-1 py-5 text-center">
      <div className="text-3xl font-semibold text-secondbrown">{value}</div>
      <div className="mt-1 text-sm text-secondbrown/80">{label}</div>
    </div>
  );
}

/** ---------- Donut (SVG)  ---------- */
function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function arcPath(cx, cy, r, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`;
}

function DonutWithLeaders({ segments, centerTop, centerBottom }) {
  const arcs = useMemo(() => {
    const total = segments.reduce((s, x) => s + x.value, 0);
    let angle = 0;
    return segments.map((seg) => {
      const sweep = total === 0 ? 0 : (seg.value / total) * 360;
      const start = angle;
      const end = angle + sweep;
      angle = end;
      return {
        ...seg,
        startAngle: start,
        endAngle: end,
        midAngle: (start + end) / 2,
      };
    });
  }, [segments]);

  const w = 380;
  const h = 220;
  const cx = 190;
  const cy = 95;
  const outerR = 68;
  const innerR = 46;
  const leaderR = outerR + 8;
  const elbow = 18;

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full">
        {arcs.map((a) => (
          <path
            key={a.label}
            d={arcPath(cx, cy, outerR, a.startAngle, a.endAngle)}
            fill="none"
            stroke={a.color}
            strokeWidth={outerR - innerR}
            strokeLinecap="butt"
          />
        ))}

        <circle cx={cx} cy={cy} r={innerR - 2} fill="white" />
        <text
          x={cx}
          y={cy - 4}
          textAnchor="middle"
          fontSize="14"
          fontWeight="700"
          fill="#6B7280"
        >
          {centerTop}
        </text>
        <text
          x={cx}
          y={cy + 14}
          textAnchor="middle"
          fontSize="11"
          fontWeight="500"
          fill="#9CA3AF"
        >
          {centerBottom}
        </text>

        {arcs.map((a) => {
          const p1 = polarToCartesian(cx, cy, leaderR, a.midAngle);
          const right = p1.x >= cx;
          const p2 = { x: p1.x + (right ? elbow : -elbow), y: p1.y };
          const p3 = { x: right ? cx + 100 : cx - 100, y: p2.y };

          const labelX = right ? p3.x + 6 : p3.x - 6;
          const anchor = right ? "start" : "end";

          return (
            <g key={a.label}>
              <path
                d={`M ${p1.x} ${p1.y} L ${p2.x} ${p2.y} L ${p3.x} ${p3.y}`}
                fill="none"
                stroke="#D1D5DB"
                strokeWidth="2"
              />
              <circle cx={p1.x} cy={p1.y} r="2.2" fill="#D1D5DB" />

              <text
                x={labelX}
                y={p3.y - 2}
                textAnchor={anchor}
                fontSize="12"
                fontWeight="700"
                fill="#6B7280"
              >
                {a.value}
              </text>
              <text
                x={labelX}
                y={p3.y + 12}
                textAnchor={anchor}
                fontSize="10.5"
                fontWeight="500"
                fill="#9CA3AF"
              >
                {a.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/** ---------- Bars (SVG) ---------- */
function BarsSvg({ values, topLabel = "$4k", highlightIndex }) {
  const w = 320;
  const h = 140;
  const padding = 18;
  const chartH = 92;
  const baseY = 110;
  const gap = 18;
  const barW = 44;

  const max = Math.max(...values, 1);
  const x0 = (w - (values.length * barW + (values.length - 1) * gap)) / 2;

  const formatLabel = (n) => {
    const s = String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return `$${s}`;
  };

  return (
    <div className="mt-3 w-full">
      <div className="text-xs text-gray-400">{topLabel}</div>

      <svg viewBox={`0 0 ${w} ${h}`} className="mt-2 w-full">
        <line
          x1={padding}
          y1={baseY}
          x2={w - padding}
          y2={baseY}
          stroke="#E5E7EB"
          strokeWidth="2"
        />

        {values.map((v, i) => {
          const barH = Math.max(10, Math.round((v / max) * chartH));
          const x = x0 + i * (barW + gap);
          const y = baseY - barH;
          const isHighlight = i === highlightIndex;

          return (
            <g key={i}>
              {isHighlight && (
                <g>
                  <rect
                    x={x + barW - 58}
                    y={y - 26}
                    rx="7"
                    ry="7"
                    width="62"
                    height="22"
                    fill="#F3F4F6"
                    stroke="rgba(0,0,0,0.06)"
                  />
                  <text
                    x={x + barW - 27}
                    y={y - 11}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="700"
                    fill="#6B7280"
                  >
                    {formatLabel(v)}
                  </text>
                </g>
              )}

              <rect x={x} y={y} width={barW} height={barH} rx="10" fill="#CBD5E1" />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

const MOCK_DASHBOARD = {
  stats: { categories: 12, totalStock: 250, value: 598 },
  donut: [
    { label: "Category A", value: 704 },
    { label: "Category B", value: 533 },
    { label: "Category C", value: 367 },
  ],
  bars: [2800, 3400, 3800, 2488],
};

export default function DashboardPage() {
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [data, setData] = useState(null);
  const [isMock, setIsMock] = useState(false);

  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        setStatus("loading");

        // Real endpoint first (future)
        const res = await fetch("/api/dashboard", { cache: "no-store" });

        if (!res.ok) throw new Error("API not available");

        const json = await res.json();
        if (!alive) return;

        const hasStats =
          json?.stats &&
          typeof json.stats.categories === "number" &&
          typeof json.stats.totalStock === "number" &&
          typeof json.stats.value === "number";

        const hasCharts =
          Array.isArray(json?.donut) &&
          json.donut.length > 0 &&
          Array.isArray(json?.bars) &&
          json.bars.length > 0;

        if (!hasStats || !hasCharts) throw new Error("API returned empty");

        setIsMock(false);
        setData(json);
        setStatus("ready");
      } catch {
        if (!alive) return;

        // Fallback to mock demo data (present UI like Catalog)
        setIsMock(true);
        setData(MOCK_DASHBOARD);
        setStatus("ready");
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="w-full max-w-md px-4 pb-10 pt-4">
      {/* Optional: small badge to indicate demo data */}
      {status === "ready" && isMock && (
        <div className="mb-3 inline-flex rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600 ring-1 ring-black/5">
          Demo data
        </div>
      )}

      {/* Summary stats */}
      <Card className="overflow-hidden">
        {status === "loading" ? (
          <div className="flex items-center p-4">
            <Skeleton className="h-16 flex-1" />
            <div className="w-4" />
            <Skeleton className="h-16 flex-1" />
            <div className="w-4" />
            <Skeleton className="h-16 flex-1" />
          </div>
        ) : (
          <div className="flex items-center">
            <StatBlock value={data.stats.categories} label="Categories" />
            <Divider />
            <StatBlock value={data.stats.totalStock} label="Total Stock" />
            <Divider />
            <StatBlock value={data.stats.value} label="Value" />
          </div>
        )}
      </Card>

      {/* Donut / Graphs */}
      <Card className="mt-5 p-4">
        <div className="text-sm font-semibold text-primary">Some Graphs</div>
        {status === "loading" ? (
          <div className="mt-3">
            <Skeleton className="h-[180px] w-full" />
          </div>
        ) : (
          <div className="mt-2">
            <DonutWithLeaders
              centerTop={`$${data.stats.value}`}
              centerBottom="Total"
              segments={data.donut.map((d, idx) => ({
                ...d,
                color: ["#6B7280", "#94A3B8", "#E5E7EB"][idx % 3],
              }))}
            />
          </div>
        )}
      </Card>

      {/* Stats bar chart */}
      <Card className="mt-5 p-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-primary">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-gray-100 text-gray-500">
            📊
          </span>
          <span>Some Stats</span>
        </div>

        {status === "loading" ? (
          <div className="mt-3">
            <Skeleton className="h-[140px] w-full" />
          </div>
        ) : (
          <BarsSvg values={data.bars} highlightIndex={data.bars.length - 1} />
        )}
      </Card>
    </div>
  );
}