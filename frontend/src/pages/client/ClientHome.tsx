import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  IndianRupee,
  ShoppingCart,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Database,
  BarChart3,
  Calendar,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { dashboardService } from '@/services/dashboardService';
import { DashboardSummaryResponse } from '@/types/dashboard';
import { formatINR, formatCountIN } from '@/utils/currency';
import { ContactSupportButton } from '@/components/client/ContactSupportButton';
import { useAuth } from '@/hooks/useAuth';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { MetricCard } from '@/components/ui/MetricCard';

export const ClientHome: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState<boolean>(true);
  const [data, setData] = useState<DashboardSummaryResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchSummary = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await dashboardService.getSummary();
      setData(res);
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Failed to load organization overview metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  const renderStatusBadge = (status: string | null) => {
    if (!status) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-secondary text-muted-foreground border border-border">
          <Clock className="w-3.5 h-3.5" />
          No Submissions Yet
        </span>
      );
    }

    if (status.toLowerCase().includes('ready')) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-success/10 text-success border border-success/20">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Ready
        </span>
      );
    }

    if (status.toLowerCase().includes('processing')) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-accent/10 text-accent border border-accent/20">
          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
          Processing
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-destructive/10 text-destructive border border-destructive/20">
        <AlertTriangle className="w-3.5 h-3.5" />
        Needs attention - please resend
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="pb-4 border-b border-border flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-medium text-accent">
              Organization Portal
            </span>
            <span className="text-muted-foreground">·</span>
            <span className="text-xs text-muted-foreground">
              {user?.business_name || 'Organization Overview'}
            </span>
          </div>
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">
            Overview
          </h2>
          <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
            <span>Data as of:</span>
            <strong className="text-foreground font-medium">
              {data?.data_as_of || 'Not Available'}
            </strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 mr-1">
            <span className="text-xs text-muted-foreground hidden sm:inline">
              Latest Submission:
            </span>
            {renderStatusBadge(data?.latest_submission_status ?? null)}
          </div>

          <ContactSupportButton variant="button" />

          <button
            type="button"
            onClick={() => navigate('/client/dashboard')}
            className="h-9 inline-flex items-center gap-2 px-3.5 text-xs font-medium rounded-md bg-accent text-accent-foreground hover:bg-accent/90 transition-colors"
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Go to Dashboard</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="p-12 text-center text-muted-foreground rounded-xl bg-card border border-border">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-accent mb-3" />
          <p className="text-sm font-medium">Loading organization summary...</p>
        </div>
      )}

      {/* Error state */}
      {!loading && error && (
        <div className="p-5 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <p className="text-sm">{error}</p>
          </div>
          <button
            type="button"
            onClick={fetchSummary}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-destructive text-destructive-foreground hover:opacity-90 transition"
          >
            Retry
          </button>
        </div>
      )}

      {/* Empty State when no data */}
      {!loading && !error && (!data?.has_data || data?.order_count === 0) && (
        <div className="p-12 rounded-xl border border-dashed border-border bg-card text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-xl bg-secondary flex items-center justify-center text-accent">
            <Database className="w-7 h-7" />
          </div>
          <div className="max-w-md mx-auto">
            <h3 className="text-base font-semibold text-foreground">
              No data yet for this organization.
            </h3>
            <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
              Your organization does not have any processed sales or order records yet. Your assigned operations team will upload and process data batches for you.
            </p>
          </div>
          <div className="pt-2 flex justify-center">
            <ContactSupportButton variant="button" />
          </div>
        </div>
      )}

      {/* Four KPI Figures in hairline-divided enterprise cluster */}
      {!loading && !error && data?.has_data && (
        <ErrorBoundary sectionName="Organization Overview KPIs" compact onRetry={fetchSummary}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-border rounded-lg bg-card divide-y sm:divide-y-0 sm:divide-x divide-border overflow-hidden">
            <MetricCard
              title="Total Revenue"
              value={formatINR(data.total_revenue)}
              subtitle="Cumulative sales revenue"
              icon={IndianRupee}
              className="border-0 rounded-none"
            />
            <MetricCard
              title="Order Count"
              value={formatCountIN(data.order_count)}
              subtitle="Total processed orders"
              icon={ShoppingCart}
              className="border-0 rounded-none"
            />
            <MetricCard
              title="Late Delivery Rate"
              value={
                typeof data.late_delivery_percentage === 'number'
                  ? `${data.late_delivery_percentage.toFixed(1)}%`
                  : '0.0%'
              }
              subtitle="Shipments exceeding SLA window"
              icon={Clock}
              className="border-0 rounded-none"
            />
            <MetricCard
              title="Average Order Value"
              value={formatINR(data.average_order_value)}
              subtitle="Mean revenue per order"
              icon={TrendingUp}
              className="border-0 rounded-none"
            />
          </div>
        </ErrorBoundary>
      )}

      {/* Navigation Card to Full Dashboard */}
      {!loading && !error && data?.has_data && (
        <div className="p-5 rounded-lg bg-card border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-foreground">
              Deep-Dive Analytics &amp; Visualizations
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Explore revenue time-series trends, top-selling SKUs, delivery risk channels, and discount profitability.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/client/dashboard')}
            className="shrink-0 h-9 inline-flex items-center gap-2 px-3.5 rounded-md font-medium text-xs bg-accent text-accent-foreground hover:bg-accent/90 transition-colors"
          >
            <span>Open Full Dashboard</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
