import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts';
import { LateDeliveryRiskResponse } from '@/types/dashboard';
import { Truck, AlertTriangle, Clock } from 'lucide-react';
import { formatCountIN } from '@/utils/currency';
import { CHART_COLORS, CHART_TOOLTIP_STYLE } from './chartTheme';

interface LateDeliveryWidgetProps {
  data: LateDeliveryRiskResponse | null;
  isLoading?: boolean;
  className?: string;
}

export const LateDeliveryWidget: React.FC<LateDeliveryWidgetProps> = React.memo(({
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

  const hasData = (data?.total_shipments || 0) > 0;

  const chartData = useMemo(
    () =>
      [
        { name: 'On-Time', value: data?.on_time_shipments || 0, color: CHART_COLORS.success },
        { name: 'Late Shipments', value: data?.late_shipments || 0, color: CHART_COLORS.destructive },
      ].filter((d) => d.value > 0),
    [data?.on_time_shipments, data?.late_shipments]
  );

  const lateRate = data?.late_rate_pct || 0;
  const isHealthy = lateRate <= 5.0;

  return (
    <div className={`bg-card border border-border rounded-lg p-5 flex flex-col justify-between ${className}`}>
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-semibold text-foreground">
              Fulfillment SLA &amp; Delivery Risk
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Carrier transit velocity and punctuality
            </p>
          </div>
          <span
            className={`text-xs font-medium px-2 py-0.5 rounded-sm border ${
              isHealthy
                ? 'bg-success/10 text-success border-success/20'
                : 'bg-destructive/10 text-destructive border-destructive/20'
            }`}
          >
            {isHealthy ? 'SLA Compliant' : 'Risk Elevated'}
          </span>
        </div>

        {!hasData ? (
          <div className="h-64 flex flex-col items-center justify-center border border-dashed border-border rounded-md text-center p-6">
            <Truck className="w-7 h-7 text-muted-foreground mb-2" />
            <h4 className="text-sm font-semibold text-foreground">
              No fulfillment records available
            </h4>
            <p className="text-xs text-muted-foreground mt-1">
              Connect a shipping carrier or upload fulfillment datasets to analyze delivery risk.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div className="w-full h-48 relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip
                    contentStyle={CHART_TOOLTIP_STYLE}
                    formatter={(val: unknown, name: string) => [`${formatCountIN(Number(val))} shipments`, name]}
                  />
                  <Pie
                    data={chartData}
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={2}
                    dataKey="value"
                    stroke="var(--card)"
                    strokeWidth={2}
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>

              <div className="absolute flex flex-col items-center justify-center text-center pointer-events-none">
                <span className="text-lg font-semibold font-mono text-foreground tabular-nums">
                  {(100 - lateRate).toFixed(1)}%
                </span>
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">
                  On-Time
                </span>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded-md bg-background/50 border border-border flex items-center justify-between">
                <span className="text-muted-foreground">Total Shipments</span>
                <span className="font-mono font-semibold text-foreground tabular-nums">
                  {formatCountIN(data?.total_shipments || 0)}
                </span>
              </div>

              <div className="p-2.5 rounded-md bg-destructive/10 border border-destructive/20 flex items-center justify-between">
                <span className="text-destructive font-medium flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Late Deliveries
                </span>
                <span className="font-mono font-semibold text-destructive tabular-nums">
                  {formatCountIN(data?.late_shipments || 0)} ({lateRate}%)
                </span>
              </div>

              <div className="p-2.5 rounded-md bg-background/50 border border-border flex items-center justify-between">
                <span className="text-muted-foreground flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  Avg Shipping Transit
                </span>
                <span className="font-mono font-semibold text-accent tabular-nums">
                  {data?.avg_shipping_days || 0} days
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {hasData && data?.status_breakdown && data.status_breakdown.length > 0 && (
        <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-[11px] text-muted-foreground">
          <span>SLA Punctuality Target: &gt; 95%</span>
          <span className="font-mono font-medium text-success tabular-nums">
            {data.on_time_shipments} On-Time Fulfilled
          </span>
        </div>
      )}
    </div>
  );
});

LateDeliveryWidget.displayName = 'LateDeliveryWidget';

export default LateDeliveryWidget;
