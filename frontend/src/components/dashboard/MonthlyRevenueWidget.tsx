import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import { MonthlyRevenueResponse } from '@/types/dashboard';
import { CalendarDays, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { formatINR, formatINRCompact, formatCountIN } from '@/utils/currency';
import { unwrapItems } from '@/utils/unwrapList';
import { CHART_AXIS_TICK, CHART_COLORS, CHART_GRID_PROPS, CHART_TOOLTIP_STYLE } from './chartTheme';

interface MonthlyRevenueWidgetProps {
  data: MonthlyRevenueResponse | null;
  isLoading?: boolean;
  className?: string;
}

export const MonthlyRevenueWidget: React.FC<MonthlyRevenueWidgetProps> = React.memo(({
  data,
  isLoading = false,
  className = '',
}) => {
  if (isLoading) {
    return (
      <div className={`p-5 rounded-lg bg-card border border-border animate-pulse ${className}`}>
        <div className="h-4 w-44 bg-secondary rounded-sm mb-2" />
        <div className="h-3 w-56 bg-secondary/70 rounded-sm mb-5" />
        <div className="h-64 w-full bg-secondary/50 rounded-md" />
      </div>
    );
  }

  const months = unwrapItems<any>(data?.months);
  const hasData = months.length > 0;

  const chartData = useMemo(
    () =>
      months.map((m) => ({
        month_name: m.month_name,
        month_key: m.month_key,
        revenue: typeof m.revenue === 'string' ? parseFloat(m.revenue) : m.revenue,
        previous_revenue:
          m.previous_month_revenue !== null
            ? typeof m.previous_month_revenue === 'string'
              ? parseFloat(m.previous_month_revenue)
              : m.previous_month_revenue
            : null,
        mom_growth_pct: m.mom_growth_pct,
        order_count: m.order_count,
      })),
    [months]
  );

  // Latest month MoM stat
  const latestMonth = months.length > 0 ? months[months.length - 1] : null;

  return (
    <div className={`bg-card border border-border rounded-lg p-5 flex flex-col justify-between ${className}`}>
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-semibold text-foreground">
              Month-over-Month Revenue
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Chronological monthly performance &amp; growth
            </p>
          </div>
          {latestMonth?.mom_growth_pct !== null && latestMonth?.mom_growth_pct !== undefined && (
            <span
              className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-sm border tabular-nums ${
                latestMonth.mom_growth_pct > 0
                  ? 'bg-success/10 text-success border-success/20'
                  : latestMonth.mom_growth_pct < 0
                  ? 'bg-destructive/10 text-destructive border-destructive/20'
                  : 'bg-secondary text-muted-foreground border-border'
              }`}
            >
              {latestMonth.mom_growth_pct > 0 ? (
                <TrendingUp className="w-3.5 h-3.5" />
              ) : latestMonth.mom_growth_pct < 0 ? (
                <TrendingDown className="w-3.5 h-3.5" />
              ) : (
                <Minus className="w-3.5 h-3.5" />
              )}
              <span>
                Latest MoM: {latestMonth.mom_growth_pct > 0 ? '+' : ''}
                {latestMonth.mom_growth_pct.toFixed(2)}%
              </span>
            </span>
          )}
        </div>

        {!hasData ? (
          <div className="h-64 flex flex-col items-center justify-center border border-dashed border-border rounded-md text-center p-6">
            <CalendarDays className="w-7 h-7 text-muted-foreground mb-2" />
            <h4 className="text-sm font-semibold text-foreground">
              No monthly sales recorded
            </h4>
            <p className="text-xs text-muted-foreground mt-1">
              Monthly revenue and growth progression will appear as orders span calendar periods.
            </p>
          </div>
        ) : (
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
              >
                <CartesianGrid {...CHART_GRID_PROPS} />
                <XAxis
                  dataKey="month_name"
                  tick={CHART_AXIS_TICK}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  tick={CHART_AXIS_TICK}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => formatINRCompact(v)}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const d = payload[0].payload;
                      const mom = d.mom_growth_pct;
                      return (
                        <div style={{ ...CHART_TOOLTIP_STYLE, padding: '10px 12px' }}>
                          <div className="font-semibold text-xs mb-1 text-foreground">{d.month_name}</div>
                          <div className="text-xs text-chart-1 font-medium mb-1 tabular-nums">
                            Revenue: {formatINR(d.revenue)}
                          </div>
                          <div className="text-[11px] text-muted-foreground mb-1.5 tabular-nums">
                            Orders: {formatCountIN(d.order_count)}
                          </div>
                          <div className="pt-1.5 border-t border-border flex items-center gap-1.5 text-xs">
                            <span className="text-muted-foreground">MoM Change:</span>
                            {mom !== null && mom !== undefined ? (
                              <span
                                className={`font-semibold tabular-nums ${
                                  mom > 0
                                    ? 'text-success'
                                    : mom < 0
                                    ? 'text-destructive'
                                    : 'text-muted-foreground'
                                }`}
                              >
                                {mom > 0 ? '+' : ''}
                                {mom.toFixed(2)}%
                              </span>
                            ) : (
                              <span className="text-muted-foreground italic">
                                Baseline (First month)
                              </span>
                            )}
                          </div>
                          {d.previous_revenue !== null && d.previous_revenue !== undefined && (
                            <div className="text-[10px] text-muted-foreground mt-0.5 tabular-nums">
                              Prev Month: {formatINR(d.previous_revenue)}
                            </div>
                          )}
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="revenue" fill={CHART_COLORS.green} radius={[3, 3, 0, 0]}>
                  {chartData.map((entry, index) => {
                    const mom = entry.mom_growth_pct;
                    let barColor: string = CHART_COLORS.green;
                    if (mom !== null && mom < 0) {
                      barColor = CHART_COLORS.destructive;
                    } else if (mom !== null && mom > 0) {
                      barColor = CHART_COLORS.green;
                    }
                    return <Cell key={`month-bar-${index}`} fill={barColor} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {hasData && (
        <div className="mt-4 pt-3 border-t border-border space-y-1.5 text-xs">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
            {months.map((m) => (
              <div
                key={m.month_key}
                className="p-2.5 rounded-md bg-background/50 border border-border flex flex-col justify-between"
              >
                <div className="flex items-center justify-between text-muted-foreground text-[10px]">
                  <span>{m.month_name}</span>
                  {m.mom_growth_pct !== null ? (
                    <span
                      className={`font-semibold tabular-nums ${
                        m.mom_growth_pct > 0
                          ? 'text-success'
                          : m.mom_growth_pct < 0
                          ? 'text-destructive'
                          : 'text-muted-foreground'
                      }`}
                    >
                      {m.mom_growth_pct > 0 ? '+' : ''}
                      {m.mom_growth_pct.toFixed(1)}%
                    </span>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </div>
                <div className="font-mono font-semibold text-foreground mt-1 tabular-nums">
                  {formatINR(m.revenue)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
});

MonthlyRevenueWidget.displayName = 'MonthlyRevenueWidget';

export default MonthlyRevenueWidget;

