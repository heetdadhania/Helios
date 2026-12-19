import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Clock,
  Activity,
  AlertTriangle,
  Flame,
  Building2,
  MessageSquare,
  History,
  Calendar,
  CheckCircle2,
  ArrowRight,
  Loader2,
  RefreshCw,
  UploadCloud,
} from 'lucide-react';
import { teamHomeService } from '@/services/teamHomeService';
import { TeamHomeResponse } from '@/types/teamHome';
import { formatDateTimeIN } from '@/utils/currency';
import { useBasePath } from '@/hooks/useBasePath';
import { unwrapItems } from '@/utils/unwrapList';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { MetricCard } from '@/components/ui/MetricCard';

export const TeamHome: React.FC = () => {
  const navigate = useNavigate();
  const basePath = useBasePath();
  const [loading, setLoading] = useState<boolean>(true);
  const [data, setData] = useState<TeamHomeResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchTeamHome = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await teamHomeService.getTeamHome();
      setData(res);
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Failed to load team operations overview.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeamHome();
  }, []);

  const renderStatusBadge = (status: string | null) => {
    const s = (status || '').toLowerCase();
    if (s === 'success' || s === 'completed' || s === 'ready') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-xs font-medium bg-success/10 text-success border border-success/20">
          <CheckCircle2 className="w-3 h-3" />
          Success
        </span>
      );
    }
    if (s === 'pending_review' || s === 'awaiting_confirmation') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-xs font-medium bg-warning/10 text-warning border border-warning/20">
          <Clock className="w-3 h-3" />
          Pending Review
        </span>
      );
    }
    if (s === 'running' || s === 'ingesting' || s === 'silver_running' || s === 'gold_running') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-xs font-medium bg-accent/10 text-accent border border-accent/20">
          <RefreshCw className="w-3 h-3 animate-spin" />
          Running
        </span>
      );
    }
    if (s === 'stalled') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-xs font-medium bg-chart-2/10 text-chart-2 border border-chart-2/20">
          <Flame className="w-3 h-3" />
          Stalled
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-xs font-medium bg-destructive/10 text-destructive border border-destructive/20">
        <AlertTriangle className="w-3 h-3" />
        {status || 'Failed'}
      </span>
    );
  };

  const assignedOrgs = unwrapItems(data?.assigned_organizations);
  const openMessages = unwrapItems(data?.open_support_messages);
  const recentActivity = unwrapItems(data?.recent_activity);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="pb-4 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-medium text-accent">
              Operations Center
            </span>
            <span className="text-muted-foreground">·</span>
            <span className="text-xs text-muted-foreground">
              Assigned Organizations Workspace
            </span>
          </div>
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">
            Team Home
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Real-time status, items awaiting review, and support inquiries across your assigned organizations.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={fetchTeamHome}
            disabled={loading}
            className="h-8 inline-flex items-center gap-1.5 px-3 text-xs font-medium rounded-md border border-border bg-card text-foreground hover:bg-secondary transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={() => navigate(`${basePath}/upload`)}
            className="h-8 inline-flex items-center gap-1.5 px-3.5 text-xs font-medium rounded-md bg-accent text-accent-foreground hover:bg-accent/90 transition-colors"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>Upload Data</span>
          </button>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="p-12 text-center text-muted-foreground rounded-lg bg-card border border-border">
          <Loader2 className="w-7 h-7 animate-spin mx-auto text-accent mb-2.5" />
          <p className="text-xs font-medium">Loading operations overview...</p>
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <p className="text-xs sm:text-sm">{error}</p>
          </div>
          <button
            type="button"
            onClick={fetchTeamHome}
            className="h-8 px-3 text-xs font-medium rounded-md bg-destructive text-destructive-foreground hover:opacity-90 transition"
          >
            Retry
          </button>
        </div>
      )}

      {/* Main Content */}
      {!loading && !error && data && (
        <>
          {/* Section 1: Four Pipeline Counts */}
          <ErrorBoundary sectionName="Pipeline Counts" compact onRetry={fetchTeamHome}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-border rounded-lg bg-card divide-y sm:divide-y-0 sm:divide-x divide-border overflow-hidden">
              <MetricCard
                title="Pending Review"
                value={data.pipeline_counts.pending_review}
                subtitle="Awaiting schema confirmation"
                icon={Clock}
                className="border-0 rounded-none"
                onClick={() => navigate(`${basePath}/uploads`)}
              />
              <MetricCard
                title="Running"
                value={data.pipeline_counts.running}
                subtitle="Active Medallion ETL jobs"
                icon={Activity}
                className="border-0 rounded-none"
                onClick={() => navigate(`${basePath}/pipeline-health`)}
              />
              <MetricCard
                title="Failed"
                value={data.pipeline_counts.failed}
                subtitle="Jobs requiring remediation"
                change={data.pipeline_counts.failed > 0 ? 'Action' : undefined}
                changeType={data.pipeline_counts.failed > 0 ? 'negative' : 'neutral'}
                icon={AlertTriangle}
                className="border-0 rounded-none"
                onClick={() => navigate(`${basePath}/pipeline-health`)}
              />
              <MetricCard
                title="Stalled"
                value={data.pipeline_counts.stalled}
                subtitle="Lost heartbeat >15 min"
                icon={Flame}
                className="border-0 rounded-none"
                onClick={() => navigate(`${basePath}/pipeline-health`)}
              />
            </div>
          </ErrorBoundary>

          {/* Section 2: Assigned Organizations Table */}
          <ErrorBoundary sectionName="Assigned Organizations" compact onRetry={fetchTeamHome}>
            <div className="p-5 rounded-lg bg-card border border-border">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-accent" />
                  <h3 className="text-sm font-semibold text-foreground">
                    Assigned Organizations ({assignedOrgs.length})
                  </h3>
                </div>
              </div>

              {assignedOrgs.length === 0 ? (
                <div className="p-8 text-center border border-dashed border-border rounded-xl">
                  <Building2 className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                  <p className="text-sm font-semibold text-foreground">
                    No organizations assigned yet.
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Contact an administrator to allocate organizations to your team account.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-border text-muted-foreground uppercase font-semibold tracking-wider">
                        <th className="py-3 px-4">Organization Name</th>
                        <th className="py-3 px-4">Org ID</th>
                        <th className="py-3 px-4">Last Data Date</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border text-foreground">
                      {assignedOrgs.map((org) => (
                        <tr
                          key={org.tenant_id}
                          className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                        >
                          <td className="py-3.5 px-4 font-semibold">
                            {org.business_name}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-gray-500">
                            #{org.tenant_id}
                          </td>
                          <td className="py-3.5 px-4">
                            {org.last_data_date ? (
                              <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                                <Calendar className="w-3.5 h-3.5 text-chart-1" />
                                {org.last_data_date}
                              </span>
                            ) : (
                              <span className="text-gray-400 italic">No data recorded</span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => navigate(`${basePath}/upload`)}
                              className="inline-flex items-center gap-1 px-3 py-1 rounded-md text-xs font-semibold bg-chart-1/10 text-chart-1 hover:bg-accent hover:text-white transition"
                            >
                              <UploadCloud className="w-3.5 h-3.5" />
                              <span>Upload</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </ErrorBoundary>

          {/* Section 3 & 4 Grid: Open Support Messages & Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Open Support Messages */}
            <ErrorBoundary sectionName="Open Support Messages" compact onRetry={fetchTeamHome}>
              <div className="p-6 rounded-xl bg-card border border-border shadow-xs flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-chart-1" />
                    <h2 className="text-base font-bold text-foreground">
                      Open Support Messages ({openMessages.length})
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(`${basePath}/support`)}
                    className="text-xs font-semibold text-chart-1 hover:underline flex items-center gap-1"
                  >
                    <span>Support Inbox</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>

                {openMessages.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center p-8 text-center border border-dashed border-border rounded-xl">
                    <CheckCircle2 className="w-8 h-8 text-emerald-500 mb-2" />
                    <p className="text-sm font-semibold text-foreground">
                      No open support messages
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      All support inquiries from assigned organizations have been resolved.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3 overflow-y-auto max-h-96 pr-1">
                    {openMessages.map((msg) => (
                      <div
                        key={msg.message_id}
                        onClick={() => navigate(`${basePath}/support`)}
                        className="p-3.5 rounded-xl border border-border bg-black/[0.02] dark:bg-white/[0.02] hover:bg-black/[0.05] dark:hover:bg-white/[0.05] transition cursor-pointer"
                      >
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-bold text-foreground">
                            {msg.tenant_name || `Organization #${msg.tenant_id}`}
                          </span>
                          <span className="text-gray-400">
                            {msg.created_at ? formatDateTimeIN(msg.created_at) : ''}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {msg.message}
                        </p>
                        <div className="mt-2 text-[11px] text-gray-500 flex items-center justify-between">
                          <span>From: {msg.from_user_name || `User #${msg.from_user_id}`}</span>
                          <span className="text-amber-600 dark:text-amber-400 font-semibold uppercase text-[10px]">
                            Open
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </ErrorBoundary>

            {/* Recent Activity */}
            <ErrorBoundary sectionName="Recent Activity" compact onRetry={fetchTeamHome}>
              <div className="p-6 rounded-xl bg-card border border-border shadow-xs flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <History className="w-5 h-5 text-chart-1" />
                    <h2 className="text-base font-bold text-foreground">
                      Recent Activity
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(`${basePath}/history`)}
                    className="text-xs font-semibold text-chart-1 hover:underline flex items-center gap-1"
                  >
                    <span>All History</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>

                {recentActivity.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center p-8 text-center border border-dashed border-border rounded-xl">
                    <Activity className="w-8 h-8 text-gray-400 mb-2" />
                    <p className="text-sm font-semibold text-foreground">
                      No recent activity
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      No recent ingestion or pipeline runs recorded for assigned organizations.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3 overflow-y-auto max-h-96 pr-1">
                    {recentActivity.map((act, idx) => (
                      <div
                        key={act.batch_id || idx}
                        className="p-3.5 rounded-xl border border-border bg-black/[0.02] dark:bg-white/[0.02]"
                      >
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-bold text-foreground">
                            {act.tenant_name || `Org #${act.tenant_id}`}
                          </span>
                          {renderStatusBadge(act.status)}
                        </div>
                        <div className="text-xs text-muted-foreground flex items-center gap-2 mt-1">
                          <span className="font-mono text-[11px] text-gray-500">
                            {act.batch_id?.substring(0, 16)}...
                          </span>
                          <span>·</span>
                          <span className="capitalize">{act.stage || 'Pipeline'}</span>
                        </div>
                        {act.error_message && (
                          <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1 line-clamp-1 font-mono">
                            {act.error_message}
                          </p>
                        )}
                        <div className="mt-1 text-[11px] text-gray-400">
                          {act.timestamp ? formatDateTimeIN(act.timestamp) : ''}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </ErrorBoundary>
          </div>
        </>
      )}
    </div>
  );
};
