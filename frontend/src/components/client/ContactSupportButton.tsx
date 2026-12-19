import React, { useEffect, useState } from 'react';
import {
  MessageSquarePlus,
  X,
  Send,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import { supportService } from '@/services/supportService';

interface ContactSupportButtonProps {
  className?: string;
  variant?: 'button' | 'navbar';
}

export const ContactSupportButton: React.FC<ContactSupportButtonProps> = ({
  className = '',
  variant = 'button',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ show: boolean; text: string }>({
    show: false,
    text: '',
  });

  const handleOpen = () => {
    setMessage('');
    setError(null);
    setIsOpen(true);
  };

  const handleClose = () => {
    if (!sending) {
      setIsOpen(false);
      setMessage('');
      setError(null);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !sending) {
        setIsOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, sending]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      setError('Please provide a message before sending.');
      return;
    }

    setSending(true);
    setError(null);

    try {
      await supportService.sendMessage(message.trim());
      setIsOpen(false);
      setMessage('');
      setToast({
        show: true,
        text: 'Your update request has been routed to your assigned operations team.',
      });
      setTimeout(() => {
        setToast({ show: false, text: '' });
      }, 5000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to dispatch message. Please try again.';
      setError(msg);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {variant === 'navbar' ? (
        <button
          type="button"
          onClick={handleOpen}
          className={`h-8 inline-flex items-center gap-1.5 px-2.5 text-xs font-medium rounded-md border border-border bg-card text-foreground hover:bg-secondary transition-colors ${className}`}
          title="Message your assigned support specialist"
        >
          <MessageSquarePlus className="w-3.5 h-3.5 text-accent" />
          <span className="hidden sm:inline">Support</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleOpen}
          className={`h-9 inline-flex items-center gap-2 px-3.5 text-xs font-medium rounded-md bg-accent text-accent-foreground hover:bg-accent/90 transition-colors ${className}`}
        >
          <MessageSquarePlus className="w-3.5 h-3.5" />
          <span>Contact / Request Update</span>
        </button>
      )}

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-[1px]">
          <div
            className="w-full max-w-lg bg-popover text-popover-foreground rounded-lg border border-border shadow-xl overflow-hidden"
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-support-title"
          >
            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 rounded-md bg-accent/10 text-accent">
                  <HelpCircle className="w-4 h-4" />
                </div>
                <div>
                  <h3 id="contact-support-title" className="text-sm font-semibold text-foreground">
                    Contact Assigned Support
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Direct inquiry routed to your organization's Helios specialist.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClose}
                disabled={sending}
                aria-label="Close dialog"
                className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              {error && (
                <div className="p-3 rounded-md bg-destructive/10 border border-destructive/30 flex items-center gap-2 text-destructive text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="contact-support-message"
                  className="block text-xs font-medium text-foreground mb-1.5"
                >
                  Message / Update Inquiry
                </label>
                <textarea
                  id="contact-support-message"
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe your inquiry, request pipeline status verification, or ask a question regarding your recent data submissions..."
                  disabled={sending}
                  className="w-full p-3 text-xs rounded-md border border-border bg-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/20 focus:border-accent resize-none"
                  autoFocus
                />
                <p className="text-[11px] text-muted-foreground mt-1.5">
                  Your inquiry is routed to your assigned team member without exposing internal pipeline logs.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleClose}
                  disabled={sending}
                  className="h-8 px-3 text-xs font-medium rounded-md border border-border bg-card text-foreground hover:bg-secondary transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sending || !message.trim()}
                  className="h-8 inline-flex items-center gap-1.5 px-3.5 text-xs font-medium rounded-md bg-accent text-accent-foreground hover:bg-accent/90 disabled:opacity-50 transition-colors"
                >
                  <Send className={`w-3.5 h-3.5 ${sending ? 'animate-pulse' : ''}`} />
                  <span>{sending ? 'Sending...' : 'Send Message'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast.show && (
        <div className="fixed bottom-4 right-4 z-50 max-w-sm p-3.5 rounded-lg bg-popover text-popover-foreground border border-border shadow-lg flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
          <div className="flex-1 text-xs">
            <div className="font-semibold text-foreground">Message Sent</div>
            <div className="text-muted-foreground mt-0.5">{toast.text}</div>
          </div>
          <button
            type="button"
            onClick={() => setToast({ show: false, text: '' })}
            aria-label="Dismiss notification"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </>
  );
};

export default ContactSupportButton;
