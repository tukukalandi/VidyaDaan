import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    let message = 'Something unexpected happened. Please try reloading the page.';
    try {
      const parsed = JSON.parse(error.message);
      if (parsed?.error) {
        message = parsed.error.includes('permission') || parsed.error.includes('Missing or insufficient')
          ? 'You do not have permission to perform this action or view this data.'
          : parsed.error;
      }
    } catch {
      if (error.message) {
        message = error.message;
      }
    }
    return { hasError: true, errorMessage: message };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Unhandled application error:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.href = '/';
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg max-w-md w-full p-8 border-t-4 border-postal-red text-center">
            <div className="bg-red-50 dark:bg-red-900/30 p-3 rounded-full w-14 h-14 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-7 h-7 text-red-600 dark:text-red-400" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
              Unable to load page
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
              {this.state.errorMessage}
            </p>
            <button
              onClick={this.handleReset}
              className="inline-flex items-center gap-2 bg-postal-red hover:bg-postal-red-light text-white font-medium px-5 py-2.5 rounded-lg transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Return Home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
