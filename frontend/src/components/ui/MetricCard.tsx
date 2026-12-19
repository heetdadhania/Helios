import React from 'react';
import { TrendingUp, TrendingDown, LucideIcon } from 'lucide-react';

export interface MetricCardProps {
  title: string;
  value: string | number;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  subtitle?: string;
  icon: LucideIcon;
  delay?: number;
  className?: string;
  onClick?: () => void;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  change,
  changeType = 'neutral',
  subtitle,
  icon: Icon,
  className = '',
  onClick,
}) => {
  return (
    <div
      onClick={onClick}
      className={`group bg-card border border-border rounded-lg p-4 transition-colors duration-150 ${
        onClick ? 'cursor-pointer hover:border-accent/60 hover:bg-secondary/40' : ''
      } ${className}`}
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-xs font-medium text-muted-foreground truncate">{title}</span>
        <Icon className="w-4 h-4 text-muted-foreground shrink-0" />
      </div>

      <div className="flex items-baseline gap-2.5 flex-wrap">
        <span className="text-2xl font-semibold text-foreground tracking-tight tabular-nums">
          {value}
        </span>
        {change && (
          <div
            className={`inline-flex items-center gap-1 text-xs font-medium ${
              changeType === 'positive'
                ? 'text-success'
                : changeType === 'negative'
                ? 'text-destructive'
                : 'text-muted-foreground'
            }`}
          >
            {changeType === 'positive' && <TrendingUp className="w-3.5 h-3.5" />}
            {changeType === 'negative' && <TrendingDown className="w-3.5 h-3.5" />}
            <span>{change}</span>
          </div>
        )}
      </div>

      {subtitle && (
        <p className="mt-1 text-xs text-muted-foreground truncate">{subtitle}</p>
      )}
    </div>
  );
};
