import React, { useState } from 'react';
import {
  MessageSquare,
  Send,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { supportService } from '@/services/supportService';
import { SupportMessage } from '@/types/support';
import { formatDateTimeIN } from '@/utils/currency';
import { usePaginatedData } from '@/hooks/usePaginatedData';
import { Pagination } from '@/components/ui/Pagination';

export const ClientSupport: React.FC = () => {
  const [newMessage, setNewMessage] = useState<string>('');
  const [sending, setSending] = useState<boolean>(false);
  const [sendSuccess, setSendSuccess] = useState<boolean>(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const {
    data: messages,
    total,
    page: currentPage,
    pageSize,
    isLoading: loading,
    error,
    setPage: setCurrentPage,
    refetch: fetchMessages,
  } = usePaginatedData<SupportMessage>({
    fetchFn: (params) => supportService.getMessages(undefined, params.page, params.pageSize),
    pageSize: 20,
  });

  const displayError = actionError || error;

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    setSending(true);
    setActionError(null);
    try {
      await supportService.sendMessage(newMessage.trim());
      setNewMessage('');
      setSendSuccess(true);
      setTimeout(() => setSendSuccess(false), 5000);
      fetchMessages();
    } catch (err: any) {
      setActionError(err?.message || 'Failed to dispatch message to operations team.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="pb-4 border-b border-border flex items-center gap-3">
        <div className="p-2 rounded-md bg-accent/10 text-accent">
          <MessageSquare className="w-4 h-4" />
        </div>
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">
            Organization Support &amp; Inquiries
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Direct communication channel with your assigned operations specialists.
          </p>
        </div>
      </div>

      {/* New Inquiry Form */}
      <div className="p-5 rounded-lg bg-card border border-border">
        <h3 className="text-sm font-semibold text-foreground mb-3">
          Submit a New Request or Inquiry
        </h3>

        {sendSuccess && (
          <div className="mb-4 p-3 rounded-md bg-success/10 border border-success/20 text-success text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Your request has been routed to your assigned team member.</span>
          </div>
        )}

        {/* Error Alert */}
        {displayError && (
          <div className="mb-4 p-3 rounded-md bg-destructive/10 border border-destructive/30 text-destructive text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{displayError}</span>
            </div>
            <button
              type="button"
              onClick={() => setActionError(null)}
              className="text-xs font-semibold hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}

        <form onSubmit={handleSendMessage} className="space-y-3">
          <textarea
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type your message, question, or data re-upload request here..."
            rows={3}
            className="w-full p-3 rounded-xl border border-border bg-background text-foreground text-xs focus:outline-hidden focus:ring-2 focus:ring-ring/20 resize-none"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={sending || !newMessage.trim()}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg bg-accent text-accent-foreground hover:opacity-90 transition shadow-sm disabled:opacity-50"
            >
              {sending ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
              <span>Send to Support</span>
            </button>
          </div>
        </form>
      </div>

      {/* Inquiry History */}
      <div className="p-6 rounded-xl bg-card border border-border shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold text-foreground">
            Past Inquiries ({total})
          </h2>
          <button
            type="button"
            onClick={fetchMessages}
            disabled={loading}
            className="text-xs text-chart-1 hover:underline flex items-center gap-1"
          >
            <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {loading && (
          <div className="p-8 text-center text-muted-foreground">
            <Loader2 className="w-6 h-6 animate-spin mx-auto text-chart-1 mb-2" />
            <p className="text-xs">Loading message history...</p>
          </div>
        )}

        {!loading && messages.length === 0 && (
          <div className="p-8 text-center border border-dashed border-border rounded-xl">
            <MessageSquare className="w-8 h-8 mx-auto text-gray-400 mb-2" />
            <p className="text-xs font-semibold text-foreground">
              No support inquiries submitted yet.
            </p>
          </div>
        )}

        {!loading && messages.length > 0 && (
          <div className="space-y-3">
            {messages.map((m) => (
              <div
                key={m.message_id}
                className="p-3.5 rounded-xl border border-border bg-black/[0.02] dark:bg-white/[0.02]"
              >
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-semibold text-foreground">
                    {m.from_user_name || 'Organization Owner'}
                  </span>
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        m.status === 'open'
                          ? 'bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400'
                          : 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      {m.status}
                    </span>
                    <span className="text-[11px] text-gray-400">
                      {m.created_at ? formatDateTimeIN(m.created_at) : ''}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground whitespace-pre-wrap">
                  {m.message}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && total > 0 && (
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
