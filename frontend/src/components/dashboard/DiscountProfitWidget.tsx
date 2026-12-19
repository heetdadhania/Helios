import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { DiscountVsProfitResponse } from '@/types/dashboard';
import { Percent } from 'lucide-react';
import { formatINR, formatINRCompact, formatCountIN } from '@/utils/currency';
import { unwrapItems } from '@/utils/unwrapList';
import { CHART_AXIS_TICK, CHART_COLORS, CHART_GRID_PROPS, CHART_TOOLTIP_STYLE } from './chartTheme';

interface DiscountProfitWidgetProps {
  data: DiscountVsProfitResponse | null;
  isLoading?: boolean;
  className?: string;
}

export const DiscountProfitWidget: React.FC<DiscountProfitWidgetProps> = React.memo(({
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

  const bands = unwrapItems<any>(data?.bands);
  const hasData = bands.length > 0;

  return (
    <div className={`bg-card border border-border rounded-lg p-5 flex flex-col justify-between ${className}`}>
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-semibold text-foreground">
              Discount vs Profit Elasticity
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Gross margin sensitivity across promotional tiers
            </p>
          </div>
          <span className="text-xs font-medium px-2 py-0.5 rounded-sm bg-success/10 text-success border border-success/20 tabular-nums">
            Avg Margin: {data?.overall_profit_margin_pct || 0}%
          </span>
        </div>

        {!hasData ? (
          <div className="h-64 flex flex-col items-center justify-center border border-dashed border-border rounded-md text-center p-6">
            <Percent className="w-7 h-7 text-muted-foreground mb-2" />
            <h4 className="text-sm font-semibold text-foreground">
              No discount tiers detected
            </h4>
            <p className="text-xs text-muted-foreground mt-1">
              Add discount promotions or transaction records to evaluate pricing sensitivity.
            </p>
          </div>
        ) : (
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bands} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid {...CHART_GRID_PROPS} />
                <XAxis dataKey="band" tick={CHART_AXIS_TICK} tickLine={false} axisLine={false} />
                <YAxis
                  yAxisId="left"
                  tick={CHART_AXIS_TICK}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => formatINRCompact(v)}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={CHART_AXIS_TICK}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip
                  contentStyle={CHART_TOOLTIP_STYLE}
                  formatter={(val: unknown, name: string) => [
                    name.includes('Margin')
                      ? `${Number(val).toFixed(1)}%`
                      : formatINR(Number(val)),
                    name,
                  ]}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px', color: 'var(--muted-foreground)' }} />
                <Bar yAxisId="left" dataKey="total_revenue" name="Revenue (₹)" fill={CHART_COLORS.blue} radius={[3, 3, 0, 0]} />
                <Bar yAxisId="left" dataKey="total_profit" name="Net Profit (₹)" fill={CHART_COLORS.green} radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {hasData && (
        <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-[11px] text-slate-400">
          <span>Overall Discount Rate: <strong className="font-mono text-chart-1">{data?.overall_discount_rate_pct}%</strong></span>
          <span>Orders Tracked: <strong className="font-mono text-foreground">{formatCountIN(bands.reduce((acc, b) => acc + b.order_count, 0))}</strong></span>
        </div>
      )}
    </div>
  );
});

DiscountProfitWidget.displayName = 'DiscountProfitWidget';

export default DiscountProfitWidget;
