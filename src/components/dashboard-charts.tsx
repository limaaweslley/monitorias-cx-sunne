import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { QUALITY_GOAL, type CriterionSummary } from "@/lib/monitoria";

type CriteriaChartProps = {
  data: CriterionSummary[];
};

export function CriteriaChart({ data }: CriteriaChartProps) {
  return (
    <div className="h-[310px] w-full" aria-label="Gráfico de acerto por critério">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 18, right: 8, left: -18, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
            interval={0}
          />
          <YAxis
            domain={[0, 100]}
            axisLine={false}
            tickLine={false}
            tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
            tickFormatter={(value) => `${value}%`}
          />
          <Tooltip
            cursor={{ fill: "var(--muted)", opacity: 0.55 }}
            contentStyle={{
              background: "var(--popover)",
              border: "1px solid var(--border)",
              borderRadius: "12px",
              color: "var(--popover-foreground)",
              boxShadow: "var(--shadow-md)",
            }}
            formatter={(value) => [`${Number(value).toFixed(1)}%`, "Acerto"]}
          />
          <ReferenceLine
            y={QUALITY_GOAL}
            stroke="var(--chart-3)"
            strokeDasharray="5 5"
            label={{
              value: `Meta ${QUALITY_GOAL}%`,
              position: "insideTopRight",
              fill: "var(--muted-foreground)",
              fontSize: 11,
            }}
          />
          <Bar dataKey="pct" radius={[7, 7, 2, 2]} isAnimationActive={false}>
            {data.map((entry) => (
              <Cell
                key={entry.id}
                fill={entry.pct >= QUALITY_GOAL ? "var(--chart-2)" : "var(--chart-1)"}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

type TrendChartProps = {
  data: Array<{ month: string; label: string; average: number }>;
};

export function TrendChart({ data }: TrendChartProps) {
  return (
    <div className="h-[260px] w-full" aria-label="Gráfico de evolução mensal">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 16, right: 18, left: -18, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
          />
          <YAxis
            domain={[0, 100]}
            axisLine={false}
            tickLine={false}
            tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
            tickFormatter={(value) => `${value}%`}
          />
          <Tooltip
            contentStyle={{
              background: "var(--popover)",
              border: "1px solid var(--border)",
              borderRadius: "12px",
              color: "var(--popover-foreground)",
            }}
            formatter={(value) => [`${Number(value).toFixed(1)}%`, "Acerto médio"]}
          />
          <ReferenceLine
            y={QUALITY_GOAL}
            stroke="var(--chart-3)"
            strokeDasharray="5 5"
          />
          <Line
            type="monotone"
            dataKey="average"
            stroke="var(--chart-1)"
            strokeWidth={3}
            dot={{ r: 5, fill: "var(--chart-1)", strokeWidth: 0 }}
            activeDot={{ r: 7, fill: "var(--chart-1)", stroke: "var(--card)", strokeWidth: 3 }}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
