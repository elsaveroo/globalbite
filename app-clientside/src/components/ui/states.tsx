import { CloudOff, Compass, Loader2 } from "lucide-react";

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex items-center gap-2 text-muted" role="status">
      <Loader2 className="h-4 w-4 animate-spin" />
      <span className="text-sm">{label ?? "Loading…"}</span>
    </div>
  );
}

export function FoodCardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <div className="skeleton aspect-[4/3] rounded-none" />
      <div className="space-y-2.5 p-4">
        <div className="skeleton h-5 w-3/4" />
        <div className="skeleton h-4 w-1/2" />
        <div className="flex gap-1.5 pt-1">
          <div className="skeleton h-6 w-16 rounded-full" />
          <div className="skeleton h-6 w-16 rounded-full" />
        </div>
      </div>
    </div>
  );
}

export function FoodGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Loading dishes">
      {Array.from({ length: count }).map((_, i) => <FoodCardSkeleton key={i} />)}
    </div>
  );
}

export function EmptyState({ title, message, action }: { title: string; message: string; action?: React.ReactNode }) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-full bg-basil-soft text-basil">
        <Compass className="h-6 w-6" />
      </span>
      <h3 className="mt-4 font-display text-xl font-semibold">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-muted">{message}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center" role="alert">
      <span className="grid h-12 w-12 place-items-center rounded-full bg-saffron-soft text-saffron-deep">
        <CloudOff className="h-6 w-6" />
      </span>
      <h3 className="mt-4 font-display text-xl font-semibold">Something went wrong</h3>
      <p className="mt-1.5 max-w-sm text-sm text-muted">{message ?? "We couldn't load this right now."}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-primary mt-5">Try again</button>
      )}
    </div>
  );
}
