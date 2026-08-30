export const API_BASE_URL = (
  (import.meta as any).env?.VITE_API_BASE_URL ?? "http://localhost:8000"
).replace(/\/$/, "");

export type AcademicLevel =
  | "school"
  | "first_year"
  | "second_year"
  | "third_year"
  | "fourth_year"
  | "graduate"
  | "professional";

export type SkillLevel = "beginner" | "intermediate" | "advanced";
export type Difficulty = SkillLevel;
export type ResourceType =
  | "article"
  | "book"
  | "course"
  | "notes"
  | "paper"
  | "project"
  | "repository"
  | "video";

export interface LearnerProfile {
  academic_level?: AcademicLevel | null;
  skill_level?: SkillLevel | null;
  interests?: string[];
}

export interface RecommendationItem {
  id: string;
  title: string;
  description: string;
  url: string;
  type: ResourceType;
  difficulty: Difficulty;
  topics: string[];
  source: string;
  score: number;
  why_recommended: string;
  is_practical: boolean;
  is_open_source: boolean;
  is_contribution_friendly: boolean;
}

export interface RecommendationResponse {
  query?: string | null;
  topics: string[];
  recommendations: RecommendationItem[];
  message?: string | null;
}

export interface ExtractedTopicsResponse {
  topics: string[];
}

export class ApiError extends Error {}

async function post<T>(path: string, body: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new ApiError(
      `Couldn't reach the Resourcely API at ${API_BASE_URL}. Make sure your backend is running.`,
    );
  }

  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const data = (await res.json()) as any;
      if (Array.isArray(data?.detail)) {
        detail = data.detail.map((d: any) => d.msg).join(", ");
      } else if (typeof data?.detail === "string") {
        detail = data.detail;
      }
    } catch {
      /* keep default */
    }
    throw new ApiError(detail);
  }

  return (await res.json()) as T;
}

function cleanLearner(learner?: LearnerProfile | null): LearnerProfile | null {
  if (!learner) return null;
  const hasAny =
    learner.academic_level || learner.skill_level || (learner.interests?.length ?? 0) > 0;
  if (!hasAny) return null;
  return {
    academic_level: learner.academic_level ?? null,
    skill_level: learner.skill_level ?? null,
    interests: learner.interests ?? [],
  };
}

export function searchTopic(query: string, learner?: LearnerProfile | null) {
  return post<RecommendationResponse>("/api/topics/search", {
    query,
    learner: cleanLearner(learner),
  });
}

export function extractTopics(text: string) {
  return post<ExtractedTopicsResponse>("/api/topics/extract", { text });
}

export function getRecommendations(topics: string[], learner?: LearnerProfile | null) {
  return post<RecommendationResponse>("/api/recommendations", {
    topics,
    learner: cleanLearner(learner),
  });
}

export async function checkHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE_URL}/health`);
    return res.ok;
  } catch {
    return false;
  }
}
