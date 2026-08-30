import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Search, Sparkles, WandSparkles, Wifi, WifiOff } from "lucide-react";
import {
  ApiError,
  checkHealth,
  extractTopics,
  getRecommendations,
  searchTopic,
  type LearnerProfile,
  type RecommendationItem,
} from "@/lib/api";
import { ResourceCard } from "@/components/resourcely/ResourceCard";
import { LearnerProfilePanel } from "@/components/resourcely/LearnerProfilePanel";
import {
  AnalysisProgress,
  EmptyState,
  ErrorState,
  ResourceSkeletonGrid,
} from "@/components/resourcely/states";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Resourcely — Learn beyond the lecture" },
      {
        name: "description",
        content:
          "Search a topic or paste your lecture notes and Resourcely finds the books, courses, videos, papers and repos that match what you're studying.",
      },
      { property: "og:title", content: "Resourcely — Learn beyond the lecture" },
      {
        property: "og:description",
        content:
          "Turn lecture notes into topics, and topics into the right learning resources for college students.",
      },
    ],
  }),
  component: Resourcely,
});

type View = "discover" | "results";
type Mode = "search" | "notes";

function Resourcely() {
  const [view, setView] = useState<View>("discover");
  const [mode, setMode] = useState<Mode>("search");
  const [query, setQuery] = useState("");
  const [notes, setNotes] = useState("");
  const [profile, setProfile] = useState<LearnerProfile>({ interests: [] });

  const [loading, setLoading] = useState(false);
  const [stage, setStage] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [heading, setHeading] = useState("");
  const [topics, setTopics] = useState<string[]>([]);
  const [items, setItems] = useState<RecommendationItem[] | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [online, setOnline] = useState<boolean | null>(null);

  const notesSectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    checkHealth().then(setOnline);
  }, []);

  const runSearch = useCallback(
    async (topic: string) => {
      const trimmed = topic.trim();
      if (!trimmed) {
        setError("Type a topic first — try “Operating Systems”.");
        return;
      }
      setError(null);
      setView("results");
      setLoading(true);
      setStage(-1);
      setItems(null);
      setHeading(trimmed);
      setTopics([]);
      try {
        const res = await searchTopic(trimmed, profile);
        setTopics(res.topics ?? []);
        setItems(res.recommendations ?? []);
        setMessage(res.message ?? null);
      } catch (e) {
        setItems(null);
        setError(
          e instanceof ApiError ? e.message : "Something went wrong while searching. Try again.",
        );
      } finally {
        setLoading(false);
      }
    },
    [profile],
  );

  const runAnalyze = useCallback(async () => {
    const text = notes.trim();
    if (!text) {
      setError("Paste some lecture notes first — even a few lines works.");
      return;
    }
    setError(null);
    setView("results");
    setLoading(true);
    setItems(null);
    setTopics([]);
    setHeading("your lecture notes");
    setStage(0);
    try {
      const extracted = await extractTopics(text);
      const found = extracted.topics ?? [];
      setStage(1);
      setTopics(found);
      if (found.length === 0) {
        setItems([]);
        setLoading(false);
        return;
      }
      setStage(2);
      const res = await getRecommendations(found, profile);
      setItems(res.recommendations ?? []);
      setMessage(res.message ?? null);
    } catch (e) {
      setItems(null);
      setError(
        e instanceof ApiError ? e.message : "We couldn't analyze those notes. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, [notes, profile]);

  const reset = () => {
    setView("discover");
    setError(null);
    setItems(null);
    setTopics([]);
    setMessage(null);
  };

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4">
          <button onClick={reset} className="group flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-xl bg-hero-gradient text-primary-foreground">
              <Sparkles className="size-4" />
            </span>
            <span className="font-display text-xl font-semibold tracking-tight">
              Resource<span className="text-gradient">ly</span>
            </span>
          </button>

          <nav className="flex items-center gap-1 text-sm">
            <button
              onClick={() => {
                setMode("search");
                reset();
              }}
              className={cn(
                "rounded-full px-3.5 py-1.5 transition-colors",
                view === "discover" && mode === "search"
                  ? "bg-secondary font-medium text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              Discover
            </button>
            <button
              onClick={() => {
                setMode("notes");
                reset();
                requestAnimationFrame(() =>
                  notesSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }),
                );
              }}
              className={cn(
                "rounded-full px-3.5 py-1.5 transition-colors",
                mode === "notes"
                  ? "bg-secondary font-medium text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              Analyze Notes
            </button>
            <span
              title={online === false ? "Backend unavailable" : "Backend reachable"}
              className={cn(
                "ml-1 hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs sm:inline-flex",
                online === false
                  ? "border-destructive/30 bg-destructive/8 text-destructive"
                  : "border-border text-muted-foreground",
              )}
            >
              {online === false ? <WifiOff className="size-3.5" /> : <Wifi className="size-3.5" />}
              {online === false ? "Offline" : "API"}
            </span>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 pt-10 pb-24">
        {view === "discover" ? (
          <div className="space-y-10">
            <section className="animate-rise mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground">
                <Sparkles className="size-3.5 text-primary" /> Resource discovery for students
              </span>
              <h1 className="mt-5 text-5xl leading-[1.02] font-semibold sm:text-6xl">
                Learn beyond <br className="hidden sm:block" />
                <span className="text-gradient">the lecture.</span>
              </h1>
              <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-muted-foreground">
                Find the right resources for what you're studying — or let Resourcely understand
                your lecture notes for you.
              </p>
            </section>

            <section className="card-surface animate-rise mx-auto max-w-3xl p-6 sm:p-8">
              <h2 className="text-2xl font-semibold">What are you learning?</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runSearch(query);
                }}
                className="mt-5 flex flex-col gap-3 sm:flex-row"
              >
                <div className="relative flex-1">
                  <Search className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    maxLength={200}
                    aria-label="Topic to search"
                    placeholder={'Try "Operating Systems", "Machine Learning", or "Database Systems"...'}
                    className="w-full rounded-2xl border border-input bg-background py-3.5 pr-4 pl-11 text-base outline-none transition-all placeholder:text-muted-foreground/80 focus:border-primary/50 focus:ring-4 focus:ring-primary/12"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-2xl bg-hero-gradient px-7 py-3.5 font-semibold text-primary-foreground transition-transform hover:scale-[1.02] active:scale-100"
                >
                  Search
                </button>
              </form>
              <div className="mt-4 flex flex-wrap gap-2">
                {["Operating Systems", "Machine Learning", "Database Systems", "Computer Networks"].map(
                  (t) => (
                    <button
                      key={t}
                      onClick={() => {
                        setQuery(t);
                        runSearch(t);
                      }}
                      className="rounded-full border border-border bg-secondary/60 px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
                    >
                      {t}
                    </button>
                  ),
                )}
              </div>
            </section>

            <section
              ref={notesSectionRef}
              className="card-surface animate-rise mx-auto max-w-3xl border-violet/25 bg-violet/4 p-6 sm:p-8"
            >
              <h2 className="flex items-center gap-2 text-2xl font-semibold">
                <WandSparkles className="size-5 text-violet" /> Paste your lecture notes
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                We'll identify the topics you're studying and find resources for each one.
              </p>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={7}
                maxLength={500000}
                aria-label="Lecture notes"
                placeholder="Paste today's lecture notes here…"
                className="mt-5 w-full resize-y rounded-2xl border border-input bg-background p-4 text-sm leading-relaxed outline-none transition-all focus:border-violet/50 focus:ring-4 focus:ring-violet/12"
              />
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-muted-foreground">
                  {notes.trim().length.toLocaleString()} characters
                </span>
                <button
                  onClick={runAnalyze}
                  className="rounded-2xl bg-foreground px-7 py-3 font-semibold text-background transition-colors hover:bg-violet"
                >
                  Analyze Lecture
                </button>
              </div>
            </section>

            <div className="mx-auto max-w-3xl space-y-4">
              {error && <ErrorState message={error} />}
              <LearnerProfilePanel profile={profile} onChange={setProfile} />
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            <button
              onClick={reset}
              className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="size-4" /> Back to discovery
            </button>

            <header className="animate-rise">
              <p className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                Resources for
              </p>
              <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">{heading}</h1>
            </header>

            {loading && stage >= 0 && <AnalysisProgress stage={stage} />}

            {topics.length > 0 && (
              <section className="animate-rise space-y-3">
                <h2 className="text-lg font-semibold">
                  {stage >= 0 ? "We found these topics" : "Related topics"}
                </h2>
                <div className="flex flex-wrap gap-2">
                  {topics.map((t) => (
                    <button
                      key={t}
                      onClick={() => {
                        setQuery(t);
                        runSearch(t);
                      }}
                      className="rounded-full border border-primary/25 bg-card px-4 py-2 text-sm font-medium shadow-soft transition-all hover:-translate-y-0.5 hover:border-primary/60"
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </section>
            )}

            {error && <ErrorState message={error} onRetry={reset} />}

            {loading && stage < 0 && <ResourceSkeletonGrid />}

            {!loading && items && items.length > 0 && (
              <section className="space-y-4">
                <h2 className="text-lg font-semibold">Recommended resources</h2>
                {message && <p className="text-sm text-muted-foreground">{message}</p>}
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {items.map((item, i) => (
                    <ResourceCard key={item.id} item={item} index={i} />
                  ))}
                </div>
              </section>
            )}

            {!loading && items && items.length === 0 && !error && <EmptyState onReset={reset} />}
          </div>
        )}
      </main>
    </div>
  );
}
