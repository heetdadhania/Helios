import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Building2,
  Users,
  UserCheck,
  Clock,
  Activity,
  AlertCircle,
  MessageSquare,
  Plus,
  ArrowRight,
  RefreshCw,
  TrendingUp,
  BarChart3,
} from 'lucide-react';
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
import { adminHomeService } from '@/services/adminHomeService';
import {
  AdminHomeResponse,
  RevenueByOrganizationItem,
  DailyPipelineRunStatus,
  OrganizationTableRow,
  AdminHomeActivityItem,
} from '@/types/adminHome';
import { unwrapItems } from '@/utils/unwrapList';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { formatINR, formatCountIN, formatDateIN, formatDateTimeIN } from '@/utils/currency';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { StageStatusBadge } from '@/components/admin/StageStatusBadge';
import { useBasePath } from '@/hooks/useBasePath';
import { MetricCard } from '@/components/ui/MetricCard';
import { CHART_AXIS_TICK, CHART_COLORS, CHART_GRID_PROPS, CHART_TOOLTIP_STYLE } from '@/components/dashboard/chartTheme';

export const AdminHome: React.FC = () => {
  const navigate = useNavigate();
  const basePath = useBasePath();

  const [data, setData] = useState<AdminHomeResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = async (background: boolean = false) => {
    if (background) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setError(null);
    try {
      const res = await adminHomeService.getAdminHome();
      setData(res);
    } catch (err: any) {
      setError(
        err?.response?.data?.detail ||
          err?.message ||
          'Failed to load operational oversight data. Please try again.'
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Error State with Retry
  if (error && !data) {
    return (
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="p-6 rounded-lg bg-destructive/10 border border-destructive/30 text-center space-y-3">
          <div className="w-10 h-10 mx-auto rounded-full bg-destructive/15 text-destructive flex items-center justify-center">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">
              Unable to load Admin Home
            </h3>
            <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto">
              {error}
            </p>
          </div>
          <button
            type="button"
            onClick={() => loadData(false)}
            className="h-8 inline-flex items-center gap-1.5 px-3.5 rounded-md bg-accent text-accent-foreground text-xs font-medium hover:bg-accent/90 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        </div>
      </div>
    );
  }

  const revenueData = unwrapItems<RevenueByOrganizationItem>(data?.charts?.revenue_by_organization)
    .filter((r) => r && typeof r.total_revenue === 'number' && !isNaN(r.total_revenue) && Boolean(r.organization_name));

  const runsData = unwrapItems<DailyPipelineRunStatus>(data?.charts?.pipeline_runs_per_day)
    .filter((r) => r && Boolean(r.date));

  const organizationsList = unwrapItems<OrganizationTableRow>(data?.tables?.organizations);

  const recentActivityList = unwrapItems<AdminHomeActivityItem>(data?.tables?.recent_activity);

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      {/* Top Header & Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">
            Admin Home
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            Platform operations, cross-organization ingestion health, and activity telemetry
          </p>
        </div>

        {/* Quick Actions Bar */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigate(`${basePath}/tenants`, { state: { openCreate: true } })}
            className="h-8 inline-flex items-center gap-1.5 px-3 rounded-md bg-accent hover:bg-accent/90 text-accent-foreground text-xs font-medium transition-colors"
            title="Register a new organization"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Organization</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/admin/team', { state: { openCreate: true } })}
            className="h-8 inline-flex items-center gap-1.5 px-3 rounded-md bg-card hover:bg-secondary text-foreground text-xs font-medium transition-colors border border-border"
            title="Add a new platform team member"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Add Team Member</span>
          </button>
          <button
            type="button"
            onClick={() => navigate(`${basePath}/uploads`)}
            className="h-8 inline-flex items-center gap-1.5 px-3 rounded-md bg-card hover:bg-secondary text-foreground text-xs font-medium transition-colors border border-border"
            title="Review pending file uploads"
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Review Pending Uploads</span>
          </button>
          <button
            type="button"
            onClick={() => navigate(`${basePath}/pipeline-health`)}
            className="h-8 inline-flex items-center gap-1.5 px-3 rounded-md bg-card hover:bg-secondary text-foreground text-xs font-medium transition-colors border border-border"
            title="View pipeline health"
          >
            <Activity className="w-3.5 h-3.5" />
            <span>View Pipeline Health</span>
          </button>
          <button
            type="button"
            onClick={() => loadData(true)}
            disabled={isRefreshing || isLoading}
            className="w-8 h-8 flex items-center justify-center rounded-md bg-card hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors border border-border disabled:opacity-50"
            title="Refresh dashboard metrics"
            aria-label="Refresh dashboard metrics"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <ErrorBoundary sectionName="Platform Summary Metrics" compact onRetry={() => loadData(false)}>
        <div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, idx) => (
              <LoadingSkeleton key={idx} variant="card" height={110} />
            ))
          ) : (
            <>
              <MetricCard
                title="Organizations"
                value={formatCountIN(data?.summary.organizations_total || 0)}
                change={`${formatCountIN(data?.summary.organizations_active || 0)} active`}
                changeType="positive"
                icon={Building2}
                delay={0}
                onClick={() => navigate(`${basePath}/tenants`)}
              />
              <MetricCard
                title="Org Owners"
                value={formatCountIN(data?.summary.organization_owners_active || 0)}
                subtitle="Active owners"
                icon={UserCheck}
                delay={1}
                onClick={() => navigate(`${basePath}/tenants`)}
              />
              <MetricCard
                title="Team Members"
                value={formatCountIN(data?.summary.team_members || 0)}
                subtitle="Assigned staff"
                icon={Users}
                delay={2}
                onClick={() => navigate('/admin/team')}
              />
              <MetricCard
                title="Pending Uploads"
                value={formatCountIN(data?.summary.pending_uploads || 0)}
                subtitle={(data?.summary.pending_uploads || 0) > 0 ? 'Awaiting review' : 'All clear'}
                change={(data?.summary.pending_uploads || 0) > 0 ? 'Review' : undefined}
                changeType={(data?.summary.pending_uploads || 0) > 0 ? 'negative' : 'neutral'}
                icon={Clock}
                delay={3}
                onClick={() => navigate(`${basePath}/uploads`)}
              />
              <MetricCard
                title="Running Pipelines"
                value={formatCountIN(data?.summary.running_pipelines || 0)}
                subtitle={(data?.summary.running_pipelines || 0) > 0 ? 'Active executions' : 'Idle'}
                icon={Activity}
                delay={4}
                onClick={() => navigate(`${basePath}/pipeline-health`)}
              />
              <MetricCard
                title="Failed Pipelines"
                value={formatCountIN(data?.summary.failed_pipelines || 0)}
                subtitle={(data?.summary.failed_pipelines || 0) > 0 ? 'Requires attention' : 'No failures'}
                change={(data?.summary.failed_pipelines || 0) > 0 ? 'Alert' : undefined}
                changeType={(data?.summary.failed_pipelines || 0) > 0 ? 'negative' : 'neutral'}
                icon={AlertCircle}
                delay={5}
                onClick={() => navigate(`${basePath}/pipeline-health`)}
              />
              <MetricCard
                title="Support"
                value={formatCountIN(data?.summary.open_support_messages || 0)}
                subtitle={(data?.summary.open_support_messages || 0) > 0 ? 'Open inquiries' : 'All answered'}
                icon={MessageSquare}
                delay={6}
                onClick={() => navigate(`${basePath}/support`)}
              />
            </>
          )}
        </div>
      </div>
    </ErrorBoundary>

      {/* Two Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Revenue by Organization (Top 10) */}
        <ErrorBoundary sectionName="Revenue by Organization Chart" compact onRetry={() => loadData(false)}>
          <div className="p-5 rounded-lg bg-card border border-border flex flex-col">
            <div className="mb-4">
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-success" />
                <span>Revenue by Organization (Top 10)</span>
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Last 30 days of each organization's data
              </p>
            </div>

            <div className="h-72 w-full flex-1">
              {isLoading ? (
                <LoadingSkeleton variant="chart" height={280} />
              ) : revenueData.length === 0 ? (
                <div className="h-full w-full flex flex-col items-center justify-center p-6 text-center rounded-md bg-background/50 border border-dashed border-border min-h-[220px]">
                  <BarChart3 className="w-7 h-7 text-muted-foreground mb-2" />
                  <p className="text-xs font-semibold text-foreground">
                    No revenue data available
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Top organization revenues will appear once Gold order summaries are generated.
                  </p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={revenueData}
                    margin={{ top: 10, right: 10, left: 15, bottom: 35 }}
                  >
                    <CartesianGrid {...CHART_GRID_PROPS} />
                    <XAxis
                      dataKey="organization_name"
                      tick={CHART_AXIS_TICK}
                      tickLine={false}
                      axisLine={false}
                      interval={0}
                      angle={-20}
                      textAnchor="end"
                      height={40}
                    />
                    <YAxis
                      tick={CHART_AXIS_TICK}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(val) => {
                        if (val >= 10000000) return `₹${(val / 10000000).toFixed(1)}Cr`;
                        if (val >= 100000) return `₹${(val / 100000).toFixed(1)}L`;
                        if (val >= 1000) return `₹${(val / 1000).toFixed(0)}k`;
                        return `₹${val}`;
                      }}
                    />
                    <Tooltip
                      contentStyle={CHART_TOOLTIP_STYLE}
                      formatter={(value: unknown) => [formatINR(Number(value)), 'Gross Revenue']}
                      labelFormatter={(label) => `Organization: ${label}`}
                    />
                    <Bar
                      dataKey="total_revenue"
                      fill={CHART_COLORS.green}
                      radius={[3, 3, 0, 0]}
                      name="Revenue"
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </ErrorBoundary>

        {/* Chart 2: Pipeline Runs per Day (Last 14 Days) */}
        <ErrorBoundary sectionName="Pipeline Runs per Day Chart" compact onRetry={() => loadData(false)}>
          <div className="p-5 rounded-lg bg-card border border-border flex flex-col">
            <div className="mb-4">
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <Activity className="w-4 h-4 text-accent" />
                <span>Pipeline Runs per Day</span>
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Split into success and failed for the last 14 days
              </p>
            </div>

            <div className="h-72 w-full flex-1">
              {isLoading ? (
                <LoadingSkeleton variant="chart" height={280} />
              ) : runsData.length === 0 ? (
                <div className="h-full w-full flex flex-col items-center justify-center p-6 text-center rounded-md bg-background/50 border border-dashed border-border min-h-[220px]">
                  <Activity className="w-7 h-7 text-muted-foreground mb-2" />
                  <p className="text-xs font-semibold text-foreground">
                    No pipeline activity recorded
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Execution volume will populate as pipeline batches are processed.
                  </p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={runsData}
                    margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                  >
                    <CartesianGrid {...CHART_GRID_PROPS} />
                    <XAxis
                      dataKey="date"
                      tick={CHART_AXIS_TICK}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(val) => val.slice(5)}
                    />
                    <YAxis
                      tick={CHART_AXIS_TICK}
                      tickLine={false}
                      axisLine={false}
                      allowDecimals={false}
                    />
                    <Tooltip
                      contentStyle={CHART_TOOLTIP_STYLE}
                      formatter={(value: unknown, name: unknown) => [
                        formatCountIN(Number(value)),
                        name === 'successful_runs' ? 'Success' : 'Failed',
                      ]}
                      labelFormatter={(label) => `Date: ${label}`}
                    />
                    <Legend
                      verticalAlign="top"
                      align="right"
                      wrapperStyle={{ fontSize: '11px', paddingBottom: '8px', color: 'var(--muted-foreground)' }}
                      formatter={(value) =>
                        value === 'successful_runs' ? 'Success' : 'Failed'
                      }
                    />
                    <Bar
                      dataKey="successful_runs"
                      stackId="runs"
                      fill={CHART_COLORS.success}
                      radius={[0, 0, 0, 0]}
                      name="successful_runs"
                    />
                    <Bar
                      dataKey="failed_runs"
                      stackId="runs"
                      fill={CHART_COLORS.destructive}
                      radius={[3, 3, 0, 0]}
                      name="failed_runs"
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </ErrorBoundary>
      </div>

      {/* Two Tables Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Table 1: Organizations */}
        <ErrorBoundary sectionName="Organizations Table" compact onRetry={() => loadData(false)}>
          <div className="p-6 rounded-xl bg-card border border-border shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-chart-1" />
                  <span>Organizations</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Overview of tenant businesses and assignments
                </p>
              </div>
              <Link
                to={`${basePath}/tenants`}
                className="text-xs font-semibold text-chart-1 hover:underline flex items-center gap-1"
              >
                <span>View all</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              {isLoading ? (
                <table className="w-full text-left text-xs">
                  <tbody>
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <LoadingSkeleton key={idx} variant="table-row" height={36} />
                    ))}
                  </tbody>
                </table>
              ) : organizationsList.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400 dark:text-slate-500">
                  <Building2 className="w-6 h-6 mx-auto mb-1.5 opacity-40" />
                  No organizations registered yet.
                </div>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-border text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      <th className="pb-2.5">Organization</th>
                      <th className="pb-2.5">Owner</th>
                      <th className="pb-2.5">Assigned Team Member</th>
                      <th className="pb-2.5 text-right">Last Data Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {organizationsList.map((org) => (
                      <tr
                        key={org.tenant_id}
                        onClick={() => navigate(`/admin/oversight/dashboard/${org.tenant_id}`)}
                        className="hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer transition"
                      >
                        <td className="py-2.5 font-medium text-foreground flex items-center gap-1.5">
                          <span className="truncate max-w-[160px]">{org.name}</span>
                          {!org.is_active && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                              Inactive
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 text-slate-600 dark:text-slate-300">
                          {org.owner}
                        </td>
                        <td className="py-2.5 text-slate-600 dark:text-slate-300">
                          {org.assigned_team_member}
                        </td>
                        <td className="py-2.5 text-right text-slate-500 dark:text-slate-400">
                          {org.last_data_received
                            ? formatDateIN(org.last_data_received)
                            : 'No data'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </ErrorBoundary>

        {/* Table 2: Recent Activity */}
        <ErrorBoundary sectionName="Recent Activity Table" compact onRetry={() => loadData(false)}>
          <div className="p-6 rounded-xl bg-card border border-border shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-500" />
                  <span>Recent Activity</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Latest batch transitions across all pipelines
                </p>
              </div>
              <Link
                to={`${basePath}/pipeline-health`}
                className="text-xs font-semibold text-chart-1 hover:underline flex items-center gap-1"
              >
                <span>View telemetry</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              {isLoading ? (
                <table className="w-full text-left text-xs">
                  <tbody>
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <LoadingSkeleton key={idx} variant="table-row" height={36} />
                    ))}
                  </tbody>
                </table>
              ) : recentActivityList.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400 dark:text-slate-500">
                  <Activity className="w-6 h-6 mx-auto mb-1.5 opacity-40" />
                  No pipeline activity recorded yet.
                </div>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-border text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      <th className="pb-2.5">Batch / Organization</th>
                      <th className="pb-2.5">Stage</th>
                      <th className="pb-2.5">Status</th>
                      <th className="pb-2.5 text-right">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {recentActivityList.map((act, idx) => (
                      <tr
                        key={act.batch_id || idx}
                        onClick={() => navigate(`${basePath}/pipeline-health`)}
                        className="hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer transition"
                      >
                        <td className="py-2.5">
                          <div className="font-medium text-foreground">
                            {act.tenant_name || `Organization #${act.tenant_id || ''}`}
                          </div>
                          {act.batch_id && (
                            <div className="text-[10px] text-slate-400 font-mono">
                              {act.batch_id.slice(0, 8)}...
                            </div>
                          )}
                        </td>
                        <td className="py-2.5 capitalize text-slate-600 dark:text-slate-300">
                          {act.stage ? act.stage.replace(/_/g, ' ') : '—'}
                        </td>
                        <td className="py-2.5">
                          <StageStatusBadge stage={act.stage} status={act.status} />
                        </td>
                        <td className="py-2.5 text-right text-slate-500 dark:text-slate-400">
                          {act.timestamp ? formatDateTimeIN(act.timestamp) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </ErrorBoundary>
      </div>
    </div>
  );
};
