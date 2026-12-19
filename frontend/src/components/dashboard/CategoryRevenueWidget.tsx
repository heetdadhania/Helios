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
import { RevenueByCategoryResponse } from '@/types/dashboard';
import { Tag } from 'lucide-react';
import { formatINR, formatINRCompact, formatCountIN } from '@/utils/currency';
import { unwrapItems } from '@/utils/unwrapList';
import { CHART_AXIS_TICK, CHART_SERIES_PALETTE, CHART_TOOLTIP_STYLE } from './chartTheme';

interface CategoryRevenueWidgetProps {
  data: RevenueByCategoryResponse | null;
  isLoading?: boolean;
  className?: string;
}

export const CategoryRevenueWidget: React.FC<CategoryRevenueWidgetProps> = React.memo(({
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

  const categories = unwrapItems<any>(data?.categories);
  const hasData = categories.length > 0;

  const chartItems = useMemo(
    () =>
      categories.map((c) => ({
        name: c.category.length > 18 ? `${c.category.slice(0, 16)}...` : c.category,
        fullName: c.category,
        revenue: typeof c.revenue === 'string' ? parseFloat(c.revenue) : c.revenue,
        percentage: c.percentage,
        orderCount: c.order_count,
      })),
    [categories]
  );

  return (
    <div className={`bg-card border border-border rounded-lg p-5 flex flex-col justify-between ${className}`}>
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-semibold text-foreground">
              Revenue by Product Category
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Distribution by catalog category
            </p>
          </div>
          {data?.total_revenue !== undefined && hasData && (
            <span className="text-xs font-medium px-2 py-0.5 rounded-sm bg-accent/10 text-accent border border-accent/20 tabular-nums">
              Total: {formatINRCompact(data.total_revenue)}
            </span>
          )}
        </div>

        {!hasData ? (
          <div className="h-64 flex flex-col items-center justify-center border border-dashed border-border rounded-md text-center p-6">
            <Tag className="w-7 h-7 text-muted-foreground mb-2" />
            <h4 className="text-sm font-semibold text-foreground">
              No category revenue recorded
            </h4>
            <p className="text-xs text-muted-foreground mt-1">
              Sales transactions mapped to catalog categories will appear here.
            </p>
          </div>
        ) : (
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={chartItems}
                margin={{ top: 5, right: 16, left: 8, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                <XAxis
                  type="number"
                  tick={CHART_AXIS_TICK}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => formatINRCompact(v)}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  tick={CHART_AXIS_TICK}
                  tickLine={false}
                  axisLine={false}
                  width={110}
                />
                <Tooltip
                  contentStyle={CHART_TOOLTIP_STYLE}
                  formatter={(val: unknown, _name: string, props: { payload?: { percentage?: number; orderCount?: number; fullName?: string } }) => [
                    `${formatINR(Number(val))} (${props.payload?.percentage || 0}% • ${formatCountIN(props.payload?.orderCount || 0)} orders)`,
                    props.payload?.fullName || '',
                  ]}
                />
                <Bar dataKey="revenue" radius={[0, 3, 3, 0]}>
                  {chartItems.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={CHART_SERIES_PALETTE[index % CHART_SERIES_PALETTE.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {hasData && (
        <div className="mt-4 pt-3 border-t border-border space-y-1.5 text-xs">
          {categories.slice(0, 3).map((item, idx) => (
            <div key={item.category} className="flex items-center justify-between text-[11px]">
              <div className="flex items-center gap-2 truncate">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: CHART_SERIES_PALETTE[idx % CHART_SERIES_PALETTE.length] }}
                />
                <span className="font-medium text-foreground truncate">
                  {item.category}
                </span>
                <span className="text-slate-400 text-[10px]">
                  ({item.percentage}%)
                </span>
              </div>
              <span className="font-mono font-bold text-foreground ml-2">
                {formatINR(item.revenue)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
});

CategoryRevenueWidget.displayName = 'CategoryRevenueWidget';

export default CategoryRevenueWidget;

