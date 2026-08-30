import {
  ArrowUpRight,
  BookOpen,
  FileText,
  GraduationCap,
  Github,
  Hammer,
  Newspaper,
  NotebookPen,
  PlayCircle,
  Sparkles,
} from "lucide-react";
import type { Difficulty, RecommendationItem, ResourceType } from "@/lib/api";
import { cn } from "@/lib/utils";

const TYPE_META: Record<
  ResourceType,
  { label: string; icon: typeof BookOpen; className: string }
> = {
  book: { label: "Book", icon: BookOpen, className: "bg-primary/10 text-primary" },
  course: {
    label: "Course",
    icon: GraduationCap,
    className: "bg-violet/12 text-violet",
  },
  video: { label: "Video", icon: PlayCircle, className: "bg-coral/15 text-coral" },
  notes: { label: "Notes", icon: NotebookPen, className: "bg-cyan/18 text-cyan" },
  paper: { label: "Paper", icon: FileText, className: "bg-muted text-muted-foreground" },
  project: { label: "Project", icon: Hammer, className: "bg-lime/25 text-foreground" },
  repository: { label: "Repository", icon: Github, className: "bg-foreground/8 text-foreground" },
  article: { label: "Article", icon: Newspaper, className: "bg-accent text-accent-foreground" },
};

const DIFFICULTY_META: Record<Difficulty, { label: string; className: string }> = {
  beginner: { label: "Beginner", className: "bg-lime/25 text-foreground" },
  intermediate: { label: "Intermediate", className: "bg-cyan/20 text-foreground" },
  advanced: { label: "Advanced", className: "bg-coral/18 text-foreground" },
};

function Flag({ label, tone }: { label: string; tone: string }) {
  return (
    <span
      className={cn(
        "rounded-full border px-2.5 py-1 text-[11px] font-medium tracking-wide",
        tone,
      )}
    >
      {label}
    </span>
  );
}

export function ResourceCard({ item, index = 0 }: { item: RecommendationItem; index?: number }) {
  const type = TYPE_META[item.type] ?? TYPE_META.article;
  const difficulty = DIFFICULTY_META[item.difficulty] ?? DIFFICULTY_META.beginner;
  const Icon = type.icon;

  return (
    <article
      className="card-surface animate-rise flex h-full flex-col gap-4 p-6 hover:-translate-y-1 hover:border-primary/35 hover:shadow-lift"
      style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
            type.className,
          )}
        >
          <Icon className="size-3.5" aria-hidden />
          {type.label}
        </span>
        <span
          className={cn("rounded-full px-2.5 py-1 text-[11px] font-semibold", difficulty.className)}
        >
          {difficulty.label}
        </span>
      </div>

      <div className="space-y-2">
        <h3 className="text-lg leading-snug font-semibold">{item.title}</h3>
        <p className="text-sm leading-relaxed text-muted-foreground">{item.description}</p>
      </div>

      <div className="rounded-2xl border border-primary/15 bg-primary/5 p-3.5">
        <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] text-primary uppercase">
          <Sparkles className="size-3.5" aria-hidden /> Why this
        </p>
        <p className="mt-1.5 text-sm leading-relaxed text-foreground/85">{item.why_recommended}</p>
      </div>

      {item.topics.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {item.topics.slice(0, 5).map((topic) => (
            <span
              key={topic}
              className="rounded-full bg-secondary px-2.5 py-1 text-[11px] text-secondary-foreground"
            >
              {topic}
            </span>
          ))}
        </div>
      )}

      {(item.is_practical || item.is_open_source || item.is_contribution_friendly) && (
        <div className="flex flex-wrap gap-1.5">
          {item.is_practical && (
            <Flag label="Hands-on" tone="border-lime/50 bg-lime/15 text-foreground" />
          )}
          {item.is_open_source && (
            <Flag label="Open source" tone="border-cyan/50 bg-cyan/12 text-foreground" />
          )}
          {item.is_contribution_friendly && (
            <Flag
              label="Good first contribution"
              tone="border-violet/40 bg-violet/10 text-foreground"
            />
          )}
        </div>
      )}

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-4">
        <span className="truncate text-xs text-muted-foreground">
          {item.source} · match {Math.round(item.score * 100)}%
        </span>
        <a
          href={item.url}
          target="_blank"
          rel="noreferrer noopener"
          className="group inline-flex shrink-0 items-center gap-1.5 rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background transition-colors hover:bg-primary"
        >
          Open Resource
          <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </a>
      </div>
    </article>
  );
}
