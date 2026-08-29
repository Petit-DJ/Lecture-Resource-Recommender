# Minimal Backend Design

## Directory Structure

```text
app/
  main.py
  data/resources.json
  learner/models.py
  resources/models.py
  resources/store.py
  recommendations/models.py
  recommendations/service.py
  topics/models.py
  topics/routes.py
tests/
  test_topic_search.py
```

Later additions should be small and domain-shaped:

```text
app/topics/service.py          # notes topic extraction orchestration
app/integrations/llm.py        # one LLM client function/service
app/recommendations/routes.py  # POST /api/recommendations
```

## Domain Responsibilities

Resources owns local resource metadata and JSON loading.

Learner owns lightweight learner profile validation.

Topics owns topic input validation, normalization, and later notes topic extraction.

Recommendations owns deterministic matching, scoring, ranking, and explanation text.

## Pydantic Models

Current first slice:

- `LearnerProfile`: `academic_level`, `skill_level`, `interests`
- `Resource`: resource metadata loaded from `resources.json`
- `TopicSearchRequest`: topic query plus optional learner profile
- `RecommendationItem`: frontend-friendly ranked resource
- `RecommendationResponse`: query, topics, recommendations, optional empty-state message

Next slice:

- `NotesExtractRequest`: `text`, max 50,000 characters
- `ExtractedTopicsResponse`: `topics: list[str]`
- `RecommendationRequest`: `topics`, optional `learner`

## API Endpoints

Implemented now:

- `GET /health`
- `POST /api/topics/search`

Planned next:

- `POST /api/topics/extract`
- `POST /api/recommendations`

## Request/Response Schemas

`POST /api/topics/search`

```json
{
  "query": "Operating Systems",
  "learner": {
    "academic_level": "fourth_year",
    "skill_level": "intermediate",
    "interests": ["practical", "open source"]
  }
}
```

Response:

```json
{
  "query": "Operating Systems",
  "topics": ["Operating Systems"],
  "recommendations": [
    {
      "id": "os-003",
      "title": "Berkeley CS 162: Operating Systems and System Programming",
      "description": "...",
      "url": "https://cs162.org/",
      "type": "course",
      "difficulty": "intermediate",
      "topics": ["operating systems", "threads"],
      "source": "UC Berkeley",
      "score": 0.82,
      "why_recommended": "...",
      "is_practical": true,
      "is_open_source": false,
      "is_contribution_friendly": false
    }
  ],
  "message": null
}
```

No results are valid:

```json
{
  "query": "Medieval Pottery",
  "topics": ["Medieval Pottery"],
  "recommendations": [],
  "message": "No relevant resources were found."
}
```

## Resource JSON Schema

Each item in `app/data/resources.json` is intentionally easy to edit by hand:

```json
{
  "id": "os-001",
  "title": "Operating Systems: Three Easy Pieces",
  "description": "Short useful summary.",
  "type": "book",
  "difficulty": "beginner",
  "topics": ["operating systems", "virtual memory"],
  "url": "https://pages.cs.wisc.edu/~remzi/OSTEP/",
  "source": "University of Wisconsin",
  "academic_levels": ["second_year", "third_year"],
  "is_practical": false,
  "is_open_source": false,
  "is_contribution_friendly": false
}
```

## Recommendation Scoring

The first implementation is deterministic:

```text
score =
  topic_match * 0.50
  + difficulty_match * 0.25
  + academic_level_match * 0.15
  + resource_preference * 0.10
```

Topic matching uses normalized exact and contained metadata matches. Difficulty and academic level use simple distance checks. Interests are treated as lightweight resource preferences for practical, open-source, contribution, type, and topic matches.

## LLM Integration Approach

Add one small `app/integrations/llm.py` module when implementing notes extraction. It should call the model with a timeout, request structured JSON, validate with Pydantic, and raise a clear 503-style application error if extraction fails. It should not fabricate topics.

## Dependency Flow

```text
topics route
  -> RecommendationService
  -> ResourceStore
  -> app/data/resources.json
```

The future notes flow should converge by passing extracted topics into `RecommendationService`.

## Problems And Ambiguities

- The exact LLM provider and credentials are not specified yet.
- The frontend may or may not collect explicit resource preferences; current code derives simple preferences from `interests`.
- Resource quality will dominate demo quality, so the JSON dataset should keep growing before presentation.
- Query search currently treats the entire query as one topic; multi-topic parsing should arrive naturally with notes extraction or a small query splitter.
