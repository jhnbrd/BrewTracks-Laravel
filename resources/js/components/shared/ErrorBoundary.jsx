// ─── ErrorBoundary ─────────────────────────────────────────────────────────
// Class component — catches render errors in any child tree.
// Wrap around <Outlet /> in DashboardLayout to prevent blank screens.

import { Component } from 'react';

export class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, info) {
        console.error('[ErrorBoundary]', error, info);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="flex flex-col items-center justify-center h-full min-h-[400px] gap-4 p-8 text-center">
                    <div className="text-error text-5xl select-none"><i className="fa-solid fa-triangle-exclamation" aria-hidden /></div>
                    <h2 className="text-xl font-bold text-base-content">Something went wrong</h2>
                    <p className="text-sm text-base-content/60 max-w-md">
                        {this.state.error?.message ?? 'An unexpected error occurred in this section.'}
                    </p>
                    <button
                        className="btn btn-primary btn-sm"
                        onClick={() => this.setState({ hasError: false, error: null })}
                    >
                        Try again
                    </button>
                </div>
            );
        }
        return this.props.children;
    }
}
