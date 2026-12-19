import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { RevenueTrendResponse, RevenueTrendPoint } from '@/types/dashboard';
import { useTheme } from '@/hooks/useTheme';
import { Calendar } from 'lucide-react';
import { formatINR, formatINRCompact, formatCountIN } from '@/utils/currency';
import { unwrapItems } from '@/utils/unwrapList';
import { CHART_AXIS_TICK, CHART_COLORS, CHART_GRID_PROPS, CHART_TOOLTIP_STYLE } from './chartTheme';

interface RevenueTrendChartProps {
  data: RevenueTrendResponse | null;
  isLoading?: boolean;
  selectedDays: number;
  onDaysChange: (days: number) => void;
  className?: string;
}

/**
 * Ensures every calendar day in the requested window is present.
 * Days without orders are explicitly assigned 0 revenue and 0 orders.
 */
function fillDailyPoints(
  rawPoints: RevenueTrendPoint[],
  selectedDays: number,
  dataAsOf?: string | null
): RevenueTrendPoint[] {
  if (!rawPoints || rawPoints.length === 0) {
    return [];
  }

  const pointMap = new Map<string, RevenueTrendPoint>();
  for (const pt of rawPoints) {
    if (pt.date) {
      pointMap.set(pt.date, pt);
    }
  }

  // Determine anchor date
  let latestDateStr = dataAsOf;
  if (!latestDateStr) {
    const sorted = [...rawPoints].map((p) => p.date).sort();
    latestDateStr = sorted[sorted.length - 1];
  }

  if (!latestDateStr) {
    return rawPoints;
  }

  const [y, m, d] = latestDateStr.split('-').map(Number);
  const anchorDate = new Date(Date.UTC(y, m - 1, d));

  let startDate: Date;
  if (selectedDays > 0) {
    startDate = new Date(anchorDate);
    startDate.setUTCDate(anchorDate.getUTCDate() - (selectedDays - 1));
  } else {
    const sorted = [...rawPoints].map((p) => p.date).sort();
    const [sy, sm, sd] = sorted[0].split('-').map(Number);
    startDate = new Date(Date.UTC(sy, sm - 1, sd));
  }

  const result: RevenueTrendPoint[] = [];
  const curr = new Date(startDate);
  while (curr <= anchorDate) {
    const dateStr = curr.toISOString().slice(0, 10);
    const existing = pointMap.get(dateStr);
    if (existing) {
      result.push(existing);
    } else {
      result.push({
        date: dateStr,
        total_revenue: 0,
        total_orders: 0,
        avg_order_value: 0,
        total_quantity: 0,
      });
    }
    curr.setUTCDate(curr.getUTCDate() + 1);
  }

  return result;
}

