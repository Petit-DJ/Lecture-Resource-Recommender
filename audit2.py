import urllib.request
import json

def test_extract():
    try:
        data = json.dumps({
            "text": "Operating systems manage computer hardware and software resources. They provide process management, memory management, file systems, and I/O management. The operating system also acts as an interface between users and computer hardware."
        }).encode('utf-8')
        req = urllib.request.Request("http://localhost:8000/api/topics/extract", data=data, headers={'Content-Type': 'application/json'}, method="POST")
        with urllib.request.urlopen(req, timeout=10) as res:
            print("EXTRACT:", res.status, res.read().decode()[:200])
    except Exception as e:
        print("EXTRACT ERROR:", e)

if __name__ == "__main__":
    test_extract()
