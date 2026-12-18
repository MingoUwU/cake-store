import React from 'react';

interface State {
  hasError: boolean;
}

export class WebGLErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback?: React.ReactNode },
  State
> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <div className="flex h-full w-full items-center justify-center p-8 text-center">
            <img
              src="/images/hero-cake-cutout.png"
              alt="Bánh kem nghệ thuật Tiệm Bánh CACAO"
              className="max-h-[82%] w-auto object-contain drop-shadow-[0_24px_50px_rgba(0,0,0,0.75)]"
            />
          </div>
        )
      );
    }
    return this.props.children;
  }
}
