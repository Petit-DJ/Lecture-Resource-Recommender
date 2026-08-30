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
    <div className="flex flex-col sm:flex-row items-center gap-4 text-sm font-bold animate-rise py-4">
      <div className="hidden">
        <span className="text-xl font-semibold">
          {stage < 2 ? "Understanding your lecture..." : "Finding resources..."}
        </span>
      </div>
      {ANALYSIS_STAGES.map((label, i) => {
        const done = i <= stage;
        const active = i === stage;
        return (
          <div key={label} className="flex items-center gap-4">
             <div
                className={cn(
                  "flex items-center gap-2 border-2 rounded-full px-4 py-2 shadow-brutal-sm transition-all duration-500",
                  done ? "border-border bg-background text-foreground" : "border-muted-foreground bg-muted text-muted-foreground",
                  active && "border-border bg-lime"
                )}
             >
                {active && <Loader2 className="size-4 animate-spin" />}
                {label}
             </div>
             {i < ANALYSIS_STAGES.length - 1 && (
               <div className="hidden sm:block text-violet">
                 &rarr;
               </div>
             )}
          </div>
        );
      })}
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
