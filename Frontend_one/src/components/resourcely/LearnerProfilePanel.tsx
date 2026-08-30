import { ChevronDown, UserRound } from "lucide-react";
import { useState } from "react";
import type { AcademicLevel, LearnerProfile, SkillLevel } from "@/lib/api";
import { cn } from "@/lib/utils";

const LEVELS: { value: AcademicLevel; label: string }[] = [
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
        "rounded-full border px-3.5 py-1.5 text-sm transition-all duration-200 hover:-translate-y-0.5",
        active
          ? "border-primary bg-primary/10 font-medium text-primary"
          : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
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
  const [open, setOpen] = useState(false);
  const count =
    (profile.academic_level ? 1 : 0) +
    (profile.skill_level ? 1 : 0) +
    (profile.interests?.length ?? 0);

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
    <section className="card-surface overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-secondary/50"
      >
        <span className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-xl bg-accent text-accent-foreground">
            <UserRound className="size-4" />
          </span>
          <span>
            <span className="block text-sm font-semibold">Learner profile</span>
            <span className="block text-xs text-muted-foreground">
              Optional — helps tune recommendations
            </span>
          </span>
        </span>
        <span className="flex items-center gap-2 text-xs text-muted-foreground">
          {count > 0 && (
            <span className="rounded-full bg-primary/10 px-2 py-0.5 font-medium text-primary">
              {count} set
            </span>
          )}
          <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} />
        </span>
      </button>

      {open && (
        <div className="space-y-5 border-t border-border px-5 py-5">
          <div>
            <p className="mb-2.5 text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">
              Academic level
            </p>
            <div className="flex flex-wrap gap-2">
              {LEVELS.map((l) => (
                <Chip
                  key={l.value}
                  active={profile.academic_level === l.value}
                  onClick={() =>
                    onChange({
                      ...profile,
                      academic_level: profile.academic_level === l.value ? null : l.value,
                    })
                  }
                >
                  {l.label}
                </Chip>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2.5 text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">
              Skill level
            </p>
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
            <p className="mb-2.5 text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">
              Interests
            </p>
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
      )}
    </section>
  );
}
