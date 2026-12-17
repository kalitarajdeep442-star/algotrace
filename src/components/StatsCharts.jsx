import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

const VERDICT_COLORS = {
  OK: '#22c55e',
  WRONG_ANSWER: '#ef4444',
  TIME_LIMIT_EXCEEDED: '#f59e0b',
  MEMORY_LIMIT_EXCEEDED: '#8b5cf6',
  RUNTIME_ERROR: '#ec4899',
  COMPILATION_ERROR: '#64748b',
  IDLENESS_LIMIT_EXCEEDED: '#06b6d4',
  CHALLENGED: '#f97316',
};

const FALLBACK_COLORS = ['#3b82f6', '#14b8a6', '#a855f7', '#eab308', '#6b7280'];

function formatVerdictLabel(verdict) {
  if (verdict === 'OK') return 'Accepted (OK)';
  return verdict
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function StatsCharts({ stats }) {
  if (!stats) return null;

  const { ratingStats = {}, verdictCounts = {} } = stats;

  // Sort ratings numerically on the x-axis
  const ratingData = Object.entries(ratingStats)
    .map(([rating, count]) => ({
      rating: Number(rating),
      count,
    }))
    .sort((a, b) => a.rating - b.rating);

  // Format verdicts and sort largest to smallest
  const verdictData = Object.entries(verdictCounts)
    .map(([verdict, count]) => ({
      key: verdict,
      name: formatVerdictLabel(verdict),
      value: count,
    }))
    .sort((a, b) => b.value - a.value);

  const tooltipStyle = {
    backgroundColor: '#0f172a',
    border: '1px solid #334155',
    borderRadius: '8px',
    color: '#f1f5f9',
    fontSize: '12px',
  };

  return (
    <section className="charts-grid" aria-label="Statistics charts">
      {/* Bar Chart: Problems Solved by Rating */}
      <div className="card">
        <h3 className="card-title">Problems Solved by Rating</h3>
        {ratingData.length === 0 ? (
          <p className="empty-state">No rated problems solved yet.</p>
        ) : (
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ratingData} margin={{ top: 8, right: 12, left: -12, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="rating" stroke="#94a3b8" fontSize={12} />
                <YAxis allowDecimals={false} stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  contentStyle={tooltipStyle}
                  itemStyle={{ color: '#f1f5f9' }}
                  cursor={{ fill: 'rgba(148, 163, 184, 0.08)' }}
                />
                <Bar dataKey="count" name="Solved" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Donut Chart: Verdict Breakdown */}
      <div className="card">
        <h3 className="card-title">Verdict Breakdown</h3>
        {verdictData.length === 0 ? (
          <p className="empty-state">No submissions found.</p>
        ) : (
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={verdictData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={56}
                  outerRadius={86}
                  paddingAngle={2}
                  stroke="#111827"
                >
                  {verdictData.map((entry, index) => (
                    <Cell
                      key={entry.key}
                      fill={
                        VERDICT_COLORS[entry.key] ||
                        FALLBACK_COLORS[index % FALLBACK_COLORS.length]
                      }
                    />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: '#f1f5f9' }} />
                <Legend wrapperStyle={{ fontSize: '12px', color: '#94a3b8' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </section>
  );
}

export default StatsCharts;