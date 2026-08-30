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
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b-2 border-border bg-background">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4">
          <button onClick={reset} className="group flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-full bg-violet text-background border-2 border-border font-bold">
              R
            </span>
            <span className="font-display text-xl font-bold tracking-tight text-foreground">
              Resourcely
            </span>
          </button>

          <nav className="flex items-center gap-2 text-sm font-semibold">
            <button
              onClick={() => {
                setMode("search");
                reset();
              }}
              className={cn(
                "rounded-full px-5 py-2 border-2 border-border transition-colors",
                view === "discover" && mode === "search"
                  ? "bg-lime text-foreground"
                  : "bg-background text-foreground hover:bg-muted",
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
                "rounded-full px-5 py-2 border-2 border-border transition-colors",
                mode === "notes"
                  ? "bg-lime text-foreground"
                  : "bg-background text-foreground hover:bg-muted",
              )}
            >
              Analyze Notes
            </button>
          </nav>
          
          <div className="flex items-center gap-2">
             <button className="flex items-center gap-2 rounded-full border-2 border-border px-4 py-2 text-sm font-semibold hover:bg-muted">
                Your context
                <span className="flex size-5 items-center justify-center rounded-full bg-cyan text-background border-2 border-border">
                  <Sparkles className="size-3 text-foreground" />
                </span>
             </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 pt-10 pb-24">
        {view === "discover" ? (
          <div className="space-y-10">
            <section className="animate-rise">
              <span className="inline-flex items-center gap-2 rounded-full border-2 border-border bg-coral px-4 py-1.5 text-xs font-bold text-background uppercase tracking-wide shadow-brutal-sm">
                <Sparkles className="size-3.5" /> Learn beyond the lecture
              </span>
              <h1 className="mt-5 text-5xl leading-[1.05] font-bold sm:text-7xl">
                Learn beyond the lecture.
              </h1>
              <p className="mt-5 max-w-xl text-lg font-medium text-muted-foreground">
                Find the right resources for what you're studying — or let Resourcely
                understand your lecture notes for you.
              </p>
            </section>

            <div className="grid gap-8 lg:grid-cols-2">
              <section className="card-surface animate-rise p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <h2 className="flex items-center gap-3 text-2xl font-bold">
                    <span className="flex size-10 items-center justify-center rounded-full bg-violet border-2 border-border">
                      <Search className="size-5 text-background" />
                    </span>
                    Search a topic
                  </h2>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Jump straight to recommendations.
                  </p>
                  
                  <div className="mt-8">
                    <label className="text-sm font-bold">What are you learning?</label>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        runSearch(query);
                      }}
                      className="mt-2 flex flex-col gap-3 sm:flex-row"
                    >
                      <input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        maxLength={200}
                        aria-label="Topic to search"
                        placeholder="Machine Learning"
                        className="input-brutal w-full py-3.5 px-4 text-base placeholder:text-muted-foreground/60"
                      />
                      <button
                        type="submit"
                        className="btn-brutal bg-coral px-8 py-3.5 text-background flex items-center justify-center gap-2"
                      >
                        <Search className="size-4" /> Search
                      </button>
                    </form>
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap gap-2">
                  <button onClick={() => {setQuery("Operating Systems"); runSearch("Operating Systems");}} className="rounded-full border-2 border-border bg-lime px-4 py-2 text-sm font-bold text-foreground shadow-brutal-sm hover:translate-y-0.5 hover:shadow-none transition-all">Operating Systems</button>
                  <button onClick={() => {setQuery("Machine Learning"); runSearch("Machine Learning");}} className="rounded-full border-2 border-border bg-cyan px-4 py-2 text-sm font-bold text-foreground shadow-brutal-sm hover:translate-y-0.5 hover:shadow-none transition-all">Machine Learning</button>
                  <button onClick={() => {setQuery("Database Systems"); runSearch("Database Systems");}} className="rounded-full border-2 border-border bg-secondary px-4 py-2 text-sm font-bold text-foreground shadow-brutal-sm hover:translate-y-0.5 hover:shadow-none transition-all">Database Systems</button>
                </div>
              </section>

              <section
                ref={notesSectionRef}
                className="card-surface-dark animate-rise p-6 sm:p-8 flex flex-col h-full"
              >
                <h2 className="flex items-center gap-3 text-2xl font-bold">
                  <span className="flex size-10 items-center justify-center rounded-full bg-lime border-2 border-border text-foreground">
                    <WandSparkles className="size-5" />
                  </span>
                  Paste your lecture notes
                </h2>
                <p className="mt-2 text-sm text-foreground/80">
                  We'll identify topics and find resources for each.
                </p>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={6}
                  maxLength={500000}
                  aria-label="Lecture notes"
                  placeholder="Paste your notes here..."
                  className="mt-6 w-full flex-1 resize-none rounded-2xl border-2 border-border bg-[#171124] text-white p-4 text-sm leading-relaxed outline-none focus-visible:ring-2 focus-visible:ring-lime"
                />
                <button
                  onClick={runAnalyze}
                  className="btn-brutal mt-6 w-full bg-lime py-4 text-foreground flex justify-center items-center gap-2 text-lg"
                >
                  <WandSparkles className="size-5" /> Analyze Lecture &rarr;
                </button>
              </section>
            </div>
            {/* ... keeping ProfilePanel for now to avoid breaking ... */}
            <div className="hidden">
              <LearnerProfilePanel profile={profile} onChange={setProfile} />
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            <button
              onClick={reset}
              className="inline-flex items-center gap-2 text-sm font-bold text-foreground transition-colors hover:opacity-70"
            >
              <ArrowLeft className="size-4" /> Back to discovery
            </button>

            <header className="animate-rise">
              <p className="text-xs font-bold tracking-[0.18em] text-muted-foreground uppercase">
                Resources for
              </p>
              <h1 className="mt-2 text-4xl font-bold sm:text-5xl">{heading}</h1>
            </header>
            
            <div className="grid gap-8 lg:grid-cols-[1fr_350px] items-start">
              <div className="space-y-8">
                <section className="card-surface animate-rise p-6">
                  {loading && stage >= 0 ? (
                    <AnalysisProgress stage={stage} />
                  ) : (
                    <AnalysisProgress stage={2} />
                  )}
                  
                  {topics.length > 0 && (
                    <div className="mt-8 space-y-3">
                      <h2 className="text-sm font-bold">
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
                            className="rounded-full border-2 border-border bg-violet text-background px-4 py-2 text-sm font-bold shadow-brutal-sm transition-all hover:-translate-y-0.5"
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </section>
                
                {error && <ErrorState message={error} onRetry={reset} />}

                {loading && stage < 0 && <ResourceSkeletonGrid />}

                {!loading && items && items.length > 0 && (
                  <section className="space-y-4">
                    <h2 className="text-2xl font-bold">Recommended resources</h2>
                    {message && <p className="text-sm font-medium text-muted-foreground">{message}</p>}
                    <div className="grid gap-5 sm:grid-cols-2">
                      {items.map((item, i) => (
                        <ResourceCard key={item.id} item={item} index={i} />
                      ))}
                    </div>
                  </section>
                )}

                {!loading && items && items.length === 0 && !error && <EmptyState onReset={reset} />}
              </div>
              
              <div className="sticky top-24">
                <LearnerProfilePanel profile={profile} onChange={setProfile} />
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
