import { AlertTriangle, Check, Compass, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function ResourceSkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card-surface animate-pulse space-y-4 p-6">
          <div className="flex justify-between">
            <div className="h-6 w-24 rounded-full bg-muted" />
            <div className="h-6 w-20 rounded-full bg-muted" />
          </div>
          <div className="h-5 w-3/4 rounded bg-muted" />
          <div className="space-y-2">
            <div className="h-3 w-full rounded bg-muted" />
            <div className="h-3 w-5/6 rounded bg-muted" />
          </div>
          <div className="h-16 rounded-2xl bg-muted/70" />
          <div className="h-9 w-full rounded-full bg-muted" />
        </div>
      ))}
    </div>
  );
}

export const ANALYSIS_STAGES = ["Reading your notes", "Identifying topics", "Finding resources"];

export function AnalysisProgress({ stage }: { stage: number }) {
  return (
    <div className="card-surface animate-rise mx-auto max-w-xl space-y-5 p-8">
      <h2 className="text-xl font-semibold">
        {stage < 2 ? "Understanding your lecture..." : "Finding resources..."}
      </h2>
      <ol className="space-y-3">
        {ANALYSIS_STAGES.map((label, i) => {
          const done = i < stage;
          const active = i === stage;
          return (
            <li
              key={label}
              className={cn(
                "flex items-center gap-3 rounded-2xl border px-4 py-3 transition-all duration-500",
                done && "border-lime/50 bg-lime/10",
                active && "border-primary/40 bg-primary/5",
                !done && !active && "border-border opacity-55",
              )}
            >
              <span
                className={cn(
                  "flex size-7 items-center justify-center rounded-full",
                  done ? "bg-lime/40 text-foreground" : "bg-primary/10 text-primary",
                )}
              >
                {done ? (
                  <Check className="size-4" />
                ) : active ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <span className="text-xs font-semibold">{i + 1}</span>
                )}
              </span>
              <span className="text-sm font-medium">{label}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function EmptyState({ onReset }: { onReset: () => void }) {
  return (
    <div className="card-surface animate-rise mx-auto max-w-lg p-10 text-center">
      <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
        <Compass className="size-7" />
      </span>
      <h2 className="mt-5 text-2xl font-semibold">We couldn't find a good match yet.</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Try a broader topic or explore another subject.
      </p>
      <button
        onClick={onReset}
        className="mt-6 rounded-full bg-hero-gradient px-6 py-2.5 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.03]"
      >
        Back to discovery
      </button>
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="animate-rise flex flex-col gap-3 rounded-2xl border border-destructive/30 bg-destructive/8 p-4 text-left sm:flex-row sm:items-center sm:justify-between">
      <p className="flex items-start gap-2.5 text-sm text-foreground">
        <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" />
        <span>{message}</span>
      </p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="shrink-0 rounded-full border border-destructive/40 px-4 py-1.5 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
        >
          Try again
        </button>
      )}
    </div>
  );
}
