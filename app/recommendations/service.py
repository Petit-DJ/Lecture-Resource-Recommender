from app.learner.models import AcademicLevel, LearnerProfile, SkillLevel
from app.recommendations.models import RecommendationItem, RecommendationResponse
from app.resources.models import Difficulty, Resource
from app.resources.store import ResourceStore, resource_store

DIFFICULTY_ORDER = {
    Difficulty.beginner: 0,
    Difficulty.intermediate: 1,
    Difficulty.advanced: 2,
}

ACADEMIC_LEVEL_ORDER = {
    AcademicLevel.school: 0,
    AcademicLevel.first_year: 1,
    AcademicLevel.second_year: 2,
    AcademicLevel.third_year: 3,
    AcademicLevel.fourth_year: 4,
    AcademicLevel.graduate: 5,
    AcademicLevel.professional: 5,
}


class RecommendationService:
    def __init__(self, store: ResourceStore = resource_store):
        self.store = store

    def recommend(
        self,
        topics: list[str],
        learner: LearnerProfile | None = None,
        query: str | None = None,
        limit: int = 10,
    ) -> RecommendationResponse:
        learner = learner or LearnerProfile()
        normalized_topics = [normalize_topic(topic) for topic in topics if normalize_topic(topic)]

        scored = []
        for resource in self.store.list_resources():
            match_score, matched_topics = self._topic_match(resource, normalized_topics)
            if match_score == 0:
                continue

            difficulty_score = self._difficulty_match(resource, learner.skill_level)
            academic_score = self._academic_level_match(resource, learner.academic_level)

            score = round(
                (match_score * 0.50)
                + (difficulty_score * 0.25)
                + (academic_score * 0.15)
                + (self._resource_preference_match(resource, learner) * 0.10),
                4,
            )
            scored.append((score, len(matched_topics), resource, matched_topics))

        ranked = sorted(scored, key=lambda item: (item[0], item[1]), reverse=True)[:limit]
        recommendations = [
            self._to_recommendation(resource, score, matched_topics, learner)
            for score, _, resource, matched_topics in ranked
        ]
        return RecommendationResponse(
            query=query,
            topics=topics,
            recommendations=recommendations,
            message=None if recommendations else "No relevant resources were found.",
        )

    def _topic_match(self, resource: Resource, topics: list[str]) -> tuple[float, list[str]]:
        resource_topics = {normalize_topic(topic): topic for topic in resource.topics}
        matches = []
        for topic in topics:
            if topic in resource_topics:
                matches.append(resource_topics[topic])
                continue
            contained_match = next(
                (
                    label
                    for normalized, label in resource_topics.items()
                    if topic in normalized or normalized in topic
                ),
                None,
            )
            if contained_match:
                matches.append(contained_match)

        if not topics:
            return 0.0, []
        return len(set(matches)) / len(set(topics)), sorted(set(matches))

    def _difficulty_match(self, resource: Resource, skill_level: SkillLevel | None) -> float:
        if skill_level is None:
            return 0.7
        distance = abs(DIFFICULTY_ORDER[resource.difficulty] - DIFFICULTY_ORDER[Difficulty(skill_level.value)])
        if distance == 0:
            return 1.0
        if distance == 1:
            return 0.5
        return 0.0

    def _academic_level_match(self, resource: Resource, academic_level: AcademicLevel | None) -> float:
        if academic_level is None or not resource.academic_levels:
            return 0.7
        if academic_level.value in resource.academic_levels:
            return 1.0

        learner_position = ACADEMIC_LEVEL_ORDER[academic_level]
        resource_positions = [
            ACADEMIC_LEVEL_ORDER[AcademicLevel(level)]
            for level in resource.academic_levels
            if level in AcademicLevel._value2member_map_
        ]
        if not resource_positions:
            return 0.7
        return 0.5 if min(abs(learner_position - position) for position in resource_positions) <= 1 else 0.0

    def _resource_preference_match(self, resource: Resource, learner: LearnerProfile) -> float:
        interests = {normalize_topic(interest) for interest in learner.interests}
        if not interests:
            return 0.7

        flags = set()
        if resource.is_practical:
            flags.add("practical")
            flags.add("projects")
        if resource.is_open_source:
            flags.add("open source")
            flags.add("opensource")
        if resource.is_contribution_friendly:
            flags.add("contribution")
            flags.add("contributions")

        resource_topics = {normalize_topic(topic) for topic in resource.topics}
        resource_type = {normalize_topic(resource.type.value)}
        return 1.0 if interests & (flags | resource_topics | resource_type) else 0.0

    def _to_recommendation(
        self,
        resource: Resource,
        score: float,
        matched_topics: list[str],
        learner: LearnerProfile,
    ) -> RecommendationItem:
        topic_text = ", ".join(matched_topics[:3])
        reason = f"This resource covers {topic_text}, matching your requested topics"
        if learner.skill_level:
            reason += f", and fits a {learner.skill_level.value} learner"
        if resource.is_practical:
            reason += ", with practical material you can apply"
        if resource.is_contribution_friendly:
            reason += ", including open-source contribution potential"
        reason += "."

        return RecommendationItem(
            id=resource.id,
            title=resource.title,
            description=resource.description,
            url=resource.url,
            type=resource.type,
            difficulty=resource.difficulty,
            topics=resource.topics,
            source=resource.source,
            score=score,
            why_recommended=reason,
            is_practical=resource.is_practical,
            is_open_source=resource.is_open_source,
            is_contribution_friendly=resource.is_contribution_friendly,
        )


def normalize_topic(topic: str) -> str:
    return " ".join(topic.strip().casefold().replace("-", " ").split())


recommendation_service = RecommendationService()
