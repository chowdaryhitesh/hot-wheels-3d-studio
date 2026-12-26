import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class StudioErrorBoundary extends React.Component<
  { children: React.ReactNode; onReset?: () => void },
  State
> {
  constructor(props: { children: React.ReactNode; onReset?: () => void }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'Unable to initialize the 3D WebGL viewer.',
    };
  }

  handleRetry = () => {
    this.setState({ hasError: false, message: '' });
    this.props.onReset?.();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="flex h-full min-h-[320px] w-full flex-col items-center justify-center gap-4 rounded-xl border border-red-500/30 bg-[#0f1016] p-8 text-center"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-500/15 text-red-400">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div className="max-w-md space-y-1.5">
            <h3 className="font-display text-xl font-bold tracking-wide text-white">
              3D Viewer Unavailable
            </h3>
            <p className="text-sm text-zinc-400">{this.state.message}</p>
            <p className="text-xs text-zinc-500">
              Hardware acceleration or WebGL 2 is required for real-time 3D rendering.
            </p>
          </div>
          <button
            type="button"
            onClick={this.handleRetry}
            className="inline-flex items-center gap-2 rounded-lg bg-[#e6192e] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#ff2a3c]"
          >
            <RotateCcw className="h-4 w-4" />
            Retry Viewer
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
