import { ChevronDown, SlidersHorizontal, UserRound } from "lucide-react";
import { useState } from "react";
import type { AcademicLevel, LearnerProfile, SkillLevel } from "@/lib/api";
import { cn } from "@/lib/utils";

const LEVELS: { value: AcademicLevel | ""; label: string }[] = [
  { value: "", label: "Skip for now" },
  { value: "school", label: "School" },
  { value: "first_year", label: "First Year" },
  { value: "second_year", label: "Second Year" },
  { value: "third_year", label: "Third Year" },
  { value: "fourth_year", label: "Fourth Year" },
  { value: "graduate", label: "Graduate" },
  { value: "professional", label: "Professional" },
];

const SKILLS: { value: SkillLevel; label: string }[] = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
];

const INTERESTS = [
  "Practical projects",
  "Open source",
  "Theory",
  "Interview preparation",
  "Research",
  "Video learning",
];

function Chip({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full border-2 border-border px-4 py-2 text-sm font-bold transition-all duration-200",
        active
          ? "bg-violet text-background shadow-none translate-y-0.5"
          : "bg-background text-foreground shadow-brutal-sm hover:-translate-y-0.5",
      )}
    >
      {children}
    </button>
  );
}

export function LearnerProfilePanel({
  profile,
  onChange,
}: {
  profile: LearnerProfile;
  onChange: (p: LearnerProfile) => void;
}) {
  const toggleInterest = (interest: string) => {
    const current = profile.interests ?? [];
    onChange({
      ...profile,
      interests: current.includes(interest)
        ? current.filter((i) => i !== interest)
        : [...current, interest].slice(0, 20),
    });
  };

  return (
    <section className="card-surface p-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Your context</h2>
          <p className="text-xs text-muted-foreground mt-1">Optional — helps tailor your picks.</p>
        </div>
        <SlidersHorizontal className="size-5 text-violet" />
      </div>

      <div className="mt-6 space-y-6">
        <div>
          <label className="mb-3 block text-xs font-bold tracking-[0.14em] text-foreground uppercase">
            Academic level
          </label>
          <div className="relative">
            <select
              className="w-full appearance-none rounded-2xl border-2 border-border bg-background px-4 py-3 text-sm font-bold text-foreground focus:outline-none focus:ring-2 focus:ring-violet"
              value={profile.academic_level || ""}
              onChange={(e) =>
                onChange({
                  ...profile,
                  academic_level: (e.target.value as AcademicLevel) || null,
                })
              }
            >
              {LEVELS.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-foreground" />
          </div>
        </div>

        <div>
          <label className="mb-3 block text-xs font-bold tracking-[0.14em] text-foreground uppercase">
            Skill level
          </label>
          <div className="flex flex-wrap gap-2">
            {SKILLS.map((s) => (
              <Chip
                key={s.value}
                active={profile.skill_level === s.value}
                onClick={() =>
                  onChange({
                    ...profile,
                    skill_level: profile.skill_level === s.value ? null : s.value,
                  })
                }
              >
                {s.label}
              </Chip>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-3 block text-xs font-bold tracking-[0.14em] text-foreground uppercase">
            Interests
          </label>
          <div className="flex flex-wrap gap-2">
            {INTERESTS.map((i) => (
              <Chip
                key={i}
                active={(profile.interests ?? []).includes(i)}
                onClick={() => toggleInterest(i)}
              >
                {i}
              </Chip>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
