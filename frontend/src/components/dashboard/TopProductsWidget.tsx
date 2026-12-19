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
import { TopProductsResponse } from '@/types/dashboard';
import { Award } from 'lucide-react';
import { formatINR, formatINRCompact, formatCountIN } from '@/utils/currency';
import { unwrapItems } from '@/utils/unwrapList';
import { CHART_AXIS_TICK, CHART_COLORS, CHART_TOOLTIP_STYLE } from './chartTheme';

interface TopProductsWidgetProps {
  data: TopProductsResponse | null;
  isLoading?: boolean;
  className?: string;
}

export const TopProductsWidget: React.FC<TopProductsWidgetProps> = React.memo(({
  data,
  isLoading = false,
  className = '',
}) => {
  if (isLoading) {
    return (
      <div className={`p-5 rounded-lg bg-card border border-border animate-pulse ${className}`}>
        <div className="h-4 w-40 bg-secondary rounded-sm mb-2" />
        <div className="h-3 w-56 bg-secondary/70 rounded-sm mb-5" />
        <div className="h-64 w-full bg-secondary/50 rounded-md" />
      </div>
    );
  }

  const products = unwrapItems<any>(data?.products);
  const hasData = products.length > 0;

  // Format data for horizontal bar display (take top 6 for clean visual fit)
  const chartItems = useMemo(
    () =>
      products.slice(0, 6).map((p) => ({
        name: p.product_name.length > 20 ? `${p.product_name.slice(0, 18)}...` : p.product_name,
        fullName: p.product_name,
        revenue: p.total_revenue,
        units: p.total_units_sold,
        orders: p.total_orders,
        category: p.category || 'General',
      })),
    [products]
  );

  return (
    <div className={`bg-card border border-border rounded-lg p-5 flex flex-col justify-between ${className}`}>
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-semibold text-foreground">Top Selling Products</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Ranked by revenue</p>
          </div>
          <span className="text-xs font-medium px-2 py-0.5 rounded-sm bg-secondary text-muted-foreground border border-border">
            Top {Math.min(6, products.length)}
          </span>
        </div>

        {!hasData ? (
          <div className="h-64 flex flex-col items-center justify-center border border-dashed border-border rounded-md text-center p-6">
            <Award className="w-7 h-7 text-muted-foreground mb-2" />
            <h4 className="text-sm font-semibold text-foreground">
              No product sales recorded
            </h4>
            <p className="text-xs text-muted-foreground mt-1">
              Connect a data source to generate product performance insights.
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
                  formatter={(val: unknown, _name: string, props: { payload?: { units?: number; fullName?: string } }) => [
                    `${formatINR(Number(val))} (${formatCountIN(props.payload?.units || 0)} units)`,
                    props.payload?.fullName || '',
                  ]}
                />
                <Bar dataKey="revenue" radius={[0, 4, 4, 0]}>
                  {chartItems.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 0 ? CHART_COLORS.green : CHART_COLORS.blue} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {hasData && (
        <div className="mt-4 pt-3 border-t border-border divide-y divide-border">
          {products.slice(0, 3).map((item, idx) => (
            <div
              key={item.product_id}
              className="flex items-center justify-between py-2 first:pt-0 last:pb-0"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-6 h-6 rounded-sm bg-secondary flex items-center justify-center text-[11px] font-semibold text-muted-foreground shrink-0 tabular-nums">
                  #{idx + 1}
                </span>
                <span className="text-xs font-medium text-foreground truncate">
                  {item.product_name}
                </span>
              </div>
              <span className="text-xs font-semibold font-mono text-foreground ml-2 shrink-0 tabular-nums">
                {formatINR(item.total_revenue)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
});

TopProductsWidget.displayName = 'TopProductsWidget';

export default TopProductsWidget;
