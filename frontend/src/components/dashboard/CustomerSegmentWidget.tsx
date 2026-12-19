import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts';
import { RevenueBySegmentResponse } from '@/types/dashboard';
import { Users2 } from 'lucide-react';
import { formatINR, formatINRCompact, formatCountIN } from '@/utils/currency';
import { unwrapItems } from '@/utils/unwrapList';
import { CHART_SERIES_PALETTE, CHART_TOOLTIP_STYLE } from './chartTheme';

interface CustomerSegmentWidgetProps {
  data: RevenueBySegmentResponse | null;
  isLoading?: boolean;
  className?: string;
}

export const CustomerSegmentWidget: React.FC<CustomerSegmentWidgetProps> = React.memo(({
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

  const segments = unwrapItems<any>(data?.segments);
  const hasData = segments.length > 0;

  const chartData = useMemo(
    () =>
      segments.map((s) => ({
        name: s.segment,
        value: typeof s.revenue === 'string' ? parseFloat(s.revenue) : s.revenue,
        percentage: s.percentage,
        orderCount: s.order_count,
      })),
    [segments]
  );

  return (
    <div className={`bg-card border border-border rounded-lg p-5 flex flex-col justify-between ${className}`}>
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-semibold text-foreground">
              Revenue by Customer Segment
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Market segment share
            </p>
          </div>
          {data?.total_revenue !== undefined && hasData && (
            <span className="text-xs font-medium px-2 py-0.5 rounded-sm bg-secondary text-foreground border border-border tabular-nums">
              Total: {formatINRCompact(data.total_revenue)}
            </span>
          )}
        </div>

        {!hasData ? (
          <div className="h-64 flex flex-col items-center justify-center border border-dashed border-border rounded-md text-center p-6">
            <Users2 className="w-7 h-7 text-muted-foreground mb-2" />
            <h4 className="text-sm font-semibold text-foreground">
              No customer segment records
            </h4>
            <p className="text-xs text-muted-foreground mt-1">
              Customer profile classifications will appear here once orders are processed.
            </p>
          </div>
        ) : (
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={86}
                  paddingAngle={2}
                  dataKey="value"
                  nameKey="name"
                >
                  {chartData.map((_entry, index) => (
                    <Cell
                      key={`segment-cell-${index}`}
                      fill={CHART_SERIES_PALETTE[index % CHART_SERIES_PALETTE.length]}
                      stroke="var(--card)"
                      strokeWidth={2}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={CHART_TOOLTIP_STYLE}
                  formatter={(val: unknown, name: string, props: { payload?: { percentage?: number; orderCount?: number } }) => [
                    `${formatINR(Number(val))} (${props.payload?.percentage || 0}% • ${formatCountIN(props.payload?.orderCount || 0)} orders)`,
                    name,
                  ]}
                />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  formatter={(value) => {
                    const item = chartData.find((d) => d.name === value);
                    return (
                      <span className="text-xs text-muted-foreground font-medium mr-3">
                        {value} ({item?.percentage || 0}%)
                      </span>
                    );
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {hasData && (
        <div className="mt-4 pt-3 border-t border-border space-y-1.5 text-xs">
          {segments.map((item, idx) => (
            <div key={item.segment} className="flex items-center justify-between text-[11px]">
              <div className="flex items-center gap-2 truncate">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: CHART_SERIES_PALETTE[idx % CHART_SERIES_PALETTE.length] }}
                />
                <span className="font-medium text-foreground">
                  {item.segment}
                </span>
                <span className="text-slate-400 text-[10px]">
                  ({item.percentage}%)
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[10px] text-slate-400">
                  {formatCountIN(item.order_count)} orders
                </span>
                <span className="font-mono font-bold text-foreground">
                  {formatINR(item.revenue)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
});

CustomerSegmentWidget.displayName = 'CustomerSegmentWidget';

export default CustomerSegmentWidget;
