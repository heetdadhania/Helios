import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, AlertTriangle, RefreshCw, Inbox, Loader2 } from 'lucide-react';
import { historyService } from '@/services/historyService';
import { SmbHistoryItem } from '@/types/history';
import { Pagination } from '@/components/ui/Pagination';
import { SortControl, SortOption } from '@/components/ui/SortControl';
import { usePaginatedData } from '@/hooks/usePaginatedData';

const HISTORY_SORT_OPTIONS: SortOption[] = [
  { value: 'date', label: 'Date' },
  { value: 'organization', label: 'Organization' },
  { value: 'source', label: 'Source' },
  { value: 'status', label: 'Status' },
];

export const SubmissionHistory: React.FC = () => {
  const [searchParams] = useSearchParams();
  const sortBy = searchParams.get('sort_by') || '';
  const sortOrder = (searchParams.get('sort_order') as 'asc' | 'desc') || 'desc';

  const {
    data: history,
    total,
    page,
    pageSize,
    isLoading: loading,
    error,
    setPage,
    refetch: fetchHistory,
  } = usePaginatedData<SmbHistoryItem>({
    fetchFn: (params) => historyService.getMyHistory(params.page, params.pageSize, params.sortBy, params.sortOrder),
    filters: { sortBy, sortOrder },
    pageSize: 20,
  });

  const renderStatusBadge = (status: string) => {
    const s = (status || '').toLowerCase();
    if (s === 'ready' || s === 'completed' || s === 'success') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-sm text-xs font-medium bg-success/10 text-success border border-success/20">
          <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />
          <span>Ready</span>
        </span>
      );
    }
    if (s.includes('attention') || s.includes('resend') || s === 'failed' || s === 'error') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-sm text-xs font-medium bg-destructive/10 text-destructive border border-destructive/20">
          <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
          <span>Needs attention — please resend</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-sm text-xs font-medium bg-accent/10 text-accent border border-accent/20">
        <Loader2 className="w-3.5 h-3.5 animate-spin flex-shrink-0" />
        <span>Processing</span>
      </span>
    );
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">
            Submission History
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Track the status of your data submissions and processing readiness.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <SortControl options={HISTORY_SORT_OPTIONS} defaultSortOrder="desc" />
          <button
            type="button"
            onClick={fetchHistory}
            disabled={loading}
            className="h-8 inline-flex items-center gap-1.5 px-3 text-xs font-medium rounded-md bg-card border border-border text-foreground hover:bg-secondary transition-colors disabled:opacity-50 self-start sm:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-accent' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Error alert */}
      {error && (
        <div className="p-3.5 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-xs sm:text-sm flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button type="button" onClick={fetchHistory} className="underline font-semibold hover:opacity-80">
            Retry
          </button>
        </div>
      )}

      {/* Content Container */}
      <div className="bg-card rounded-xl shadow-sm border border-border overflow-hidden">
        {loading ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[560px]">
              <thead>
                <tr className="border-b border-border bg-black/[0.02] dark:bg-white/[0.02] text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                  <th className="py-3.5 px-6">Submission Date</th>
                  <th className="py-3.5 px-6">Event</th>
                  <th className="py-3.5 px-6 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {[1, 2, 3, 4].map((i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="py-4 px-6">
                      <div className="h-4 w-32 bg-slate-200 dark:bg-slate-800 rounded" />
                    </td>
                    <td className="py-4 px-6">
                      <div className="h-4 w-48 bg-slate-200 dark:bg-slate-800 rounded" />
                    </td>
                    <td className="py-4 px-6">
                      <div className="h-6 w-24 bg-slate-200 dark:bg-slate-800 rounded-full ml-auto" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : history.length === 0 ? (
          <div className="p-16 text-center">
            <div className="w-12 h-12 rounded-xl bg-black/5 dark:bg-white/5 flex items-center justify-center mx-auto mb-3 text-slate-400">
              <Inbox className="w-6 h-6" />
            </div>
            <h3 className="text-base font-semibold text-foreground">
              No submissions yet
            </h3>
            <p className="text-sm text-muted-foreground mt-1 max-w-sm mx-auto">
              Your ingested files and data transmissions will appear here once submitted.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[560px]">
                <thead>
                  <tr className="border-b border-border bg-black/[0.02] dark:bg-white/[0.02] text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                    <th className="py-3.5 px-6">Submission Date</th>
                    <th className="py-3.5 px-6">Event</th>
                    <th className="py-3.5 px-6 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-sm">
                  {history.map((item) => (
                      <tr
                        key={item.batch_id}
                        className="hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors"
                      >
                        <td className="py-4 px-6 text-foreground font-medium whitespace-nowrap">
                          {item.date || '—'}
                        </td>
                        <td className="py-4 px-6 text-muted-foreground">
                          {item.label || 'Data received'}
                        </td>
                        <td className="py-4 px-6 text-right whitespace-nowrap">
                          {renderStatusBadge(item.status)}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            <Pagination
              currentPage={page}
              totalItems={total}
              pageSize={pageSize}
              onPageChange={setPage}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default SubmissionHistory;