export const RevenueTrendChart: React.FC<RevenueTrendChartProps> = React.memo(({
  data,
  isLoading = false,
  selectedDays,
  onDaysChange,
  className = '',
}) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const { chartPoints, revenueTicks, maxRevenueTick, orderTicks, maxOrderTick } = useMemo(() => {
    const points = fillDailyPoints(unwrapItems<RevenueTrendPoint>(data?.points), selectedDays, data?.data_as_of);

    if (points.length === 0) {
      return {
        chartPoints: [],
        revenueTicks: [0, 5000, 10000, 15000, 20000],
        maxRevenueTick: 20000,
        orderTicks: [0, 1, 2, 3, 4],
        maxOrderTick: 4,
      };
    }

    const maxRev = Math.max(...points.map((p) => p.total_revenue), 0);
    const maxOrd = Math.max(...points.map((p) => p.total_orders), 0);

    // Compute nice, evenly spaced ticks for revenue (Left Axis)
    let revStep = 5000;
    let revMax = 20000;

    if (maxRev <= 0) {
      revStep = 5000;
      revMax = 20000;
    } else {
      const targetSteps = 4;
      const rawStep = maxRev / targetSteps;
      const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
      const residual = rawStep / magnitude;
      let stepMultiplier = 1;
      if (residual <= 1) stepMultiplier = 1;
      else if (residual <= 2) stepMultiplier = 2;
      else if (residual <= 2.5) stepMultiplier = 2.5;
      else if (residual <= 5) stepMultiplier = 5;
      else stepMultiplier = 10;

      revStep = stepMultiplier * magnitude;
      revMax = Math.ceil(maxRev / revStep) * revStep;
      if (revMax === 0) revMax = revStep * targetSteps;
    }

    const revTicks: number[] = [];
    for (let t = 0; t <= revMax; t += revStep) {
      revTicks.push(t);
    }

    // Compute nice whole-number ticks for orders (Right Axis)
    let ordStep = 1;
    let ordMax = 4;

    if (maxOrd <= 4) {
      ordStep = 1;
      ordMax = Math.max(2, maxOrd);
    } else {
      const rawOrdStep = maxOrd / 4;
      ordStep = Math.max(1, Math.ceil(rawOrdStep));
      ordMax = ordStep * 4;
      while (ordMax < maxOrd) {
        ordMax += ordStep;
      }
    }

    const ordTicks: number[] = [];
    for (let o = 0; o <= ordMax; o += ordStep) {
      ordTicks.push(o);
    }

    return {
      chartPoints: points,
      revenueTicks: revTicks,
      maxRevenueTick: revMax,
      orderTicks: ordTicks,
      maxOrderTick: ordMax,
    };
  }, [data, selectedDays]);

  if (isLoading) {
    return (
      <div className={`p-5 rounded-lg bg-card border border-border animate-pulse ${className}`}>
        <div className="h-4 w-44 bg-secondary rounded-sm mb-2" />
        <div className="h-3 w-60 bg-secondary/70 rounded-sm mb-5" />
        <div className="h-72 w-full bg-secondary/50 rounded-md" />
      </div>
    );
  }

  const hasData = chartPoints.length > 0;
  const avgDailyRevenue = chartPoints.length > 0 ? (data?.total_revenue || 0) / chartPoints.length : 0;

  return (
    <div className={`bg-card border border-border rounded-lg p-5 ${className}`}>
      {/* Widget Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
        <div>
          <h3 className="text-base font-semibold text-foreground">
            Revenue Trend
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Daily revenue &amp; order velocity
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="hidden md:flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-chart-1" />
              <span className="text-muted-foreground">Revenue</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-chart-2" />
              <span className="text-muted-foreground">Orders</span>
            </div>
          </div>

          {/* Lookback Filter Tabs */}
          <div className="flex items-center gap-0.5 bg-secondary p-0.5 rounded-md border border-border">
            {[
              { days: 7, label: '7D' },
              { days: 30, label: '30D' },
              { days: 0, label: 'All' },
            ].map((tab) => (
              <button
                key={tab.days}
                type="button"
                onClick={() => onDaysChange(tab.days)}
                className={`px-2.5 py-1 text-xs font-medium rounded-[4px] transition-colors ${
                  selectedDays === tab.days
                    ? 'bg-card text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Highlights Bar */}
      {hasData && (
        <div className="grid grid-cols-2 sm:grid-cols-4 border border-border rounded-md bg-background/40 divide-y sm:divide-y-0 sm:divide-x divide-border mb-5 text-xs">
          <div className="p-3">
            <span className="text-[11px] text-muted-foreground">Total Period Revenue</span>
            <div className="text-base font-semibold text-foreground mt-0.5 tabular-nums">
              {formatINR(data?.total_revenue || 0)}
            </div>
          </div>
          <div className="p-3">
            <span className="text-[11px] text-muted-foreground">Total Orders</span>
            <div className="text-base font-semibold text-chart-1 mt-0.5 tabular-nums">
              {formatCountIN(data?.total_orders || 0)}
            </div>
          </div>
          <div className="p-3">
            <span className="text-[11px] text-muted-foreground">Average Daily Revenue</span>
            <div className="text-base font-semibold text-foreground mt-0.5 tabular-nums">
              {formatINR(avgDailyRevenue)}
            </div>
          </div>
          <div className="p-3">
            <span className="text-[11px] text-muted-foreground">Window Scope</span>
            <div className="text-base font-semibold text-foreground mt-0.5">
              {selectedDays ? `Last ${selectedDays} Days` : 'All Time'}
            </div>
          </div>
        </div>
      )}

      {/* Chart Canvas or Empty State */}
      {!hasData ? (
        <div className="h-64 flex flex-col items-center justify-center border border-dashed border-border rounded-md text-center p-6">
          <Calendar className="w-7 h-7 text-muted-foreground mb-2" />
          <h4 className="text-sm font-semibold text-foreground">
            No revenue records found for this period
          </h4>
          <p className="text-xs text-muted-foreground mt-1 max-w-sm">
            Adjust the lookback window or contact your operations team to view historical store performance.
          </p>
        </div>
      ) : (
        <div className="w-full h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartPoints} margin={{ top: 10, right: 12, left: 8, bottom: 0 }}>
              <defs>
                <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={CHART_COLORS.blue} stopOpacity={0.18} />
                  <stop offset="100%" stopColor={CHART_COLORS.blue} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="ordersGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={CHART_COLORS.magenta} stopOpacity={0.14} />
                  <stop offset="100%" stopColor={CHART_COLORS.magenta} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid {...CHART_GRID_PROPS} />
              <XAxis
                dataKey="date"
                tick={CHART_AXIS_TICK}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => {
                  try {
                    const d = new Date(v);
                    return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
                  } catch {
                    return v;
                  }
                }}
              />
              <YAxis
                yAxisId="left"
                tick={CHART_AXIS_TICK}
                tickLine={false}
                axisLine={false}
                width={68}
                ticks={revenueTicks}
                domain={[0, maxRevenueTick]}
                tickFormatter={(v) => formatINRCompact(v)}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                tick={CHART_AXIS_TICK}
                tickLine={false}
                axisLine={false}
                width={36}
                allowDecimals={false}
                ticks={orderTicks}
                domain={[0, maxOrderTick]}
                tickFormatter={(v) => formatCountIN(v)}
              />
              <Tooltip
                contentStyle={CHART_TOOLTIP_STYLE}
                formatter={(value: unknown, name: string) => [
                  name === 'Revenue (₹)' ? formatINR(Number(value)) : formatCountIN(Number(value)),
                  name,
                ]}
                labelFormatter={(label: unknown) => {
                  try {
                    const d = new Date(String(label));
                    return d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
                  } catch {
                    return String(label);
                  }
                }}
              />
              <Legend
                wrapperStyle={{
                  fontSize: '11px',
                  paddingTop: '10px',
                  color: 'var(--muted-foreground)',
                }}
              />
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="total_revenue"
                name="Revenue (₹)"
                stroke={CHART_COLORS.blue}
                strokeWidth={1.75}
                fillOpacity={1}
                fill="url(#revenueGradient)"
                dot={false}
                activeDot={{ r: 4, fill: CHART_COLORS.blue, strokeWidth: 2, stroke: isDark ? '#141822' : '#FFFFFF' }}
              />
              <Area
                yAxisId="right"
                type="monotone"
                dataKey="total_orders"
                name="Order Volume"
                stroke={CHART_COLORS.magenta}
                strokeWidth={1.75}
                fillOpacity={1}
                fill="url(#ordersGradient)"
                dot={false}
                activeDot={{ r: 4, fill: CHART_COLORS.magenta, strokeWidth: 2, stroke: isDark ? '#141822' : '#FFFFFF' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
});

RevenueTrendChart.displayName = 'RevenueTrendChart';

export default RevenueTrendChart;
