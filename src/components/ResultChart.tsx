import type { Trade, TradeResult } from "../types";

const resultColors: Record<TradeResult, string> = {
  Win: "#157f3d",
  Loss: "#b34236",
  Breakeven: "#9a6b13",
  Pending: "#6f746c",
  Canceled: "#4f5f8f",
};

interface ChartBucket {
  date: string;
  Win: number;
  Loss: number;
  Breakeven: number;
  Pending: number;
  Canceled: number;
}

export function ResultChart({ trades }: { trades: Trade[] }) {
  const buckets = trades
    .reduce<ChartBucket[]>((items, trade) => {
      const date = trade.date || "No date";
      const existing = items.find((item) => item.date === date);
      if (existing) {
        existing[trade.result] += 1;
        return items;
      }
      items.push({ date, Win: 0, Loss: 0, Breakeven: 0, Pending: 0, Canceled: 0, [trade.result]: 1 });
      return items;
    }, [])
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-18);

  if (!buckets.length) {
    return (
      <div className="chart-empty">
        <h2>Trade results over time</h2>
        <p>Saved trades will appear as a result chart here.</p>
      </div>
    );
  }

  const width = 900;
  const height = 280;
  const paddingX = 48;
  const paddingY = 34;
  const plotWidth = width - paddingX * 2;
  const plotHeight = height - paddingY * 2;
  const maxTotal = Math.max(
    1,
    ...buckets.map((bucket) => bucket.Win + bucket.Loss + bucket.Breakeven + bucket.Pending + bucket.Canceled),
  );
  const slot = plotWidth / buckets.length;
  const barWidth = Math.min(34, slot * 0.58);

  return (
    <section className="chart-panel" aria-label="Trade results over time">
      <div className="chart-header">
        <div>
          <h2>Trade Results Over Time</h2>
          <p>Stacked by result for each trading date.</p>
        </div>
        <div className="legend">
          {(Object.keys(resultColors) as TradeResult[]).map((result) => (
            <span key={result}>
              <i style={{ backgroundColor: resultColors[result] }} />
              {result}
            </span>
          ))}
        </div>
      </div>

      <svg className="result-chart" viewBox={`0 0 ${width} ${height}`} role="img">
        <line
          x1={paddingX}
          x2={width - paddingX}
          y1={height - paddingY}
          y2={height - paddingY}
          className="axis-line"
        />
        <line x1={paddingX} x2={paddingX} y1={paddingY} y2={height - paddingY} className="axis-line" />

        {[0, 0.5, 1].map((step) => {
          const y = height - paddingY - plotHeight * step;
          const value = Math.round(maxTotal * step);
          return (
            <g key={step}>
              <line x1={paddingX} x2={width - paddingX} y1={y} y2={y} className="grid-line" />
              <text x={paddingX - 12} y={y + 4} textAnchor="end" className="chart-tick">
                {value}
              </text>
            </g>
          );
        })}

        {buckets.map((bucket, index) => {
          const x = paddingX + index * slot + slot / 2 - barWidth / 2;
          let currentY = height - paddingY;
          const segments = (Object.keys(resultColors) as TradeResult[]).map((result) => {
            const count = bucket[result];
            const segmentHeight = (count / maxTotal) * plotHeight;
            currentY -= segmentHeight;
            return { result, count, y: currentY, segmentHeight };
          });

          return (
            <g key={bucket.date}>
              {segments.map((segment) =>
                segment.count ? (
                  <rect
                    key={segment.result}
                    x={x}
                    y={segment.y}
                    width={barWidth}
                    height={Math.max(segment.segmentHeight, 2)}
                    rx={4}
                    fill={resultColors[segment.result]}
                  />
                ) : null,
              )}
              <text
                x={x + barWidth / 2}
                y={height - 10}
                textAnchor="middle"
                className="chart-date"
              >
                {bucket.date.slice(5)}
              </text>
            </g>
          );
        })}
      </svg>
    </section>
  );
}
