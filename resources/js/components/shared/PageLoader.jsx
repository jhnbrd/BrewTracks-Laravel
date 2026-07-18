/** Full-page loader for React.lazy route chunks */
export const PageLoader = () => (
  <div className="min-h-screen bg-slate-950 flex items-center justify-center">
    <div
      className="w-9 h-9 rounded-full border-2 border-t-transparent animate-spin"
      style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }}
      role="status"
      aria-label="Loading"
    />
  </div>
);
