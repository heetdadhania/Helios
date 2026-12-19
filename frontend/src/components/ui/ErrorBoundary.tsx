import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
  title?: string;
  sectionName?: string;
  compact?: boolean;
  fallback?: ReactNode | ((error: Error, retry: () => void) => ReactNode);
  onRetry?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    const section = this.props.sectionName || this.props.title || 'Component';
    console.error(`[ErrorBoundary] Caught error in ${section}:`, error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onRetry) {
      this.props.onRetry();
    }
  };

  render(): ReactNode {
    if (this.state.hasError) {
      if (typeof this.props.fallback === 'function') {
        return this.props.fallback(this.state.error || new Error('Unknown error'), this.handleRetry);
      }
      if (this.props.fallback) {
        return this.props.fallback;
      }

      const { compact, title, sectionName } = this.props;
      const displayTitle = title || (sectionName ? `Error in ${sectionName}` : 'Something went wrong');
      const errorMessage =
        this.state.error?.message || 'An unexpected rendering error occurred. Please try again.';

      if (compact) {
        return (
          <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/30 text-center space-y-2 h-full flex flex-col items-center justify-center min-h-[140px]">
            <div className="w-8 h-8 rounded-full bg-destructive/15 text-destructive flex items-center justify-center shrink-0">
              <AlertCircle className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-semibold text-foreground">{displayTitle}</h4>
              <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2 max-w-xs">
                {errorMessage}
              </p>
            </div>
            <button
              type="button"
              onClick={this.handleRetry}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-accent text-accent-foreground text-xs font-medium hover:bg-accent/90 transition-colors"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Retry</span>
            </button>
          </div>
        );
      }

      return (
        <div className="p-6 rounded-lg bg-destructive/10 border border-destructive/30 text-center space-y-3 my-4 max-w-2xl mx-auto">
          <div className="w-10 h-10 mx-auto rounded-full bg-destructive/15 text-destructive flex items-center justify-center">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">{displayTitle}</h3>
            <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto">{errorMessage}</p>
          </div>
          <button
            type="button"
            onClick={this.handleRetry}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-accent text-accent-foreground text-xs font-medium hover:bg-accent/90 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
