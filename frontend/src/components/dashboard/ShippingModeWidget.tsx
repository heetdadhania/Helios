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
import { ShippingModeComparisonResponse } from '@/types/dashboard';
import { Navigation } from 'lucide-react';
import { unwrapItems } from '@/utils/unwrapList';
import { CHART_AXIS_TICK, CHART_COLORS, CHART_GRID_PROPS, CHART_TOOLTIP_STYLE } from './chartTheme';

interface ShippingModeWidgetProps {
  data: ShippingModeComparisonResponse | null;
  isLoading?: boolean;
  className?: string;
}

export const ShippingModeWidget: React.FC<ShippingModeWidgetProps> = React.memo(({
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

  const modes = unwrapItems<any>(data?.modes);
  const hasData = modes.length > 0;

  return (
    <div className={`bg-card border border-border rounded-lg p-5 flex flex-col justify-between ${className}`}>
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-semibold text-foreground">
              Shipping Mode Reliability
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Transit duration and on-time rate by carrier mode
            </p>
          </div>
          <span className="text-xs font-medium px-2 py-0.5 rounded-sm bg-secondary text-muted-foreground border border-border">
            Carrier Modes
          </span>
        </div>

        {!hasData ? (
          <div className="h-64 flex flex-col items-center justify-center border border-dashed border-border rounded-md text-center p-6">
            <Navigation className="w-7 h-7 text-muted-foreground mb-2" />
            <h4 className="text-sm font-semibold text-foreground">
              No shipping carrier records
            </h4>
            <p className="text-xs text-muted-foreground mt-1">
              Fulfillment records are required to compare transit speeds across carriers.
            </p>
          </div>
        ) : (
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={modes} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid {...CHART_GRID_PROPS} />
                <XAxis dataKey="mode_name" tick={CHART_AXIS_TICK} tickLine={false} axisLine={false} />
                <YAxis
                  yAxisId="left"
                  tick={CHART_AXIS_TICK}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `${v}d`}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={CHART_AXIS_TICK}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `${v}%`}
                  domain={[80, 100]}
                />
                <Tooltip
                  contentStyle={CHART_TOOLTIP_STYLE}
                  formatter={(val: unknown, name: string) => [
                    name.includes('Days') ? `${val} days` : `${val}%`,
                    name,
                  ]}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px', color: 'var(--muted-foreground)' }} />
                <Bar yAxisId="left" dataKey="avg_shipping_days" name="Avg Transit (Days)" fill={CHART_COLORS.blue} radius={[3, 3, 0, 0]} />
                <Bar yAxisId="right" dataKey="on_time_rate_pct" name="On-Time Rate (%)" fill={CHART_COLORS.green} radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {hasData && (
        <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-[11px] text-slate-400">
          <span>Fastest: <strong className="font-mono text-accent">{modes.reduce((min, m) => m.avg_shipping_days < min.avg_shipping_days ? m : min, modes[0]).mode_name}</strong></span>
          <span>Highest On-Time: <strong className="font-mono text-emerald-600">{modes.reduce((max, m) => m.on_time_rate_pct > max.on_time_rate_pct ? m : max, modes[0]).mode_name}</strong></span>
        </div>
      )}
    </div>
  );
});

ShippingModeWidget.displayName = 'ShippingModeWidget';

export default ShippingModeWidget;
