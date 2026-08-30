import urllib.request
import json

def test_health():
    try:
        req = urllib.request.Request("http://localhost:8000/health", method="GET")
        with urllib.request.urlopen(req, timeout=2) as res:
            print("HEALTH:", res.status, res.read().decode())
    except Exception as e:
        print("HEALTH ERROR:", e)

def test_topic_search():
    try:
        data = json.dumps({
            "query": "Operating Systems",
            "learner": {
                "academic_level": "fourth_year",
                "skill_level": "intermediate",
                "interests": ["practical", "open source"]
            }
        }).encode('utf-8')
        req = urllib.request.Request("http://localhost:8000/api/topics/search", data=data, headers={'Content-Type': 'application/json'}, method="POST")
        with urllib.request.urlopen(req, timeout=5) as res:
            print("SEARCH:", res.status, res.read().decode()[:100])
    except Exception as e:
        print("SEARCH ERROR:", e)

def test_recommendations():
    try:
        data = json.dumps({
            "topics": ["Operating Systems", "Memory Management", "Paging"],
            "learner": {
                "academic_level": "fourth_year",
                "skill_level": "intermediate",
                "interests": ["practical", "open source"]
            }
        }).encode('utf-8')
        req = urllib.request.Request("http://localhost:8000/api/recommendations", data=data, headers={'Content-Type': 'application/json'}, method="POST")
        with urllib.request.urlopen(req, timeout=5) as res:
            print("RECOM:", res.status, res.read().decode()[:100])
    except Exception as e:
        print("RECOM ERROR:", e)

def test_extract():
    try:
        data = json.dumps({
            "notes": "Operating systems manage computer hardware and software resources. They provide process management, memory management, file systems, and I/O management. The operating system also acts as an interface between users and computer hardware.",
            "learner": {
                "academic_level": "fourth_year",
                "skill_level": "intermediate",
                "interests": ["practical", "open source"]
            }
        }).encode('utf-8')
        req = urllib.request.Request("http://localhost:8000/api/topics/extract", data=data, headers={'Content-Type': 'application/json'}, method="POST")
        with urllib.request.urlopen(req, timeout=10) as res:
            print("EXTRACT:", res.status, res.read().decode()[:100])
    except Exception as e:
        print("EXTRACT ERROR:", e)

if __name__ == "__main__":
    test_health()
    test_topic_search()
    test_recommendations()
    test_extract()
