# Resourcely

> **From lecture notes to the right resources.**

Resourcely is an AI-powered learning resource recommender built for college students.

Students often know what they need to learn, but finding the right resources means searching across YouTube, books, courses, articles, papers, and GitHub. Resourcely brings these resources together and helps students discover resources relevant to **what they're actually studying**.

## What Resourcely Does

Resourcely gives students two ways to find resources:

### 1. Search a Topic

Search for a topic such as:

`Operating Systems`

Resourcely returns relevant learning resources such as:

* Notes
* Books
* Courses
* Videos
* Articles
* Papers
* Practical projects
* Open-source repositories

Recommendations can take the student's academic level, skill level, and interests into account.

### 2. Add Lecture Notes

Instead of figuring out what to search for, students can paste their lecture notes.

Resourcely uses Gemini to extract the important topics from those notes and then finds relevant resources for each topic.

```text
Lecture Notes
      ↓
   Gemini AI
      ↓
Extracted Topics
      ↓
Recommendation API
      ↓
Resource Catalog
      ↓
Personalized Resources
```

## Architecture

```text
                    ┌──────────────────┐
                    │   React Frontend │
                    └────────┬─────────┘
                             │
                             ▼
                    ┌──────────────────┐
                    │  FastAPI Backend │
                    └────────┬─────────┘
                             │
              ┌──────────────┼──────────────┐
              │              │              │
              ▼              ▼              ▼
        Topic Search    Gemini AI     Resource Catalog
              │         Extraction          │
              │              │              │
              └──────────────┼──────────────┘
                             ▼
                    Recommendations
                             │
                             ▼
                    React Resource Cards
```

### Current Stack

**Frontend**

* React
* Modern responsive UI

**Backend**

* Python
* FastAPI
* Pydantic

**AI**

* Google Gemini
* Used for extracting topics from lecture notes

**Data**

* Curated resource catalogue
* JSON-based for the MVP

---

## User Journey

```text
                    ┌───────────────┐
                    │     Student   │
                    └───────┬───────┘
                            │
                ┌───────────┴───────────┐
                │                       │
                ▼                       ▼
         Search a Topic          Add Lecture Notes
                │                       │
                │                       ▼
                │                  Gemini AI
                │                       │
                │                       ▼
                │                Extracted Topics
                │                       │
                └───────────┬───────────┘
                            ▼
                     Learner Context
                            │
                            ▼
                 Recommendation API
                            │
                            ▼
                    Resource Catalog
                            │
                            ▼
                 Personalized Results
```

---

## Project Structure

```text
Resourcely/
│
├── app/
│   ├── main.py
│   │
│   ├── data/
│   │   └── resources.json
│   │
│   ├── learner/
│   │   ├── models.py
│   │   └── ...
│   │
│   ├── resources/
│   │   ├── models.py
│   │   ├── store.py
│   │   └── ...
│   │
│   ├── topics/
│   │   ├── models.py
│   │   ├── routes.py
│   │   └── service.py
│   │
│   ├── recommendations/
│   │   ├── models.py
│   │   ├── routes.py
│   │   └── service.py
│   │
│   └── integrations/
│       └── gemini.py
│
├── .env.example
├── requirements.txt
└── README.md
```

---

## Running Locally

### 1. Clone the repository

```bash
git clone <repository-url>
cd Resourcely
```

### 2. Create a virtual environment

```bash
python -m venv .venv
```

Activate it:

**Windows**

```bash
.venv\Scripts\activate
```

**macOS/Linux**

```bash
source .venv/bin/activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure Gemini

Copy:

```text
.env.example
```

to:

```text
.env
```

Add your Gemini API key:

```env
GEMINI_API_KEY=your_api_key_here
```

### 5. Start the backend

```bash
python -m uvicorn app.main:app --reload --port 8000
```

The API will be available at:

```text
http://127.0.0.1:8000
```

FastAPI's interactive API documentation is available at:

```text
http://127.0.0.1:8000/docs
```

### 6. Start the frontend

From the frontend directory, use the project's configured development command.

For a Vite React application:

```bash
npm install
npm run dev
```

Make sure the frontend's API base URL points to the running FastAPI backend.

---

## Future Vision

The current MVP starts with a curated catalogue.

The long-term goal is for Resourcely to combine curated resources with live web discovery:

```text
Student / Lecture Notes
          ↓
       Gemini
          ↓
      Topics
          ↓
 ┌────────┴────────┐
 │                 │
 ▼                 ▼
Curated Catalog   Web Search
 │                 │
 └────────┬────────┘
          ▼
    AI-assisted
    Ranking
          ↓
 Personalized
 Resources
```

This would allow Resourcely to move beyond a static catalogue and continuously discover useful educational resources from across the web.

---

**Resourcely — Find what you need to learn, not just what exists.**

## Author

**DJ Suryansh**

Built with curiosity, caffeine, and a slightly unreasonable amount of time pressure at DropHack'26.

