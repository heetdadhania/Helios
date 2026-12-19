import React from 'react';
import {
  Bell,
  CheckCircle2,
  AlertTriangle,
  Info,
  Clock,
  Loader2,
  RefreshCw,
  CheckCheck,
} from 'lucide-react';
import { notificationService } from '@/services/notificationService';
import { Notification } from '@/types/notification';
import { formatDateTimeIN } from '@/utils/currency';
import { usePaginatedData } from '@/hooks/usePaginatedData';
import { Pagination } from '@/components/ui/Pagination';

export const ClientNotifications: React.FC = () => {
  const {
    data: notifications,
    total,
    page: currentPage,
    pageSize,
    isLoading: loading,
    error,
    setPage: setCurrentPage,
    refetch: fetchNotifications,
    setData: setNotifications,
  } = usePaginatedData<Notification>({
    fetchFn: (params) => notificationService.getNotifications({ page: params.page, pageSize: params.pageSize }),
    pageSize: 20,
  });

  const handleMarkAsRead = async (id: number) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.notification_id === id ? { ...n, is_read: true } : n))
      );
    } catch (err) {
      console.error('Failed to mark notification as read:', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead(notifications);
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    } catch (err) {
      console.error('Failed to mark all notifications as read:', err);
    }
  };

  const renderIcon = (type: string) => {
    const t = type.toLowerCase();
    if (t.includes('fail') || t.includes('restart') || t.includes('error')) {
      return <AlertTriangle className="w-4 h-4 text-destructive" />;
    }
    if (t.includes('success') || t.includes('ready')) {
      return <CheckCircle2 className="w-4 h-4 text-success" />;
    }
    if (t.includes('confirm') || t.includes('pending')) {
      return <Clock className="w-4 h-4 text-warning" />;
    }
    return <Info className="w-4 h-4 text-accent" />;
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="pb-4 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-md bg-accent/10 text-accent">
            <Bell className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              Notifications &amp; Pipeline Alerts
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              System alerts, batch processing statuses, and operational notifications.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={handleMarkAllAsRead}
              className="h-8 inline-flex items-center gap-1.5 px-3 text-xs font-medium rounded-md bg-secondary hover:bg-secondary/80 text-foreground border border-border transition-colors"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Mark all as read</span>
            </button>
          )}
          <button
            type="button"
            onClick={fetchNotifications}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-border text-foreground hover:bg-black/5 dark:hover:bg-white/5 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Error state */}
      {!loading && error && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={fetchNotifications}
            className="px-2.5 py-1 text-xs font-semibold rounded bg-rose-600 text-white hover:bg-rose-700 transition"
          >
            Retry
          </button>
        </div>
      )}

      {/* Notifications List */}
      <div className="p-6 rounded-xl bg-card border border-border shadow-xs">
        {loading && (
          <div className="p-8 text-center text-muted-foreground">
            <Loader2 className="w-6 h-6 animate-spin mx-auto text-chart-1 mb-2" />
            <p className="text-xs">Loading notifications...</p>
          </div>
        )}

        {!loading && !error && notifications.length === 0 && (
          <div className="p-8 text-center border border-dashed border-border rounded-xl">
            <Bell className="w-8 h-8 mx-auto text-gray-400 mb-2" />
            <p className="text-xs font-semibold text-foreground">
              No notifications yet.
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              You will receive alerts here when batches complete, need confirmation, or encounter errors.
            </p>
          </div>
        )}

        {!loading && !error && notifications.length > 0 && (
          <div className="space-y-3">
            {notifications.map((n) => (
              <div
                key={n.notification_id}
                onClick={() => !n.is_read && handleMarkAsRead(n.notification_id)}
                className={`p-4 rounded-xl border transition cursor-pointer flex items-start gap-3 ${
                  n.is_read
                    ? 'border-border bg-transparent opacity-75'
                    : 'border-blue-200 dark:border-blue-800 bg-blue-50/40 dark:bg-blue-950/20'
                }`}
              >
                <div className="p-2 rounded-lg bg-black/5 dark:bg-white/5 shrink-0 mt-0.5">
                  {renderIcon(n.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-bold text-foreground capitalize">
                      {n.type.replace(/_/g, ' ')}
                    </span>
                    <span className="text-[11px] text-gray-400">
                      {n.created_at ? formatDateTimeIN(n.created_at) : ''}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {n.message}
                  </p>
                </div>
                {!n.is_read && (
                  <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0 mt-1.5" />
                )}
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && !error && total > 0 && (
          <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
            <Pagination
              currentPage={currentPage}
              totalItems={total}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
            />
          </div>
        )}
      </div>
    </div>
  );
};
