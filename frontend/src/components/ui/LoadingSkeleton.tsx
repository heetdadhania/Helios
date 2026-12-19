import React from 'react';

export type SkeletonVariant =
  | 'text'
  | 'circular'
  | 'rectangular'
  | 'card'
  | 'table-row'
  | 'chart';

export interface LoadingSkeletonProps {
  variant?: SkeletonVariant;
  className?: string;
  count?: number;
  width?: string | number;
  height?: string | number;
}

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({
  variant = 'text',
  className = '',
  count = 1,
  width,
  height,
}) => {
  const baseStyle: React.CSSProperties = {
    width,
    height,
  };

  const renderSingle = (index: number) => {
    switch (variant) {
      case 'circular':
        return (
          <div
            key={index}
            style={baseStyle}
            className={`rounded-full bg-secondary animate-pulse ${
              !width && !height ? 'w-9 h-9' : ''
            } ${className}`}
          />
        );

      case 'card':
        return (
          <div
            key={index}
            style={baseStyle}
            className={`p-4 rounded-lg bg-card border border-border space-y-3 ${className}`}
          >
            <div className="flex items-center justify-between">
              <div className="h-3.5 w-28 bg-secondary animate-pulse rounded-sm" />
              <div className="h-4 w-4 rounded-sm bg-secondary animate-pulse" />
            </div>
            <div className="h-7 w-24 bg-secondary animate-pulse rounded-sm" />
            <div className="h-3 w-40 bg-secondary/70 animate-pulse rounded-sm" />
          </div>
        );

      case 'table-row':
        return (
          <tr key={index} className={`border-b border-border ${className}`}>
            <td className="py-3 px-4">
              <div className="h-3.5 w-24 bg-secondary animate-pulse rounded-sm" />
            </td>
            <td className="py-3 px-4">
              <div className="h-3.5 w-36 bg-secondary animate-pulse rounded-sm" />
            </td>
            <td className="py-3 px-4">
              <div className="h-3.5 w-20 bg-secondary animate-pulse rounded-sm" />
            </td>
            <td className="py-3 px-4 text-right">
              <div className="h-3.5 w-16 bg-secondary animate-pulse rounded-sm ml-auto" />
            </td>
          </tr>
        );

      case 'chart':
        return (
          <div
            key={index}
            style={baseStyle}
            className={`p-4 rounded-lg bg-card border border-border space-y-4 ${className}`}
          >
            <div className="h-4 w-40 bg-secondary animate-pulse rounded-sm" />
            <div className="h-48 w-full flex items-end gap-2.5 pt-4">
              {[40, 75, 55, 90, 65, 80, 45, 95].map((pct, barIdx) => (
                <div
                  key={barIdx}
                  style={{ height: `${pct}%` }}
                  className="flex-1 bg-secondary/80 animate-pulse rounded-t-sm"
                />
              ))}
            </div>
          </div>
        );

      case 'rectangular':
        return (
          <div
            key={index}
            style={baseStyle}
            className={`rounded-md bg-secondary animate-pulse ${
              !height ? 'h-24' : ''
            } ${className}`}
          />
        );

      case 'text':
      default:
        return (
          <div
            key={index}
            style={baseStyle}
            className={`h-3.5 bg-secondary animate-pulse rounded-sm ${
              !width ? 'w-full' : ''
            } ${className}`}
          />
        );
    }
  };

  if (count <= 1) {
    return renderSingle(0);
  }

  return <>{Array.from({ length: count }, (_, idx) => renderSingle(idx))}</>;
};
