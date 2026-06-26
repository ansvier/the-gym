import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';

export interface ChartLine {
  dataKey: string;
  label: string;
  color: string;
  unit?: string;
}

interface LineMetricChartProps<T extends Record<string, string | number>> {
  title: string;
  subtitle?: string;
  data: T[];
  lines: ChartLine[];
  emptyText?: string;
}

export function LineMetricChart<T extends Record<string, string | number>>({
  title,
  subtitle,
  data,
  lines,
  emptyText = 'Not enough data for this chart'
}: LineMetricChartProps<T>) {
  return (
    <section className="chart-panel">
      <div className="section-heading">
        <div>
          <h2>{title}</h2>
          {subtitle ? <p>{subtitle}</p> : null}
        </div>
      </div>
      {data.length > 0 ? (
        <div className="chart-frame">
          <ResponsiveContainer height={270} width="100%">
            <LineChart data={data} margin={{ top: 12, right: 12, bottom: 0, left: -16 }}>
              <CartesianGrid stroke="rgba(23,17,15,0.16)" vertical={false} />
              <XAxis
                axisLine={false}
                dataKey="dateLabel"
                minTickGap={18}
                tick={{ fill: '#5b4a3c', fontSize: 12, fontWeight: 800 }}
                tickLine={false}
              />
              <YAxis axisLine={false} tick={{ fill: '#5b4a3c', fontSize: 12, fontWeight: 800 }} tickLine={false} />
              <Tooltip
                contentStyle={{
                  background: '#14100e',
                  border: '2px solid #2a1c17',
                  borderRadius: 8,
                  color: '#fbf4d9'
                }}
                formatter={(value, name) => {
                  const line = lines.find((item) => item.label === name);
                  return [`${value}${line?.unit ? ` ${line.unit}` : ''}`, name];
                }}
                labelStyle={{ color: '#f8c66a', fontWeight: 900 }}
              />
              <Legend iconType="plainline" wrapperStyle={{ color: '#2a1c17', fontSize: 12, fontWeight: 900 }} />
              {lines.map((line) => (
                <Line
                  activeDot={{ r: 5, strokeWidth: 0 }}
                  dataKey={line.dataKey}
                  dot={{ r: 3, strokeWidth: 0 }}
                  isAnimationActive={false}
                  key={line.dataKey}
                  name={line.label}
                  stroke={line.color}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={3}
                  type="monotone"
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="empty-state">{emptyText}</div>
      )}
    </section>
  );
}
