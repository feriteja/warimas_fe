import { AlertCircle, RefreshCw } from "lucide-react";

const ErrorState = ({ message }: { message: string }) => (
  <div className="col-span-full mt-6 rounded-3xl border border-brand-coral/25 bg-brand-coral-soft/60 p-8 text-center">
    <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-coral/15 text-brand-coral">
      <AlertCircle className="h-6 w-6" aria-hidden="true" />
    </div>
    <p className="mb-5 text-sm font-semibold text-foreground">{message}</p>
    <button
      type="button"
      onClick={() => window.location.reload()}
      className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <RefreshCw className="h-4 w-4" aria-hidden="true" />
      <span>Coba Lagi</span>
    </button>
  </div>
);

export default ErrorState;
