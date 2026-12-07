import React from 'react';
import { AlertCircle } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  handleReload = () => {
    this.setState({ hasError: false });
    window.location.hash = '#/home';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] p-6">
          <div className="w-full max-w-md rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-6 w-6 shrink-0 text-[var(--status-error)]" />
              <div>
                <h1 className="text-lg font-semibold text-[var(--text-main)]">
                  একটি অনাকাঙ্ক্ষিত সমস্যা হয়েছে / Something went wrong
                </h1>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">
                  আপনার লোকাল ডেটা নিরাপদ আছে। নিচের বাটনে ক্লিক করে হোম স্ক্রিনে ফিরে যান।
                </p>
                <button
                  type="button"
                  onClick={this.handleReload}
                  className="mt-4 inline-flex min-h-[44px] items-center rounded-xl bg-[var(--brand-primary)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--brand-primary-hover)] cursor-pointer"
                >
                  হোম স্ক্রিনে ফিরুন / Return Home
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
