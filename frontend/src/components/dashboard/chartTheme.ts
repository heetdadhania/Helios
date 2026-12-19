/**
 * Shared Recharts styling tokens backed by Helios CSS variables.
 */
export const CHART_COLORS = {
  blue: 'var(--chart-1)',
  magenta: 'var(--chart-2)',
  green: 'var(--chart-3)',
  steel: 'var(--chart-4)',
  amber: 'var(--chart-5)',
  success: 'var(--success)',
  warning: 'var(--warning)',
  destructive: 'var(--destructive)',
} as const;

export const CHART_SERIES_PALETTE = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
] as const;

export const CHART_AXIS_TICK = {
  fill: 'var(--muted-foreground)',
  fontSize: 11,
};

export const CHART_GRID_PROPS = {
  stroke: 'var(--border)',
  strokeDasharray: '3 3',
  vertical: false,
} as const;

export const CHART_TOOLTIP_STYLE: React.CSSProperties = {
  backgroundColor: 'var(--popover)',
  borderColor: 'var(--border)',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderRadius: '8px',
  color: 'var(--popover-foreground)',
  fontSize: '12px',
  boxShadow: '0 8px 24px -4px rgba(0, 0, 0, 0.25)',
};
